# 📚 Document Manager - User Guide

> **Your complete guide to organizing and browsing documents in Obsidian**

---

## 🎯 What is Document Manager?

Document Manager transforms Obsidian into a powerful document library. Browse your files visually with thumbnails, filter by metadata, and organize with tags, categories, and ratings—all without leaving Obsidian.

### Supported File Types
| Type | Extensions | Icon |
|------|-----------|------|
| Markdown | `.md` | 📝 |
| PDF | `.pdf` | 📕 |
| EPUB | `.epub` | 📖 |
| Images | `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, `.svg`, `.bmp` | 🖼️ |

---

## 🚀 Getting Started

### Opening Document Manager

**Option 1: Ribbon Icon**
- Click the 📚 library icon in the left ribbon

**Option 2: Command Palette**
1. Press `Ctrl/Cmd + P`
2. Type "Document Manager"
3. Select "Open Document Manager"

**Option 3: Keyboard Shortcut**
- Configure a custom hotkey in Settings → Hotkeys → Search "Document Manager"

---

## 🖼️ View Modes

Document Manager offers three ways to view your documents:

### Grid View (Default)
Visual card layout with thumbnails—perfect for browsing covers and visual content.

```
┌─────────┐  ┌─────────┐  ┌─────────┐
│  Cover  │  │  Cover  │  │  Cover  │
│         │  │         │  │         │
├─────────┤  ├─────────┤  ├─────────┤
│ Title   │  │ Title   │  │ Title   │
│ metadata│  │ metadata│  │ metadata│
└─────────┘  └─────────┘  └─────────┘
```

**Best for:** Visual browsing, book collections, image galleries

### List View
Compact list with metadata columns—efficient for scanning many files.

```
📝 Document Title          Category    Modified      ⭐⭐⭐
📕 Another Document        Books       Dec 18, 2025  ⭐⭐⭐⭐⭐
📖 EPUB File              Reference    Dec 17, 2025  ⭐⭐⭐⭐
```

**Best for:** Quick scanning, large collections, metadata comparison

### Table View
Spreadsheet-style data view with sortable columns.

| Title | Type | Category | Tags | Rating | Modified |
|-------|------|----------|------|--------|----------|
| Doc 1 | 📝 | Books | fiction | ⭐⭐⭐⭐⭐ | Dec 18 |
| Doc 2 | 📕 | Reference | tech | ⭐⭐⭐ | Dec 17 |

**Best for:** Data management, exports, detailed comparison

### Switching Views
Use the toolbar buttons at the top:
- 🔲 Grid
- ☰ List  
- 📊 Table

---

## 🏷️ Document Properties (Frontmatter)

Add metadata to your markdown files using YAML frontmatter:

```yaml
---
title: My Document Title
cover: covers/my-book-cover.png
category: Books
status: Published
rating: 5
author: John Smith
description: A brief summary of this document for search and display.
tags:
  - fiction
  - adventure
  - favorite
---

# Document Content Starts Here...
```

### Property Reference

| Property | Type | Description | Example |
|----------|------|-------------|---------|
| `title` | text | Display title (overrides filename) | `My Book` |
| `cover` | path | Path to cover image | `covers/book.png` |
| `category` | text | Document category | `Books` |
| `status` | text | Workflow status | `Draft`, `Published` |
| `rating` | number | 1-5 star rating | `5` |
| `author` | text | Document author | `Jane Doe` |
| `description` | text | Brief summary | `A guide to...` |
| `tags` | list | Tags for filtering | `- fiction` |

---

## 🖼️ Cover Images & Thumbnails

### Auto-Generated Thumbnails
Document Manager automatically creates thumbnails:
- **Markdown:** First image found in the document
- **Images:** The image itself (scaled)
- **PDF/EPUB:** Type icon placeholder (or custom cover)

### Custom Cover Images

**Method 1: Frontmatter Path**
```yaml
---
cover: covers/my-cover.png
---
```

**Method 2: Relative Path**
```yaml
---
cover: ./images/cover.jpg
---
```

**Method 3: Absolute Vault Path**
```yaml
---
cover: Library/Covers/book-cover.png
---
```

### Setting Up a Covers Folder
1. Create a folder called `Covers` in your vault root
2. Add your cover images there
3. Reference by filename: `cover: my-cover.png`
4. Document Manager will search the Covers folder automatically

### Context Menu: Set Cover
1. Right-click any document
2. Select "Set Cover Image"
3. Choose an image from your vault

---

## 🔍 Filtering Documents

The sidebar provides powerful filtering options:

### Search
Type in the search box to filter by:
- Title
- Description
- Author
- Tags

### Filter by Type
- 📝 Markdown
- 📕 PDF
- 📖 EPUB
- 🖼️ Image

### Filter by Category
Select from your defined categories (e.g., Books, Articles, Notes)

### Filter by Tags
Click tags to toggle them on/off. Multiple tags use AND logic.

### Filter by Status
- Draft
- In Progress
- Review
- Published
- Archived

### Filter by Folder
Limit view to specific folders

### Filter by Rating
- ⭐⭐⭐⭐⭐ (5 stars)
- ⭐⭐⭐⭐ (4 stars)
- ⭐⭐⭐ (3 stars)
- ⭐⭐ (2 stars)
- ⭐ (1 star)

### Clearing Filters
Click "Clear All Filters" at the bottom of the sidebar to reset.

---

## 📊 Sorting Documents

### Sort Options
| Option | Description |
|--------|-------------|
| Title | Alphabetical A-Z or Z-A |
| Modified | Most/least recently modified |
| Created | Most/least recently created |
| Type | Group by file type |
| Category | Group by category |
| Rating | Highest/lowest rated |

### Sort Direction
Click the ↑/↓ button to toggle ascending/descending order.

---

## 🖱️ Context Menu Actions

Right-click any document to access:

| Action | Description |
|--------|-------------|
| **Open** | Open document in current tab |
| **Open in New Tab** | Open document in new tab |
| **Edit Properties** | Edit frontmatter metadata |
| **Set Cover Image** | Choose a cover image |
| **Set Rating** | Quick rating selector |
| **Copy Path** | Copy file path to clipboard |
| **Reveal in Explorer** | Show file in system file manager |
| **Delete** | Move to trash |

---

## ⚙️ Settings

Access settings: **Settings → Community Plugins → Document Manager**

### Display Settings

| Setting | Description | Default |
|---------|-------------|---------|
| Default View | Grid, List, or Table | Grid |
| Thumbnail Size | Card size in pixels | 180 |
| Grid Columns | Number of columns | 4 |
| Show Extension | Display file extensions | Off |
| Show Word Count | Show word count for markdown | On |
| Show Date | Display modified date | On |
| Date Format | Date display format | MMM DD, YYYY |

### Behavior Settings

| Setting | Description | Default |
|---------|-------------|---------|
| Auto-generate Thumbnails | Extract thumbnails automatically | On |
| Index on Startup | Scan documents when Obsidian starts | On |
| Open in New Tab | Open documents in new tab | Off |
| Default Sort | Initial sorting option | Modified |
| Sort Descending | Default sort direction | On |

### Folder Settings

| Setting | Description | Default |
|---------|-------------|---------|
| Include Folders | Only show these folders (empty = all) | Empty |
| Exclude Folders | Hide these folders | .obsidian, node_modules, .git, .trash |
| Cover Folder | Default folder for covers | Covers |

### Frontmatter Property Names

Customize the property names used in frontmatter:

| Setting | Default |
|---------|---------|
| Cover Property | `cover` |
| Category Property | `category` |
| Status Property | `status` |
| Rating Property | `rating` |
| Author Property | `author` |
| Description Property | `description` |

### Categories & Statuses

Customize available options:

**Default Categories:**
- Documents
- Books
- Articles
- Notes
- Projects
- Reference

**Default Statuses:**
- Draft
- In Progress
- Review
- Published
- Archived

---

## 🎨 Customizing Your Library

### Organizing by Category
1. Create broad categories in Settings
2. Add `category: CategoryName` to frontmatter
3. Filter by category in the sidebar

### Using Tags for Fine-Grained Organization
```yaml
tags:
  - genre/fiction
  - author/tolkien
  - series/lotr
  - status/reading
```

### Creating a Book Library
1. Set up a `Books` folder
2. Create a `Covers` folder for book covers
3. Use frontmatter template:

```yaml
---
category: Books
status: Reading
rating: 4
author: Author Name
cover: covers/book-title.jpg
description: Brief book summary
tags:
  - fiction
  - favorite
---
```

### Creating a Research Library
```yaml
---
category: Research
status: Review
author: Research Team
description: Study on topic X
tags:
  - research
  - 2024
  - topic-x
---
```

---

## ⌨️ Keyboard Shortcuts

| Action | Shortcut |
|--------|----------|
| Open Document Manager | Configurable in Hotkeys |
| Search | Click search box or `Tab` to sidebar |
| Navigate | Arrow keys in document grid |
| Open Document | `Enter` or double-click |

---

## 🔧 Commands

Access via Command Palette (`Ctrl/Cmd + P`):

| Command | Description |
|---------|-------------|
| Open Document Manager | Open the document browser |
| Reindex all documents | Force refresh of document index |
| Clear thumbnail cache | Clear cached thumbnails |

---

## 💡 Tips & Best Practices

### Performance Tips
1. **Large vaults:** Disable "Index on Startup" and use manual reindex
2. **Many images:** Use folder filters to focus on specific areas
3. **Slow loading:** Clear thumbnail cache periodically

### Organization Tips
1. **Consistent frontmatter:** Use templates for consistent metadata
2. **Dedicated covers folder:** Keep cover images organized
3. **Tags for details:** Use tags for fine-grained categorization
4. **Categories for groups:** Use categories for broad groupings
5. **Descriptions:** Add descriptions for better search results

### Template Example

Create a template note with standard frontmatter:

```yaml
---
title: {{title}}
category: 
status: Draft
rating: 
author: 
description: 
cover: 
tags:
  - 
---

# {{title}}

## Summary

## Notes

## References
```

---

## ❓ Troubleshooting

### Documents Not Appearing
1. Check if folder is in "Exclude Folders" list
2. Verify file type is supported
3. Click refresh button or run "Reindex all documents"

### Thumbnails Not Loading
1. Check if "Auto-generate Thumbnails" is enabled
2. Verify image paths in frontmatter are correct
3. Run "Clear thumbnail cache" then refresh

### Cover Image Not Showing
1. Verify the cover path is correct
2. Check if image file exists
3. Try absolute path: `cover: Covers/image.png`
4. Ensure image is in supported format

### Slow Performance
1. Disable "Index on Startup"
2. Use folder filters to limit scope
3. Reduce grid columns on slower devices
4. Clear thumbnail cache

### Search Not Finding Documents
1. Ensure documents have been indexed
2. Check if search terms match title, description, author, or tags
3. Clear filters and search again

---

## 📞 Support

**Found a bug?** Open an issue on GitHub

**Feature request?** Submit on GitHub Issues

**Questions?** Check the README or open a discussion

---

## 📄 License

MIT License - See LICENSE file for details.

---

*Document Manager - Bringing visual organization to Obsidian* 📚
