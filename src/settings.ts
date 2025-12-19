// Document Manager - Settings

import { App, PluginSettingTab, Setting, Notice } from 'obsidian';
import type DocumentManagerPlugin from '../main';
import { DEFAULT_SETTINGS } from './models';

export class DocumentManagerSettingTab extends PluginSettingTab {
	plugin: DocumentManagerPlugin;

	constructor(app: App, plugin: DocumentManagerPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl('h1', { text: 'Document Manager Settings' });

		// Display Settings
		containerEl.createEl('h2', { text: 'Display' });

		new Setting(containerEl)
			.setName('Default view mode')
			.setDesc('Choose the default view mode when opening Document Manager')
			.addDropdown(dropdown => dropdown
				.addOption('grid', 'Grid')
				.addOption('list', 'List')
				.addOption('table', 'Table')
				.setValue(this.plugin.settings.defaultView)
				.onChange(async (value) => {
					this.plugin.settings.defaultView = value as 'grid' | 'list' | 'table';
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Thumbnail size')
			.setDesc('Size of document thumbnails in grid view (in pixels)')
			.addSlider(slider => slider
				.setLimits(100, 300, 20)
				.setValue(this.plugin.settings.thumbnailSize)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.thumbnailSize = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Grid columns')
			.setDesc('Number of columns in grid view')
			.addSlider(slider => slider
				.setLimits(2, 6, 1)
				.setValue(this.plugin.settings.gridColumns)
				.setDynamicTooltip()
				.onChange(async (value) => {
					this.plugin.settings.gridColumns = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Show file extension')
			.setDesc('Display file extension in document titles')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.showExtension)
				.onChange(async (value) => {
					this.plugin.settings.showExtension = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Show word count')
			.setDesc('Display word count for markdown files')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.showWordCount)
				.onChange(async (value) => {
					this.plugin.settings.showWordCount = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Show date')
			.setDesc('Display modified date on document cards')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.showDate)
				.onChange(async (value) => {
					this.plugin.settings.showDate = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Date format')
			.setDesc('Format for displaying dates (e.g., MMM DD, YYYY)')
			.addText(text => text
				.setValue(this.plugin.settings.dateFormat)
				.setPlaceholder('MMM DD, YYYY')
				.onChange(async (value) => {
					this.plugin.settings.dateFormat = value || 'MMM DD, YYYY';
					await this.plugin.saveSettings();
				}));

		// Behavior Settings
		containerEl.createEl('h2', { text: 'Behavior' });

		new Setting(containerEl)
			.setName('Auto-generate thumbnails')
			.setDesc('Automatically generate thumbnails from document content')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.autoGenerateThumbnails)
				.onChange(async (value) => {
					this.plugin.settings.autoGenerateThumbnails = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Index on startup')
			.setDesc('Scan and index all documents when Obsidian starts')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.indexOnStartup)
				.onChange(async (value) => {
					this.plugin.settings.indexOnStartup = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Open documents in new tab')
			.setDesc('Open documents in a new tab instead of replacing current')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.openInNewTab)
				.onChange(async (value) => {
					this.plugin.settings.openInNewTab = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Default sort')
			.setDesc('Default sorting option for documents')
			.addDropdown(dropdown => dropdown
				.addOption('title', 'Title')
				.addOption('dateModified', 'Date Modified')
				.addOption('dateCreated', 'Date Created')
				.addOption('type', 'File Type')
				.addOption('category', 'Category')
				.addOption('rating', 'Rating')
				.setValue(this.plugin.settings.defaultSort)
				.onChange(async (value) => {
					this.plugin.settings.defaultSort = value as any;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Sort descending')
			.setDesc('Sort in descending order by default')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.sortDescending)
				.onChange(async (value) => {
					this.plugin.settings.sortDescending = value;
					await this.plugin.saveSettings();
				}));

		// Folder Settings
		containerEl.createEl('h2', { text: 'Folders' });

		new Setting(containerEl)
			.setName('Include folders')
			.setDesc('Comma-separated list of folders to include (leave empty for all)')
			.addTextArea(text => text
				.setValue(this.plugin.settings.includeFolders.join(', '))
				.setPlaceholder('Documents, Library, Books')
				.onChange(async (value) => {
					this.plugin.settings.includeFolders = value
						.split(',')
						.map(f => f.trim())
						.filter(f => f.length > 0);
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Exclude folders')
			.setDesc('Comma-separated list of folders to exclude')
			.addTextArea(text => text
				.setValue(this.plugin.settings.excludeFolders.join(', '))
				.setPlaceholder('Templates, Archive, .trash')
				.onChange(async (value) => {
					this.plugin.settings.excludeFolders = value
						.split(',')
						.map(f => f.trim())
						.filter(f => f.length > 0);
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Cover images folder')
			.setDesc('Folder to search for cover images')
			.addText(text => text
				.setValue(this.plugin.settings.coverFolder)
				.setPlaceholder('Covers')
				.onChange(async (value) => {
					this.plugin.settings.coverFolder = value || 'Covers';
					await this.plugin.saveSettings();
				}));

		// Frontmatter Property Names
		containerEl.createEl('h2', { text: 'Frontmatter Properties' });
		containerEl.createEl('p', { 
			text: 'Customize the property names used to read document metadata from frontmatter.',
			cls: 'setting-item-description'
		});

		new Setting(containerEl)
			.setName('Cover property')
			.setDesc('Property name for cover image path')
			.addText(text => text
				.setValue(this.plugin.settings.coverProperty)
				.setPlaceholder('cover')
				.onChange(async (value) => {
					this.plugin.settings.coverProperty = value || 'cover';
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Category property')
			.setDesc('Property name for document category')
			.addText(text => text
				.setValue(this.plugin.settings.categoryProperty)
				.setPlaceholder('category')
				.onChange(async (value) => {
					this.plugin.settings.categoryProperty = value || 'category';
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Status property')
			.setDesc('Property name for document status')
			.addText(text => text
				.setValue(this.plugin.settings.statusProperty)
				.setPlaceholder('status')
				.onChange(async (value) => {
					this.plugin.settings.statusProperty = value || 'status';
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Rating property')
			.setDesc('Property name for document rating (1-5)')
			.addText(text => text
				.setValue(this.plugin.settings.ratingProperty)
				.setPlaceholder('rating')
				.onChange(async (value) => {
					this.plugin.settings.ratingProperty = value || 'rating';
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Author property')
			.setDesc('Property name for document author')
			.addText(text => text
				.setValue(this.plugin.settings.authorProperty)
				.setPlaceholder('author')
				.onChange(async (value) => {
					this.plugin.settings.authorProperty = value || 'author';
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Description property')
			.setDesc('Property name for document description')
			.addText(text => text
				.setValue(this.plugin.settings.descriptionProperty)
				.setPlaceholder('description')
				.onChange(async (value) => {
					this.plugin.settings.descriptionProperty = value || 'description';
					await this.plugin.saveSettings();
				}));

		// Categories and Statuses
		containerEl.createEl('h2', { text: 'Categories & Statuses' });

		new Setting(containerEl)
			.setName('Categories')
			.setDesc('Comma-separated list of available categories')
			.addTextArea(text => text
				.setValue(this.plugin.settings.categories.join(', '))
				.setPlaceholder('Notes, Books, Articles, Research, Reference')
				.onChange(async (value) => {
					this.plugin.settings.categories = value
						.split(',')
						.map(c => c.trim())
						.filter(c => c.length > 0);
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Statuses')
			.setDesc('Comma-separated list of available statuses')
			.addTextArea(text => text
				.setValue(this.plugin.settings.statuses.join(', '))
				.setPlaceholder('Draft, In Progress, Review, Published, Archived')
				.onChange(async (value) => {
					this.plugin.settings.statuses = value
						.split(',')
						.map(s => s.trim())
						.filter(s => s.length > 0);
					await this.plugin.saveSettings();
				}));

		// Actions
		containerEl.createEl('h2', { text: 'Actions' });

		new Setting(containerEl)
			.setName('Reindex documents')
			.setDesc('Rescan all documents and rebuild the index')
			.addButton(button => button
				.setButtonText('Reindex')
				.onClick(async () => {
					await this.plugin.indexDocuments();
					new Notice('Documents reindexed successfully');
				}));

		new Setting(containerEl)
			.setName('Clear thumbnail cache')
			.setDesc('Clear all cached thumbnails to regenerate them')
			.addButton(button => button
				.setButtonText('Clear Cache')
				.onClick(() => {
					this.plugin.thumbnailGenerator?.clearCache();
					new Notice('Thumbnail cache cleared');
				}));

		new Setting(containerEl)
			.setName('Reset settings')
			.setDesc('Reset all settings to defaults')
			.addButton(button => button
				.setButtonText('Reset')
				.setWarning()
				.onClick(async () => {
					this.plugin.settings = { ...DEFAULT_SETTINGS };
					await this.plugin.saveSettings();
					this.display();
					new Notice('Settings reset to defaults');
				}));

		// Support / Donation Section
		containerEl.createEl('hr');
		containerEl.createEl('h2', { text: '💜 Support Development' });
		containerEl.createEl('p', { 
			text: 'Document Manager is free and open source. If this plugin has helped you, consider supporting its continued development.',
			cls: 'setting-item-description'
		});

		// Donation methods
		const donationMethods = [
			{ id: 'paypal', name: 'PayPal', icon: '💳', url: 'https://www.paypal.com/ncp/payment/J7B8GLBMP9V3G', description: 'Secure payment via PayPal' },
			{ id: 'cashapp', name: 'Cash App', icon: '💵', url: 'https://cash.app/$billaking777', description: 'Send via Cash App' },
			{ id: 'venmo', name: 'Venmo', icon: '📱', url: 'https://venmo.com/William-King-867', description: 'Send via Venmo' },
		];

		// Create donation cards container
		const donationContainer = containerEl.createDiv({ cls: 'dm-donation-container' });
		donationContainer.style.cssText = `
			display: grid;
			grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
			gap: 12px;
			margin: 16px 0;
		`;

		donationMethods.forEach(method => {
			const card = donationContainer.createDiv({ cls: 'dm-donation-card' });
			card.style.cssText = `
				display: flex;
				flex-direction: column;
				align-items: center;
				gap: 8px;
				padding: 16px 12px;
				background: linear-gradient(135deg, rgba(124, 58, 237, 0.1) 0%, rgba(6, 182, 212, 0.1) 100%);
				border: 1px solid var(--background-modifier-border);
				border-radius: 12px;
				cursor: pointer;
				transition: all 0.2s ease;
			`;
			
			card.addEventListener('mouseenter', () => {
				card.style.borderColor = 'var(--interactive-accent)';
				card.style.transform = 'translateY(-2px)';
				card.style.boxShadow = '0 4px 12px rgba(124, 58, 237, 0.2)';
			});
			
			card.addEventListener('mouseleave', () => {
				card.style.borderColor = 'var(--background-modifier-border)';
				card.style.transform = 'translateY(0)';
				card.style.boxShadow = 'none';
			});
			
			card.addEventListener('click', () => {
				window.open(method.url, '_blank');
			});

			const icon = card.createSpan({ text: method.icon });
			icon.style.cssText = 'font-size: 24px;';

			const name = card.createSpan({ text: method.name });
			name.style.cssText = 'font-weight: 600; font-size: 14px;';

			const desc = card.createSpan({ text: method.description });
			desc.style.cssText = 'font-size: 11px; color: var(--text-muted); text-align: center;';
		});

		// Thank you note
		const thankYou = containerEl.createEl('p', { 
			text: '🙏 Thank you for your support! It helps fund new features, bug fixes, and documentation.',
			cls: 'setting-item-description'
		});
		thankYou.style.cssText = 'text-align: center; font-style: italic; margin-top: 12px;';

		// Footer
		containerEl.createEl('hr');
		const footer = containerEl.createEl('p', { 
			text: 'Document Manager — Bringing visual organization to Obsidian 📚',
			cls: 'setting-item-description'
		});
		footer.style.cssText = 'text-align: center; color: var(--text-muted);';

		const author = containerEl.createEl('p', { 
			cls: 'setting-item-description'
		});
		author.style.cssText = 'text-align: center; color: var(--text-muted); margin-top: 4px;';
		author.appendText('Author: Dr. William A King, Jr. ');
		const authorLink = author.createEl('a', {
			text: 'www.billaking.com',
			href: 'https://www.billaking.com'
		});
		authorLink.style.cssText = 'color: var(--interactive-accent);';
	}
}
