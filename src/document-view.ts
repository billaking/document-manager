// Document Manager - Main View

import { ItemView, WorkspaceLeaf, TFile, Menu, setIcon, Notice } from 'obsidian';
import type DocumentManagerPlugin from '../main';
import { 
	Document, FilterOptions, SortOption, ViewMode,
	filterDocuments, sortDocuments, getAllTags, getAllCategories,
	getDocumentStats, getTypeIcon, formatRelativeTime, formatFileSize, generateExcerpt
} from './models';

export const DOCUMENT_VIEW_TYPE = 'document-manager-view';

export class DocumentManagerView extends ItemView {
	plugin: DocumentManagerPlugin;
	private documents: Document[] = [];
	private filteredDocuments: Document[] = [];
	private filters: FilterOptions = {};
	private sortBy: SortOption = 'dateModified';
	private sortDescending = true;
	private viewMode: ViewMode = 'grid';
	private searchQuery = '';

	// UI Elements
	private mainContainer!: HTMLElement;
	private sidebarEl!: HTMLElement;
	private mainContentEl!: HTMLElement;
	private toolbarEl!: HTMLElement;
	private documentGridEl!: HTMLElement;
	private statsEl!: HTMLElement;

	constructor(leaf: WorkspaceLeaf, plugin: DocumentManagerPlugin) {
		super(leaf);
		this.plugin = plugin;
		this.viewMode = plugin.settings.defaultView;
		this.sortBy = plugin.settings.defaultSort;
		this.sortDescending = plugin.settings.sortDescending;
	}

	getViewType(): string {
		return DOCUMENT_VIEW_TYPE;
	}

	getDisplayText(): string {
		return 'Document Manager';
	}

	getIcon(): string {
		return 'library';
	}

	async onOpen(): Promise<void> {
		this.mainContainer = this.contentEl.createDiv({ cls: 'dm-container' });
		
		// Create sidebar
		this.sidebarEl = this.mainContainer.createDiv({ cls: 'dm-sidebar' });
		this.buildSidebar();

		// Create main content area
		this.mainContentEl = this.mainContainer.createDiv({ cls: 'dm-main' });
		
		// Toolbar
		this.toolbarEl = this.mainContentEl.createDiv({ cls: 'dm-toolbar' });
		this.buildToolbar();

		// Document grid/list
		this.documentGridEl = this.mainContentEl.createDiv({ cls: 'dm-documents' });

		// Stats bar
		this.statsEl = this.mainContentEl.createDiv({ cls: 'dm-stats' });

		// Load documents
		await this.loadDocuments();
	}

	async onClose(): Promise<void> {
		// Cleanup
	}

	// Build sidebar with filters
	private buildSidebar(): void {
		this.sidebarEl.empty();

		// Sidebar toggle
		const toggleBtn = this.sidebarEl.createDiv({ cls: 'dm-sidebar-toggle' });
		setIcon(toggleBtn, 'panel-left-close');
		toggleBtn.addEventListener('click', () => {
			this.sidebarEl.classList.toggle('collapsed');
			setIcon(toggleBtn, this.sidebarEl.classList.contains('collapsed') ? 'panel-left-open' : 'panel-left-close');
		});

		// Search
		const searchSection = this.sidebarEl.createDiv({ cls: 'dm-sidebar-section' });
		searchSection.createEl('h3', { text: 'Search' });
		const searchInput = searchSection.createEl('input', {
			type: 'text',
			placeholder: 'Search documents...',
			cls: 'dm-search-input'
		});
		searchInput.value = this.searchQuery;
		searchInput.addEventListener('input', (e) => {
			this.searchQuery = (e.target as HTMLInputElement).value;
			this.filters.search = this.searchQuery;
			this.applyFiltersAndRender();
		});

		// Document Types
		this.buildFilterSection('Type', 'type', [
			{ value: 'markdown', label: '📝 Markdown' },
			{ value: 'pdf', label: '📄 PDF' },
			{ value: 'epub', label: '📚 EPUB' },
			{ value: 'image', label: '🖼️ Image' }
		]);

		// Categories
		const categories = getAllCategories(this.documents);
		if (categories.length > 0) {
			this.buildFilterSection('Category', 'category', 
				categories.map(c => ({ value: c, label: c }))
			);
		}

		// Tags
		const tags = getAllTags(this.documents);
		if (tags.length > 0) {
			const tagSection = this.sidebarEl.createDiv({ cls: 'dm-sidebar-section' });
			tagSection.createEl('h3', { text: 'Tags' });
			const tagCloud = tagSection.createDiv({ cls: 'dm-tag-cloud' });
			
			tags.slice(0, 20).forEach(tag => {
				const tagEl = tagCloud.createEl('span', { 
					cls: 'dm-tag',
					text: tag
				});
				if (this.filters.tags?.includes(tag)) {
					tagEl.addClass('active');
				}
				tagEl.addEventListener('click', () => {
					this.toggleTagFilter(tag);
					tagEl.toggleClass('active', this.filters.tags?.includes(tag) || false);
				});
			});
		}

		// Status
		if (this.plugin.settings.statuses.length > 0) {
			this.buildFilterSection('Status', 'status',
				this.plugin.settings.statuses.map(s => ({ value: s, label: s }))
			);
		}

		// Folders
		const folders = this.getFolders();
		if (folders.length > 0) {
			this.buildFilterSection('Folder', 'folder',
				folders.map(f => ({ value: f, label: f || 'Root' }))
			);
		}

		// Rating
		this.buildFilterSection('Rating', 'rating', [
			{ value: '5', label: '⭐⭐⭐⭐⭐' },
			{ value: '4', label: '⭐⭐⭐⭐' },
			{ value: '3', label: '⭐⭐⭐' },
			{ value: '2', label: '⭐⭐' },
			{ value: '1', label: '⭐' },
		]);

		// Clear filters button
		const clearBtn = this.sidebarEl.createEl('button', {
			cls: 'dm-clear-filters',
			text: 'Clear All Filters'
		});
		clearBtn.addEventListener('click', () => this.clearFilters());
	}

	private buildFilterSection(
		title: string, 
		filterKey: keyof FilterOptions, 
		options: { value: string; label: string }[]
	): void {
		const section = this.sidebarEl.createDiv({ cls: 'dm-sidebar-section' });
		section.createEl('h3', { text: title });
		
		const list = section.createEl('ul', { cls: 'dm-filter-list' });
		
		options.forEach(opt => {
			const li = list.createEl('li', { cls: 'dm-filter-item' });
			const checkbox = li.createEl('input', { type: 'checkbox' });
			checkbox.id = `filter-${filterKey}-${opt.value}`;
			
			if (filterKey === 'rating') {
				checkbox.checked = this.filters.rating === parseInt(opt.value);
			} else {
				checkbox.checked = this.filters[filterKey] === opt.value;
			}
			
			const label = li.createEl('label');
			label.htmlFor = checkbox.id;
			label.textContent = opt.label;

			checkbox.addEventListener('change', () => {
				if (checkbox.checked) {
					if (filterKey === 'rating') {
						this.filters.rating = parseInt(opt.value);
					} else {
						(this.filters as any)[filterKey] = opt.value;
					}
				} else {
					delete this.filters[filterKey];
				}
				this.applyFiltersAndRender();
			});
		});
	}

	private toggleTagFilter(tag: string): void {
		if (!this.filters.tags) {
			this.filters.tags = [];
		}

		const index = this.filters.tags.indexOf(tag);
		if (index === -1) {
			this.filters.tags.push(tag);
		} else {
			this.filters.tags.splice(index, 1);
		}

		if (this.filters.tags.length === 0) {
			delete this.filters.tags;
		}

		this.applyFiltersAndRender();
	}

	private getFolders(): string[] {
		const folders = new Set<string>();
		this.documents.forEach(doc => {
			folders.add(doc.folder);
		});
		return Array.from(folders).sort();
	}

	// Build toolbar
	private buildToolbar(): void {
		this.toolbarEl.empty();

		// View mode buttons
		const viewModeGroup = this.toolbarEl.createDiv({ cls: 'dm-toolbar-group' });
		
		const gridBtn = viewModeGroup.createEl('button', { cls: 'dm-view-btn' });
		setIcon(gridBtn, 'layout-grid');
		gridBtn.title = 'Grid view';
		if (this.viewMode === 'grid') gridBtn.addClass('active');
		gridBtn.addEventListener('click', () => this.setViewMode('grid'));

		const listBtn = viewModeGroup.createEl('button', { cls: 'dm-view-btn' });
		setIcon(listBtn, 'list');
		listBtn.title = 'List view';
		if (this.viewMode === 'list') listBtn.addClass('active');
		listBtn.addEventListener('click', () => this.setViewMode('list'));

		const tableBtn = viewModeGroup.createEl('button', { cls: 'dm-view-btn' });
		setIcon(tableBtn, 'table');
		tableBtn.title = 'Table view';
		if (this.viewMode === 'table') tableBtn.addClass('active');
		tableBtn.addEventListener('click', () => this.setViewMode('table'));

		// Sort dropdown
		const sortGroup = this.toolbarEl.createDiv({ cls: 'dm-toolbar-group' });
		const sortSelect = sortGroup.createEl('select', { cls: 'dm-sort-select' });
		
		const sortOptions: { value: SortOption; label: string }[] = [
			{ value: 'title', label: 'Title' },
			{ value: 'dateModified', label: 'Modified' },
			{ value: 'dateCreated', label: 'Created' },
			{ value: 'type', label: 'Type' },
			{ value: 'category', label: 'Category' },
			{ value: 'rating', label: 'Rating' }
		];

		sortOptions.forEach(opt => {
			const option = sortSelect.createEl('option', { value: opt.value, text: opt.label });
			if (opt.value === this.sortBy) option.selected = true;
		});

		sortSelect.addEventListener('change', () => {
			this.sortBy = sortSelect.value as SortOption;
			this.applyFiltersAndRender();
		});

		// Sort direction
		const sortDirBtn = sortGroup.createEl('button', { cls: 'dm-sort-dir' });
		setIcon(sortDirBtn, this.sortDescending ? 'arrow-down' : 'arrow-up');
		sortDirBtn.addEventListener('click', () => {
			this.sortDescending = !this.sortDescending;
			setIcon(sortDirBtn, this.sortDescending ? 'arrow-down' : 'arrow-up');
			this.applyFiltersAndRender();
		});

		// Refresh button
		const refreshBtn = this.toolbarEl.createEl('button', { cls: 'dm-refresh-btn' });
		setIcon(refreshBtn, 'refresh-cw');
		refreshBtn.title = 'Refresh documents';
		refreshBtn.addEventListener('click', () => this.loadDocuments());
	}

	// Set view mode
	private setViewMode(mode: ViewMode): void {
		this.viewMode = mode;
		
		// Update button states
		this.toolbarEl.querySelectorAll('.dm-view-btn').forEach(btn => {
			btn.removeClass('active');
		});
		
		const buttons = this.toolbarEl.querySelectorAll('.dm-view-btn');
		if (mode === 'grid') buttons[0]?.addClass('active');
		if (mode === 'list') buttons[1]?.addClass('active');
		if (mode === 'table') buttons[2]?.addClass('active');

		this.renderDocuments();
	}

	// Load and index documents
	async loadDocuments(): Promise<void> {
		this.documents = await this.plugin.indexDocuments();
		this.applyFiltersAndRender();
		this.buildSidebar(); // Rebuild sidebar with new tags/categories
	}

	// Apply filters and render
	private applyFiltersAndRender(): void {
		this.filteredDocuments = filterDocuments(this.documents, this.filters);
		this.filteredDocuments = sortDocuments(this.filteredDocuments, this.sortBy, this.sortDescending);
		this.renderDocuments();
		this.updateStats();
	}

	// Render documents
	private renderDocuments(): void {
		this.documentGridEl.empty();
		this.documentGridEl.className = `dm-documents dm-${this.viewMode}`;

		if (this.filteredDocuments.length === 0) {
			const emptyEl = this.documentGridEl.createDiv({ cls: 'dm-empty' });
			emptyEl.createEl('span', { text: '📂' });
			emptyEl.createEl('p', { text: 'No documents found' });
			emptyEl.createEl('small', { text: 'Try adjusting your filters' });
			return;
		}

		switch (this.viewMode) {
			case 'grid':
				this.renderGrid();
				break;
			case 'list':
				this.renderList();
				break;
			case 'table':
				this.renderTable();
				break;
		}
	}

	// Render grid view
	private async renderGrid(): Promise<void> {
		const gridEl = this.documentGridEl.createDiv({ cls: 'dm-grid' });
		gridEl.style.setProperty('--columns', this.plugin.settings.gridColumns.toString());

		for (const doc of this.filteredDocuments) {
			const card = gridEl.createDiv({ cls: 'dm-card' });
			card.setAttribute('data-type', doc.type);

			// Thumbnail
			const thumbEl = card.createDiv({ cls: 'dm-card-thumb' });
			const thumbnail = await this.plugin.thumbnailGenerator?.getThumbnail(doc);
			
			if (thumbnail) {
				const img = thumbEl.createEl('img', { cls: 'dm-thumb-img' });
				img.src = thumbnail;
				img.alt = doc.title;
			} else {
				// Fallback to type icon
				thumbEl.createDiv({ cls: 'dm-thumb-placeholder', text: getTypeIcon(doc.type) });
			}

			// Type badge
			const typeBadge = thumbEl.createDiv({ cls: 'dm-type-badge' });
			typeBadge.textContent = doc.type.toUpperCase();

			// Rating
			if (doc.rating) {
				const ratingEl = thumbEl.createDiv({ cls: 'dm-card-rating' });
				ratingEl.textContent = '⭐'.repeat(doc.rating);
			}

			// Card body
			const bodyEl = card.createDiv({ cls: 'dm-card-body' });
			
			// Title
			const titleEl = bodyEl.createEl('h4', { cls: 'dm-card-title' });
			titleEl.textContent = this.plugin.settings.showExtension ? 
				doc.file.name : doc.title;

			// Excerpt
			if (doc.excerpt) {
				const excerptEl = bodyEl.createEl('p', { cls: 'dm-card-excerpt' });
				excerptEl.textContent = generateExcerpt(doc.excerpt, 100);
			}

			// Meta
			const metaEl = bodyEl.createDiv({ cls: 'dm-card-meta' });
			
			if (doc.category) {
				const catEl = metaEl.createEl('span', { cls: 'dm-card-category' });
				catEl.textContent = doc.category;
			}

			if (this.plugin.settings.showDate) {
				const dateEl = metaEl.createEl('span', { cls: 'dm-card-date' });
				dateEl.textContent = formatRelativeTime(doc.dateModified);
			}

			if (this.plugin.settings.showWordCount && doc.wordCount) {
				const wordEl = metaEl.createEl('span', { cls: 'dm-card-words' });
				wordEl.textContent = `${doc.wordCount} words`;
			}

			// Tags
			if (doc.tags.length > 0) {
				const tagsEl = bodyEl.createDiv({ cls: 'dm-card-tags' });
				doc.tags.slice(0, 3).forEach(tag => {
					tagsEl.createEl('span', { cls: 'dm-mini-tag', text: tag });
				});
				if (doc.tags.length > 3) {
					tagsEl.createEl('span', { cls: 'dm-mini-tag more', text: `+${doc.tags.length - 3}` });
				}
			}

			// Click handler
			card.addEventListener('click', () => this.openDocument(doc));

			// Context menu
			card.addEventListener('contextmenu', (e) => {
				e.preventDefault();
				this.showContextMenu(doc, e);
			});
		}
	}

	// Render list view
	private async renderList(): Promise<void> {
		const listEl = this.documentGridEl.createDiv({ cls: 'dm-list' });

		for (const doc of this.filteredDocuments) {
			const item = listEl.createDiv({ cls: 'dm-list-item' });
			item.setAttribute('data-type', doc.type);

			// Icon
			const iconEl = item.createDiv({ cls: 'dm-list-icon' });
			iconEl.textContent = getTypeIcon(doc.type);

			// Info
			const infoEl = item.createDiv({ cls: 'dm-list-info' });
			
			const titleRow = infoEl.createDiv({ cls: 'dm-list-title-row' });
			titleRow.createEl('span', { 
				cls: 'dm-list-title',
				text: this.plugin.settings.showExtension ? doc.file.name : doc.title
			});
			
			if (doc.rating) {
				titleRow.createEl('span', { cls: 'dm-list-rating', text: '⭐'.repeat(doc.rating) });
			}

			const metaRow = infoEl.createDiv({ cls: 'dm-list-meta' });
			
			if (doc.category) {
				metaRow.createEl('span', { cls: 'dm-list-category', text: doc.category });
			}
			
			metaRow.createEl('span', { cls: 'dm-list-folder', text: doc.folder || 'Root' });
			
			if (this.plugin.settings.showDate) {
				metaRow.createEl('span', { cls: 'dm-list-date', text: formatRelativeTime(doc.dateModified) });
			}

			// Tags
			if (doc.tags.length > 0) {
				const tagsEl = infoEl.createDiv({ cls: 'dm-list-tags' });
				doc.tags.slice(0, 5).forEach(tag => {
					tagsEl.createEl('span', { cls: 'dm-mini-tag', text: tag });
				});
			}

			// Click handler
			item.addEventListener('click', () => this.openDocument(doc));
			item.addEventListener('contextmenu', (e) => {
				e.preventDefault();
				this.showContextMenu(doc, e);
			});
		}
	}

	// Render table view
	private renderTable(): void {
		const tableEl = this.documentGridEl.createEl('table', { cls: 'dm-table' });
		
		// Header
		const thead = tableEl.createEl('thead');
		const headerRow = thead.createEl('tr');
		['', 'Title', 'Type', 'Category', 'Tags', 'Size', 'Modified', 'Rating'].forEach(header => {
			headerRow.createEl('th', { text: header });
		});

		// Body
		const tbody = tableEl.createEl('tbody');
		
		for (const doc of this.filteredDocuments) {
			const row = tbody.createEl('tr');
			row.setAttribute('data-type', doc.type);

			// Icon
			row.createEl('td', { cls: 'dm-table-icon', text: getTypeIcon(doc.type) });

			// Title
			const titleCell = row.createEl('td', { cls: 'dm-table-title' });
			titleCell.textContent = this.plugin.settings.showExtension ? doc.file.name : doc.title;

			// Type
			row.createEl('td', { cls: 'dm-table-type', text: doc.type });

			// Category
			row.createEl('td', { cls: 'dm-table-category', text: doc.category || '-' });

			// Tags
			const tagsCell = row.createEl('td', { cls: 'dm-table-tags' });
			if (doc.tags.length > 0) {
				tagsCell.textContent = doc.tags.slice(0, 3).join(', ');
				if (doc.tags.length > 3) tagsCell.textContent += ` +${doc.tags.length - 3}`;
			} else {
				tagsCell.textContent = '-';
			}

			// Size
			row.createEl('td', { cls: 'dm-table-size', text: formatFileSize(doc.size) });

			// Modified
			row.createEl('td', { cls: 'dm-table-date', text: formatRelativeTime(doc.dateModified) });

			// Rating
			row.createEl('td', { cls: 'dm-table-rating', text: doc.rating ? '⭐'.repeat(doc.rating) : '-' });

			// Click handler
			row.addEventListener('click', () => this.openDocument(doc));
			row.addEventListener('contextmenu', (e) => {
				e.preventDefault();
				this.showContextMenu(doc, e);
			});
		}
	}

	// Update stats
	private updateStats(): void {
		this.statsEl.empty();
		const stats = getDocumentStats(this.filteredDocuments);
		
		this.statsEl.createEl('span', { 
			text: `${this.filteredDocuments.length} of ${this.documents.length} documents` 
		});
		
		if (stats.totalWords > 0) {
			this.statsEl.createEl('span', { text: `${stats.totalWords.toLocaleString()} words` });
		}

		const typeCounts = Object.entries(stats.byType)
			.filter(([_, count]) => count > 0)
			.map(([type, count]) => `${count} ${type}`)
			.join(' • ');
		
		if (typeCounts) {
			this.statsEl.createEl('span', { text: typeCounts });
		}
	}

	// Open document
	private async openDocument(doc: Document): Promise<void> {
		const { workspace } = this.app;
		
		if (this.plugin.settings.openInNewTab) {
			await workspace.getLeaf('tab').openFile(doc.file);
		} else {
			await workspace.getLeaf().openFile(doc.file);
		}
	}

	// Show context menu
	private showContextMenu(doc: Document, event: MouseEvent): void {
		const menu = new Menu();

		menu.addItem(item => {
			item.setTitle('Open')
				.setIcon('file')
				.onClick(() => this.openDocument(doc));
		});

		menu.addItem(item => {
			item.setTitle('Open in new tab')
				.setIcon('file-plus')
				.onClick(async () => {
					await this.app.workspace.getLeaf('tab').openFile(doc.file);
				});
		});

		menu.addSeparator();

		menu.addItem(item => {
			item.setTitle('Edit properties')
				.setIcon('settings')
				.onClick(() => this.editProperties(doc));
		});

		menu.addItem(item => {
			item.setTitle('Set cover')
				.setIcon('image')
				.onClick(() => this.setCover(doc));
		});

		menu.addItem(item => {
			item.setTitle('Set rating')
				.setIcon('star')
				.onClick(() => this.setRating(doc));
		});

		menu.addSeparator();

		menu.addItem(item => {
			item.setTitle('Copy path')
				.setIcon('copy')
				.onClick(() => {
					navigator.clipboard.writeText(doc.path);
					new Notice('Path copied to clipboard');
				});
		});

		menu.addItem(item => {
			item.setTitle('Reveal in navigation')
				.setIcon('folder')
				.onClick(async () => {
					const file = this.app.vault.getAbstractFileByPath(doc.path);
					if (file) {
						await (this.app as any).internalPlugins.getPluginById('file-explorer')?.instance?.revealInFolder(file);
					}
				});
		});

		menu.showAtMouseEvent(event);
	}

	// Edit document properties
	private editProperties(doc: Document): void {
		// Open the file and trigger the properties view
		this.openDocument(doc);
		// The properties can be edited in Obsidian's built-in property editor
		new Notice('Edit properties in the document\'s frontmatter');
	}

	// Set cover for document
	private async setCover(doc: Document): Promise<void> {
		// Simple prompt for cover path
		const coverPath = prompt('Enter cover image path:', doc.cover || '');
		if (coverPath === null) return;

		await this.updateFrontmatter(doc.file, this.plugin.settings.coverProperty, coverPath || null);
		await this.loadDocuments();
		new Notice(coverPath ? 'Cover set' : 'Cover removed');
	}

	// Set rating for document
	private async setRating(doc: Document): Promise<void> {
		const rating = prompt('Enter rating (1-5):', doc.rating?.toString() || '');
		if (rating === null) return;

		const ratingNum = parseInt(rating);
		if (rating && (isNaN(ratingNum) || ratingNum < 1 || ratingNum > 5)) {
			new Notice('Rating must be between 1 and 5');
			return;
		}

		await this.updateFrontmatter(doc.file, this.plugin.settings.ratingProperty, rating ? ratingNum : null);
		await this.loadDocuments();
		new Notice(rating ? `Rating set to ${rating}` : 'Rating removed');
	}

	// Update frontmatter property
	private async updateFrontmatter(file: TFile, property: string, value: any): Promise<void> {
		if (file.extension !== 'md') {
			new Notice('Properties can only be set on markdown files');
			return;
		}

		await this.app.fileManager.processFrontMatter(file, (frontmatter) => {
			if (value === null || value === '') {
				delete frontmatter[property];
			} else {
				frontmatter[property] = value;
			}
		});
	}

	// Clear all filters
	private clearFilters(): void {
		this.filters = {};
		this.searchQuery = '';
		this.buildSidebar();
		this.applyFiltersAndRender();
	}

	// Refresh when documents change
	async refresh(): Promise<void> {
		await this.loadDocuments();
	}
}
