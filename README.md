# Document Manager for Obsidian

A powerful document management system for Obsidian that helps you organize and browse your documents with thumbnails, tags, categories, and advanced filtering.

## Features

### 📚 Document Organization
- **Grid View** - Visual card layout with thumbnails
- **List View** - Compact list with metadata
- **Table View** - Spreadsheet-style data view

### 🖼️ Thumbnails & Covers
- Auto-generated thumbnails from markdown content
- Custom cover images via frontmatter
- Support for multiple document types:
  - 📝 Markdown (.md)
  - 📕 PDF (.pdf)
  - 📖 EPUB (.epub)
  - 🖼️ Images (.png, .jpg, etc.)

### 🏷️ Metadata & Properties
Uses Obsidian's built-in frontmatter system:
- **Cover** - Custom cover image path
- **Category** - Document category
- **Tags** - Obsidian tags (frontmatter + inline)
- **Status** - Document status (Draft, Published, etc.)
- **Rating** - 1-5 star rating
- **Author** - Document author
- **Description** - Brief summary

### 🔍 Filtering & Search
- Filter by document type
- Filter by category
- Filter by tags (click to toggle)
- Filter by status
- Filter by folder
- Filter by rating
- Full-text search across title, description, author, tags

### 📊 Sorting Options
- Title (A-Z / Z-A)
- Date Modified (Newest / Oldest)
- Date Created
- File Type
- Category
- Rating

## Usage

### Opening Document Manager
1. Click the library icon (📚) in the ribbon
2. Use Command Palette: "Open Document Manager"
3. Keyboard shortcut (configurable)

### Setting Document Properties
Add frontmatter to your markdown files:

```yaml
---
title: My Document
cover: covers/my-cover.png
category: Books
status: Published
rating: 5
author: John Doe
description: A brief summary of this document
tags:
  - fiction
  - adventure
---
```

### Custom Cover Images
1. Create a "Covers" folder (or configure another)
2. Add images to use as covers
3. Reference in frontmatter:
   - Relative: `cover: ./images/cover.png`
   - Absolute: `cover: Covers/my-cover.png`
   - Just filename: `cover: my-cover.png` (searches Covers folder)

### Context Menu Actions
Right-click any document for:
- Open / Open in new tab
- Edit properties
- Set cover image
- Set rating
- Copy path
- Reveal in file explorer

## Settings

### Display
- **Default View** - Grid, List, or Table
- **Thumbnail Size** - Card size in grid view
- **Grid Columns** - Number of columns
- **Show Extension** - Display file extensions
- **Show Word Count** - Display word count for markdown
- **Show Date** - Display modified date

### Behavior
- **Auto-generate Thumbnails** - Extract thumbnails automatically
- **Index on Startup** - Scan documents when Obsidian starts
- **Open in New Tab** - Open documents in new tab by default
- **Default Sort** - Initial sorting option
- **Sort Descending** - Sort direction

### Folders
- **Include Folders** - Only show documents from these folders
- **Exclude Folders** - Hide documents in these folders
- **Cover Folder** - Default folder for cover images

### Frontmatter Properties
Customize property names used in frontmatter:
- Cover property (default: `cover`)
- Category property (default: `category`)
- Status property (default: `status`)
- Rating property (default: `rating`)
- Author property (default: `author`)
- Description property (default: `description`)

### Categories & Statuses
Customize available categories and statuses for filtering.

## Installation

### From Obsidian Community Plugins
1. Open Settings → Community Plugins
2. Search for "Document Manager"
3. Install and Enable

### Manual Installation
1. Download `main.js`, `manifest.json`, and `styles.css`
2. Create folder: `.obsidian/plugins/document-manager/`
3. Copy files to the folder
4. Reload Obsidian
5. Enable in Settings → Community Plugins

## Tips

### Best Practices
1. Use consistent frontmatter across documents
2. Create a dedicated Covers folder
3. Use tags for fine-grained categorization
4. Use categories for broad groupings
5. Add descriptions for better search results

### Performance
- For large vaults, disable "Index on Startup"
- Use folder filters to focus on specific areas
- Clear thumbnail cache periodically

## Support

Found a bug or have a feature request? Please open an issue on GitHub.

## License

MIT License - see LICENSE file for details.
