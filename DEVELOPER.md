# 🛠️ Document Manager - Developer Guide

> **Technical documentation for plugin development and customization**

---

## 📐 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      DOCUMENT MANAGER                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌─────────────────┐  ┌──────────────────┐   │
│  │    Plugin    │  │  DocumentView   │  │   SettingTab     │   │
│  │   (main.ts)  │──│ (document-view) │──│   (settings)     │   │
│  └──────────────┘  └─────────────────┘  └──────────────────┘   │
│         │                  │                     │              │
│         ▼                  ▼                     ▼              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                     DATA LAYER                          │   │
│  │  ┌───────────┐  ┌────────────┐  ┌───────────────────┐  │   │
│  │  │  Models   │  │ Thumbnails │  │  Document Index   │  │   │
│  │  │ (models)  │  │(thumbnails)│  │   (in-memory)     │  │   │
│  │  └───────────┘  └────────────┘  └───────────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
│         │                                                       │
│         ▼                                                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   OBSIDIAN VAULT                        │   │
│  │  Markdown (.md) | PDF (.pdf) | EPUB (.epub) | Images    │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🗂️ File Structure

```
document-manager/
│
├── main.ts                    # Plugin entry point
│   ├── DocumentManagerPlugin  # Main plugin class
│   ├── onload()              # Plugin initialization
│   ├── activateView()        # View activation
│   └── indexDocuments()      # Document scanning
│
├── src/
│   ├── document-view.ts       # Main view component
│   │   ├── DocumentManagerView (ItemView)
│   │   ├── buildSidebar()    # Filter sidebar
│   │   ├── buildToolbar()    # View controls
│   │   └── renderDocuments() # Document rendering
│   │
│   ├── models.ts              # Data models & utilities
│   │   ├── Document interface
│   │   ├── FilterOptions
│   │   ├── Settings interfaces
│   │   └── Helper functions
│   │
│   ├── settings.ts            # Settings tab
│   │   └── DocumentManagerSettingTab
│   │
│   └── thumbnails.ts          # Thumbnail generation
│       └── ThumbnailGenerator
│
├── styles.css                 # All CSS styles
├── manifest.json              # Plugin metadata
├── package.json               # Dependencies
├── tsconfig.json              # TypeScript config
└── esbuild.config.mjs         # Build configuration
```

---

## 🔧 Development Setup

### Prerequisites

```bash
# Required
node --version  # v16.0.0 or higher
npm --version   # v7.0.0 or higher

# Recommended: VS Code with TypeScript extension
```

### Initial Setup

```bash
# Navigate to plugin folder
cd /path/to/vault/.obsidian/plugins/document-manager

# Install dependencies
npm install

# Start development mode (watch)
npm run dev

# Production build
npm run build
```

### Build Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Development with watch mode |
| `npm run build` | Production build |
| `npx tsc --noEmit` | Type checking only |

---

## 📊 Data Models

### Document Interface

```typescript
interface Document {
    id: string;              // File path as unique ID
    file: TFile;             // Obsidian file reference
    title: string;           // Display title
    type: DocumentType;      // 'markdown' | 'pdf' | 'epub' | 'image'
    path: string;            // Full vault path
    folder: string;          // Parent folder
    
    // Metadata from frontmatter
    cover?: string;          // Cover image path
    category?: string;       // Category property
    tags: string[];          // Tags array
    author?: string;         // Author name
    description?: string;    // Brief description
    status?: string;         // Workflow status
    rating?: number;         // 1-5 star rating
    
    // Timestamps
    dateCreated: number;     // Creation timestamp
    dateModified: number;    // Modified timestamp
    
    // Computed properties
    thumbnail?: string;      // Generated thumbnail URL
    excerpt?: string;        // Content excerpt
    wordCount?: number;      // Word count (markdown)
    pageCount?: number;      // Page count (pdf/epub)
    size: number;            // File size in bytes
}
```

### DocumentType

```typescript
type DocumentType = 'markdown' | 'pdf' | 'epub' | 'image';
```

### FilterOptions Interface

```typescript
interface FilterOptions {
    type?: DocumentType | 'all';
    category?: string;
    tags?: string[];
    status?: string;
    folder?: string;
    search?: string;
    rating?: number;
}
```

### SortOption Type

```typescript
type SortOption = 'title' | 'dateCreated' | 'dateModified' | 'type' | 'category' | 'rating';
```

### ViewMode Type

```typescript
type ViewMode = 'grid' | 'list' | 'table';
```

### Settings Interface

```typescript
interface DocumentManagerSettings {
    // Display
    defaultView: ViewMode;
    thumbnailSize: number;       // 100-300 pixels
    gridColumns: number;         // 2-6 columns
    showExtension: boolean;
    showWordCount: boolean;
    showDate: boolean;
    dateFormat: string;
    
    // Behavior
    defaultSort: SortOption;
    sortDescending: boolean;
    autoGenerateThumbnails: boolean;
    indexOnStartup: boolean;
    openInNewTab: boolean;
    
    // Folders
    includeFolders: string[];
    excludeFolders: string[];
    coverFolder: string;
    
    // Frontmatter property names
    coverProperty: string;
    categoryProperty: string;
    statusProperty: string;
    ratingProperty: string;
    authorProperty: string;
    descriptionProperty: string;
    
    // Custom options
    categories: string[];
    statuses: string[];
}
```

---

## 🔌 Plugin Lifecycle

### Initialization (onload)

```typescript
class DocumentManagerPlugin extends Plugin {
    settings: DocumentManagerSettings;
    thumbnailGenerator: ThumbnailGenerator | null = null;
    private documents: Document[] = [];

    async onload(): Promise<void> {
        // 1. Load settings
        await this.loadSettings();
        
        // 2. Initialize thumbnail generator
        this.thumbnailGenerator = new ThumbnailGenerator(this.app, this);
        
        // 3. Register view
        this.registerView(
            DOCUMENT_VIEW_TYPE,
            (leaf) => new DocumentManagerView(leaf, this)
        );
        
        // 4. Add ribbon icon
        this.addRibbonIcon('library', 'Document Manager', () => {
            this.activateView();
        });
        
        // 5. Add commands
        this.addCommand({
            id: 'open-document-manager',
            name: 'Open Document Manager',
            callback: () => this.activateView()
        });
        
        // 6. Register file watchers
        this.registerEvent(
            this.app.vault.on('create', (file) => this.onFileChange())
        );
        this.registerEvent(
            this.app.vault.on('delete', (file) => this.onFileChange())
        );
        this.registerEvent(
            this.app.vault.on('rename', (file) => this.onFileChange())
        );
        
        // 7. Add settings tab
        this.addSettingTab(new DocumentManagerSettingTab(this.app, this));
        
        // 8. Index on startup (if enabled)
        if (this.settings.indexOnStartup) {
            this.app.workspace.onLayoutReady(async () => {
                await this.indexDocuments();
            });
        }
    }
}
```

### View Activation

```typescript
async activateView(): Promise<void> {
    const { workspace } = this.app;

    let leaf: WorkspaceLeaf | null = null;
    const leaves = workspace.getLeavesOfType(DOCUMENT_VIEW_TYPE);

    if (leaves.length > 0) {
        // View exists, reveal it
        leaf = leaves[0];
    } else {
        // Create new leaf in right panel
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
```

### Document Indexing

```typescript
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
        if (!docType) continue;

        // Parse document metadata
        const doc = await parseDocument(file, this.app, this.settings);
        documents.push(doc);
    }

    this.documents = documents;
    return documents;
}
```

---

## 🖼️ View Component

### DocumentManagerView Structure

```typescript
class DocumentManagerView extends ItemView {
    plugin: DocumentManagerPlugin;
    private documents: Document[] = [];
    private filteredDocuments: Document[] = [];
    private filters: FilterOptions = {};
    private sortBy: SortOption = 'dateModified';
    private sortDescending = true;
    private viewMode: ViewMode = 'grid';

    // UI Elements
    private mainContainer!: HTMLElement;
    private sidebarEl!: HTMLElement;
    private mainContentEl!: HTMLElement;
    private toolbarEl!: HTMLElement;
    private documentGridEl!: HTMLElement;

    async onOpen(): Promise<void> {
        this.mainContainer = this.contentEl.createDiv({ cls: 'dm-container' });
        
        // Sidebar with filters
        this.sidebarEl = this.mainContainer.createDiv({ cls: 'dm-sidebar' });
        this.buildSidebar();

        // Main content area
        this.mainContentEl = this.mainContainer.createDiv({ cls: 'dm-main' });
        
        // Toolbar
        this.toolbarEl = this.mainContentEl.createDiv({ cls: 'dm-toolbar' });
        this.buildToolbar();

        // Document grid
        this.documentGridEl = this.mainContentEl.createDiv({ cls: 'dm-documents' });

        // Load documents
        await this.loadDocuments();
    }
}
```

### Rendering Documents

```typescript
private renderDocuments(): void {
    this.documentGridEl.empty();
    
    // Apply view mode class
    this.documentGridEl.removeClass('grid-view', 'list-view', 'table-view');
    this.documentGridEl.addClass(`${this.viewMode}-view`);

    // Render based on view mode
    switch (this.viewMode) {
        case 'grid':
            this.renderGridView();
            break;
        case 'list':
            this.renderListView();
            break;
        case 'table':
            this.renderTableView();
            break;
    }
}
```

---

## 🖼️ Thumbnail Generator

### ThumbnailGenerator Class

```typescript
class ThumbnailGenerator {
    private app: App;
    private plugin: DocumentManagerPlugin;
    private cache: Map<string, string> = new Map();

    async getThumbnail(doc: Document): Promise<string | null> {
        // 1. Check for custom cover in frontmatter
        if (doc.cover) {
            const coverPath = this.resolveCoverPath(doc.cover, doc.file);
            const coverFile = this.app.vault.getAbstractFileByPath(coverPath);
            if (coverFile instanceof TFile) {
                return this.app.vault.getResourcePath(coverFile);
            }
        }

        // 2. Check cache
        if (this.cache.has(doc.id)) {
            return this.cache.get(doc.id) || null;
        }

        // 3. Generate based on type
        switch (doc.type) {
            case 'markdown':
                return this.generateMarkdownThumbnail(doc);
            case 'image':
                return this.app.vault.getResourcePath(doc.file);
            case 'pdf':
            case 'epub':
                return this.getPlaceholder(doc.type);
        }
    }
}
```

### Cover Path Resolution

```typescript
private resolveCoverPath(coverPath: string, docFile: TFile): string {
    // Absolute path
    if (coverPath.startsWith('/')) {
        return coverPath.substring(1);
    }

    // Relative path
    if (coverPath.startsWith('./') || coverPath.startsWith('../')) {
        const docFolder = docFile.parent?.path || '';
        return this.normalizePath(docFolder + '/' + coverPath);
    }

    // Check in covers folder
    const coversFolder = this.plugin.settings.coverFolder;
    const inCoversFolder = coversFolder + '/' + coverPath;
    if (this.app.vault.getAbstractFileByPath(inCoversFolder)) {
        return inCoversFolder;
    }

    // Vault-relative path
    return coverPath;
}
```

---

## 🎨 CSS Architecture

### CSS Variables

```css
/* Document Manager uses Obsidian's built-in CSS variables */
.dm-container {
    --dm-sidebar-width: 260px;
    --dm-card-gap: 16px;
    --dm-card-radius: 8px;
}
```

### BEM-like Naming

```css
/* Block */
.dm-container { }
.dm-sidebar { }
.dm-toolbar { }

/* Element */
.dm-sidebar-section { }
.dm-toolbar-group { }
.dm-document-card { }

/* Modifier */
.dm-sidebar.collapsed { }
.dm-view-btn.active { }
.dm-tag.active { }
```

### Key CSS Classes

| Class | Description |
|-------|-------------|
| `.dm-container` | Main flex container |
| `.dm-sidebar` | Filter sidebar |
| `.dm-main` | Main content area |
| `.dm-toolbar` | View controls toolbar |
| `.dm-documents` | Document grid/list container |
| `.dm-document-card` | Individual document card |
| `.dm-tag` | Tag badge |
| `.dm-filter-list` | Filter checkbox list |

---

## 🧪 Testing

### Manual Testing Checklist

```
□ Plugin loads without errors
□ All view modes render correctly (Grid/List/Table)
□ Filtering works for all filter types
□ Sorting works in both directions
□ Thumbnails generate for markdown files
□ Custom covers load from frontmatter
□ Context menu actions work
□ Settings persist across reload
□ File watchers update view on changes
□ Performance acceptable with large vaults
```

### Debug Mode

```typescript
// Add to main.ts for debugging
const DEBUG = true;

function debug(...args: any[]) {
    if (DEBUG) console.log('[DocManager]', ...args);
}

// Usage
debug('Documents indexed:', documents.length);
debug('Filter applied:', this.filters);
```

---

## 🚀 Deployment

### Pre-release Checklist

```
□ TypeScript compiles without errors
□ No console errors in production
□ manifest.json version updated
□ README.md accurate
□ Tested on Windows/Mac/Linux
□ Tested with various vault sizes
□ Settings migration (if needed)
```

### Build for Release

```bash
# Clean build
rm -rf node_modules
npm install
npm run build

# Files to distribute:
# - main.js
# - manifest.json
# - styles.css
```

### Version Management

Update these files for each release:
1. `manifest.json` - version field
2. `package.json` - version field
3. `CHANGELOG.md` - version notes

---

## 🔄 Contributing

### Code Style

- TypeScript strict mode
- Consistent naming conventions
- Comment complex logic
- Keep functions focused
- Use Obsidian's built-in CSS variables

### Pull Request Process

1. Fork the repository
2. Create feature branch
3. Implement with tests
4. Update documentation
5. Submit PR with description

---

## 📚 Resources

### Obsidian API

- [Obsidian API Docs](https://docs.obsidian.md/)
- [Plugin Developer Docs](https://docs.obsidian.md/Plugins/Getting+started/Build+a+plugin)
- [Sample Plugin](https://github.com/obsidianmd/obsidian-sample-plugin)

### TypeScript

- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### CSS

- [Obsidian CSS Variables](https://docs.obsidian.md/Reference/CSS+variables)

---

## 📝 API Reference

### Plugin Commands

| Command ID | Description |
|------------|-------------|
| `open-document-manager` | Open the document manager view |
| `reindex-documents` | Force reindex all documents |
| `clear-thumbnail-cache` | Clear cached thumbnails |

### Events

The plugin listens to these Obsidian events:
- `vault.on('create')` - New file created
- `vault.on('delete')` - File deleted
- `vault.on('rename')` - File renamed
- `vault.on('modify')` - File modified

### Utility Functions

```typescript
// Get document type from file
getDocumentType(file: TFile): DocumentType | null

// Parse document metadata
parseDocument(file: TFile, app: App, settings: Settings): Promise<Document>

// Filter documents
filterDocuments(docs: Document[], filters: FilterOptions): Document[]

// Sort documents
sortDocuments(docs: Document[], sortBy: SortOption, desc: boolean): Document[]

// Get all unique tags
getAllTags(docs: Document[]): string[]

// Get all unique categories
getAllCategories(docs: Document[]): string[]
```

---

*Happy coding! Build something amazing.* 🛠️
