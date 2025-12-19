# 📋 Document Manager - Changelog

All notable changes to Document Manager for Obsidian will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.0.0] - 2025-12-18

### 🎉 Initial Release

The first stable release of Document Manager for Obsidian!

#### ✨ Features

**Document Organization**
- 📚 Three view modes: Grid, List, and Table
- 🖼️ Auto-generated thumbnails from document content
- 🏷️ Full frontmatter metadata support
- ⭐ 1-5 star rating system
- 📂 Category and status organization

**Supported File Types**
- 📝 Markdown (.md) with excerpt and word count
- 📕 PDF documents (.pdf)
- 📖 EPUB e-books (.epub)
- 🖼️ Images (.png, .jpg, .jpeg, .gif, .webp, .svg, .bmp)

**Filtering & Search**
- 🔍 Full-text search across title, description, author, tags
- 🏷️ Filter by document type
- 📂 Filter by category
- 🔖 Filter by tags (click to toggle, AND logic)
- 📋 Filter by status
- 📁 Filter by folder
- ⭐ Filter by rating

**Sorting Options**
- Title (A-Z / Z-A)
- Date Modified (Newest / Oldest)
- Date Created
- File Type
- Category
- Rating

**Cover Images**
- Custom covers via frontmatter `cover` property
- Automatic thumbnail extraction from markdown
- Support for relative, absolute, and vault paths
- Configurable covers folder

**Context Menu**
- Open / Open in new tab
- Edit properties
- Set cover image
- Set rating (quick star selector)
- Copy path
- Reveal in file explorer
- Delete (move to trash)

**Settings**
- Display: View mode, thumbnail size, grid columns
- Behavior: Auto-thumbnails, startup indexing, open in new tab
- Folders: Include/exclude folders, cover folder
- Frontmatter: Customizable property names
- Categories & Statuses: Customizable options

**Commands**
- `Open Document Manager` - Open the document browser
- `Reindex all documents` - Force refresh document index
- `Clear thumbnail cache` - Clear cached thumbnails

#### 🔧 Technical

- TypeScript with strict mode
- esbuild for fast builds
- Obsidian API integration
- In-memory document indexing
- Thumbnail caching system
- File watcher for live updates

---

## [Unreleased]

### 🚀 Planned Features

- [ ] Drag-and-drop document organization
- [ ] Bulk operations (multi-select)
- [ ] Custom thumbnail upload
- [ ] Export document lists
- [ ] PDF thumbnail previews
- [ ] EPUB cover extraction
- [ ] Keyboard navigation
- [ ] Document templates
- [ ] Recent documents view
- [ ] Favorites/bookmarks

### 🔄 Improvements Under Consideration

- Performance optimization for large vaults (10,000+ files)
- Virtual scrolling for better performance
- Advanced search syntax (AND, OR, NOT)
- Search within document content
- Date range filtering
- File size filtering
- Batch metadata editing
- Custom sorting options
- Saved filter presets
- Dark/light theme variants

---

## Version History Summary

| Version | Date | Highlights |
|---------|------|------------|
| 1.0.0 | 2025-12-18 | Initial release with Grid/List/Table views, filtering, sorting, thumbnails |

---

## Upgrade Notes

### Upgrading to 1.0.0

This is the initial release. No upgrade steps required.

**Fresh Installation:**
1. Download `main.js`, `manifest.json`, and `styles.css`
2. Create folder: `.obsidian/plugins/document-manager/`
3. Copy files to the folder
4. Reload Obsidian
5. Enable in Settings → Community Plugins

---

## Contributing

Found a bug? Have a feature request? 

- 🐛 **Bug Reports:** Open an issue on GitHub
- 💡 **Feature Requests:** Submit on GitHub Issues
- 🔧 **Pull Requests:** Welcome! See DEVELOPER.md

---

## License

MIT License - See [LICENSE](LICENSE) for details.

---

*Document Manager - Bringing visual organization to Obsidian* 📚
