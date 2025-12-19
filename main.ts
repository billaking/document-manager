// Document Manager - Obsidian Plugin

import { Plugin, TFile, TFolder, Notice, WorkspaceLeaf } from 'obsidian';
import { DocumentManagerSettingTab } from './src/settings';
import { DocumentManagerView, DOCUMENT_VIEW_TYPE } from './src/document-view';
import { ThumbnailGenerator } from './src/thumbnails';
import { 
	DocumentManagerSettings, DEFAULT_SETTINGS, Document,
	getDocumentType, parseDocument, shouldIncludeFile
} from './src/models';

export default class DocumentManagerPlugin extends Plugin {
	settings: DocumentManagerSettings;
	thumbnailGenerator: ThumbnailGenerator | null = null;
	private documents: Document[] = [];

	async onload(): Promise<void> {
		await this.loadSettings();

		// Initialize thumbnail generator
		this.thumbnailGenerator = new ThumbnailGenerator(this.app, this);

		// Register view
		this.registerView(
			DOCUMENT_VIEW_TYPE,
			(leaf) => new DocumentManagerView(leaf, this)
		);

		// Add ribbon icon
		this.addRibbonIcon('library', 'Document Manager', () => {
			this.activateView();
		});

		// Add commands
		this.addCommand({
			id: 'open-document-manager',
			name: 'Open Document Manager',
			callback: () => this.activateView()
		});

		this.addCommand({
			id: 'reindex-documents',
			name: 'Reindex all documents',
			callback: async () => {
				await this.indexDocuments();
				new Notice('Documents reindexed');
			}
		});

		this.addCommand({
			id: 'clear-thumbnail-cache',
			name: 'Clear thumbnail cache',
			callback: () => {
				this.thumbnailGenerator?.clearCache();
				new Notice('Thumbnail cache cleared');
			}
		});

		// Add settings tab
		this.addSettingTab(new DocumentManagerSettingTab(this.app, this));

		// Watch for file changes
		this.registerEvent(
			this.app.vault.on('create', (file) => {
				if (file instanceof TFile) {
					this.onFileChange();
				}
			})
		);

		this.registerEvent(
			this.app.vault.on('delete', (file) => {
				if (file instanceof TFile) {
					this.thumbnailGenerator?.clearCache(file.path);
					this.onFileChange();
				}
			})
		);

		this.registerEvent(
			this.app.vault.on('rename', (file, oldPath) => {
				if (file instanceof TFile) {
					this.thumbnailGenerator?.clearCache(oldPath);
					this.onFileChange();
				}
			})
		);

		this.registerEvent(
			this.app.vault.on('modify', (file) => {
				if (file instanceof TFile) {
					this.thumbnailGenerator?.clearCache(file.path);
					// Don't reindex on every modification, just clear cache
				}
			})
		);

		// Index on startup if enabled
		if (this.settings.indexOnStartup) {
			this.app.workspace.onLayoutReady(async () => {
				await this.indexDocuments();
			});
		}

		console.log('Document Manager plugin loaded');
	}

	onunload(): void {
		// Cleanup
		this.app.workspace.detachLeavesOfType(DOCUMENT_VIEW_TYPE);
		console.log('Document Manager plugin unloaded');
	}

	async loadSettings(): Promise<void> {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings(): Promise<void> {
		await this.saveData(this.settings);
	}

	// Activate the document manager view
	async activateView(): Promise<void> {
		const { workspace } = this.app;

		let leaf: WorkspaceLeaf | null = null;
		const leaves = workspace.getLeavesOfType(DOCUMENT_VIEW_TYPE);

		if (leaves.length > 0) {
			// View already exists, reveal it
			leaf = leaves[0];
		} else {
			// Create new leaf
			leaf = workspace.getRightLeaf(false);
			if (leaf) {
				await leaf.setViewState({
					type: DOCUMENT_VIEW_TYPE,
					active: true
				});
			}
		}

		if (leaf) {
			workspace.revealLeaf(leaf);
		}
	}

	// Get the active view
	getView(): DocumentManagerView | null {
		const leaves = this.app.workspace.getLeavesOfType(DOCUMENT_VIEW_TYPE);
		if (leaves.length > 0) {
			return leaves[0].view as DocumentManagerView;
		}
		return null;
	}

	// Index all documents in the vault
	async indexDocuments(): Promise<Document[]> {
		const files = this.app.vault.getFiles();
		const documents: Document[] = [];

		for (const file of files) {
			// Check if file should be included
			if (!shouldIncludeFile(file, this.settings)) {
				continue;
			}

			// Check file type
			const docType = getDocumentType(file);
			if (!docType) {
				continue;
			}

			// Parse document
			const doc = await parseDocument(file, this.app, this.settings);
			documents.push(doc);
		}

		this.documents = documents;
		return documents;
	}

	// Get cached documents
	getDocuments(): Document[] {
		return this.documents;
	}

	// Handle file changes
	private onFileChange(): void {
		// Debounce and refresh view
		const view = this.getView();
		if (view) {
			setTimeout(() => view.refresh(), 500);
		}
	}
}
