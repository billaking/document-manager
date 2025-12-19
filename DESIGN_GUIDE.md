# 🎨 Document Manager - Design Guide

> **Visual design system and CSS architecture reference**

---

## 📐 Design Philosophy

Document Manager follows Obsidian's native design language while adding purposeful enhancements for document browsing. The design prioritizes:

- **Consistency** — Inherits Obsidian's CSS variables for seamless theme integration
- **Clarity** — Clear visual hierarchy for scanning large document libraries
- **Responsiveness** — Adapts from desktop to mobile gracefully
- **Accessibility** — Sufficient contrast and touch-friendly targets

---

## 🎨 Color System

Document Manager uses Obsidian's CSS custom properties to ensure compatibility with all themes (light and dark).

### Core Colors (Inherited from Obsidian)

| Variable | Purpose | Usage |
|----------|---------|-------|
| `--background-primary` | Main content background | Cards, inputs, main area |
| `--background-secondary` | Secondary surfaces | Sidebar, toolbar, stats bar |
| `--background-modifier-border` | Borders and dividers | All border styling |
| `--background-modifier-hover` | Hover states | Tags, buttons, list items |
| `--text-normal` | Primary text | Titles, body content |
| `--text-muted` | Secondary text | Metadata, labels, stats |
| `--text-on-accent` | Text on accent backgrounds | Active buttons, tags |
| `--interactive-accent` | Primary action color | Focus states, active elements |

### Document Type Colors

Custom badge colors for document type identification:

```css
/* Markdown - Blue */
.dm-card[data-type="markdown"] .dm-type-badge { 
    background: #4a9eff; 
}

/* PDF - Red */
.dm-card[data-type="pdf"] .dm-type-badge { 
    background: #e74c3c; 
}

/* EPUB - Purple */
.dm-card[data-type="epub"] .dm-type-badge { 
    background: #9b59b6; 
}

/* Image - Green */
.dm-card[data-type="image"] .dm-type-badge { 
    background: #2ecc71; 
}
```

### Color Tokens Reference

| Token | Hex Value | Use Case |
|-------|-----------|----------|
| Markdown Blue | `#4a9eff` | MD file badges |
| PDF Red | `#e74c3c` | PDF file badges |
| EPUB Purple | `#9b59b6` | EPUB file badges |
| Image Green | `#2ecc71` | Image file badges |
| Badge Overlay | `rgba(0,0,0,0.6)` | Default badge background |
| Shadow (Light) | `rgba(0,0,0,0.15)` | Card hover shadow |
| Shadow (Dark) | `rgba(0,0,0,0.4)` | Dark theme shadows |

---

## 📏 Typography

### Font Scale

| Element | Size | Weight | Line Height |
|---------|------|--------|-------------|
| Section Headers (h3) | `12px` | 600 | 1.2 |
| Card Title | `14px` | 500 | 1.3 |
| Card Excerpt | `12px` | 400 | 1.4 |
| List Title | `14px` | 500 | 1.2 |
| Table Body | `13px` | 400 | 1.4 |
| Tags | `11px` | 400 | 1.2 |
| Mini Tags | `10px` | 400 | 1.2 |
| Stats Bar | `12px` | 400 | 1.2 |
| Search Input | `14px` | 400 | 1.4 |
| Select Dropdown | `13px` | 400 | 1.4 |

### Text Truncation

Multi-line truncation using `-webkit-line-clamp`:

```css
/* 2-line title truncation */
.dm-card-title {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
}

/* Single-line truncation */
.dm-list-title {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}
```

---

## 📐 Spacing System

### Base Units

| Token | Value | Usage |
|-------|-------|-------|
| `xs` | `4px` | Tag gaps, tight spacing |
| `sm` | `8px` | Card/list padding, small gaps |
| `md` | `12px` | Section padding, medium gaps |
| `lg` | `16px` | Container padding, large gaps |
| `xl` | `20px` | Grid gaps, section margins |

### Component Spacing

```
┌─────────────────────────────────────────┐
│ Sidebar (260px)          │ Main Content │
│ ┌─────────────────────┐  │              │
│ │ Toggle (8px pad)    │  │ ┌──────────┐ │
│ ├─────────────────────┤  │ │ Toolbar  │ │
│ │ Section (12px pad)  │  │ │ (8px 16px│ │
│ │ ┌─────────────────┐ │  │ └──────────┘ │
│ │ │ Search Input    │ │  │ ┌──────────┐ │
│ │ │ (8px 12px pad)  │ │  │ │ Documents│ │
│ │ └─────────────────┘ │  │ │ (16px)   │ │
│ └─────────────────────┘  │ │          │ │
│ ┌─────────────────────┐  │ │ Grid gap │ │
│ │ Clear Btn (12px)    │  │ │ (20px)   │ │
│ └─────────────────────┘  │ └──────────┘ │
│                          │ ┌──────────┐ │
│                          │ │Stats Bar │ │
│                          │ │(8px 16px)│ │
│                          │ └──────────┘ │
└─────────────────────────────────────────┘
```

---

## 🧩 Component Library

### 1. Container Layout

The main container uses flexbox for sidebar + main split:

```css
.dm-container {
    display: flex;
    height: 100%;
    overflow: hidden;
}
```

### 2. Sidebar

**Default State:**
- Width: `260px` (min: `200px`)
- Background: `--background-secondary`
- Border-right: `1px solid --background-modifier-border`
- Scrollable with custom scrollbar

**Collapsed State:**
- Width: `40px`
- Hides all sections except toggle button

```css
.dm-sidebar {
    width: 260px;
    min-width: 200px;
    transition: width 0.2s ease;
}

.dm-sidebar.collapsed {
    width: 40px;
    min-width: 40px;
}
```

### 3. Sidebar Sections

Each filter section follows consistent structure:

```css
.dm-sidebar-section {
    padding: 12px;
    border-bottom: 1px solid var(--background-modifier-border);
}

.dm-sidebar-section h3 {
    margin: 0 0 8px 0;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    color: var(--text-muted);
}
```

### 4. Search Input

```css
.dm-search-input {
    width: 100%;
    padding: 8px 12px;
    border: 1px solid var(--background-modifier-border);
    border-radius: 4px;
    background: var(--background-primary);
    font-size: 14px;
}

.dm-search-input:focus {
    border-color: var(--interactive-accent);
    outline: none;
}
```

### 5. Tags

**Tag Cloud:**
```css
.dm-tag-cloud {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
}

.dm-tag {
    display: inline-block;
    padding: 2px 8px;
    font-size: 11px;
    border-radius: 12px;
    background: var(--background-modifier-hover);
    cursor: pointer;
    transition: all 0.15s ease;
}

.dm-tag:hover,
.dm-tag.active {
    background: var(--interactive-accent);
    color: var(--text-on-accent);
}
```

**Mini Tags (on cards):**
```css
.dm-mini-tag {
    padding: 1px 6px;
    font-size: 10px;
    border-radius: 10px;
    background: var(--background-modifier-hover);
}

.dm-mini-tag.more {
    background: var(--interactive-accent);
    color: var(--text-on-accent);
}
```

### 6. Toolbar

```css
.dm-toolbar {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 16px;
    border-bottom: 1px solid var(--background-modifier-border);
    background: var(--background-secondary);
}
```

**Toolbar Buttons:**
```css
.dm-view-btn {
    padding: 6px 8px;
    background: transparent;
    border: 1px solid var(--background-modifier-border);
    border-radius: 4px;
    cursor: pointer;
}

.dm-view-btn.active {
    background: var(--interactive-accent);
    color: var(--text-on-accent);
    border-color: var(--interactive-accent);
}
```

### 7. Document Grid (Grid View)

```css
.dm-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 20px;
    width: 100%;
}
```

**Card Structure:**
```
┌─────────────────────────────┐
│ ┌─────────────────────────┐ │
│ │      Thumbnail          │ │
│ │    (padding-top: 130%)  │ │
│ │  ┌───────┐    ┌─────┐   │ │
│ │  │ Badge │    │ ★★★ │   │ │
│ │  └───────┘    └─────┘   │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ Title (14px, 500)       │ │
│ │ Excerpt (12px, muted)   │ │
│ │ ┌────┐ ┌────┐ ┌────┐    │ │
│ │ │Cat │ │Date│ │Size│    │ │
│ │ └────┘ └────┘ └────┘    │ │
│ │ ┌───┐┌───┐┌───┐┌────┐   │ │
│ │ │tag││tag││tag││+3  │   │ │
│ │ └───┘└───┘└───┘└────┘   │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

**Card CSS:**
```css
.dm-card {
    background: var(--background-primary);
    border: 1px solid var(--background-modifier-border);
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    transition: all 0.2s ease;
}

.dm-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    border-color: var(--interactive-accent);
}
```

**Thumbnail Container:**
```css
.dm-card-thumb {
    position: relative;
    width: 100%;
    padding-top: 130%; /* Aspect ratio */
    background: var(--background-secondary);
    overflow: hidden;
}

.dm-thumb-img {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}
```

### 8. List View

```css
.dm-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.dm-list-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    background: var(--background-primary);
    border: 1px solid var(--background-modifier-border);
    border-radius: 6px;
    cursor: pointer;
    transition: all 0.15s ease;
}

.dm-list-item:hover {
    background: var(--background-secondary);
    border-color: var(--interactive-accent);
}
```

### 9. Table View

```css
.dm-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
}

.dm-table th {
    text-align: left;
    padding: 12px;
    font-weight: 600;
    color: var(--text-muted);
    border-bottom: 2px solid var(--background-modifier-border);
    background: var(--background-secondary);
}

.dm-table td {
    padding: 10px 12px;
    border-bottom: 1px solid var(--background-modifier-border);
}

.dm-table tbody tr:hover {
    background: var(--background-secondary);
}
```

### 10. Stats Bar

```css
.dm-stats {
    display: flex;
    gap: 16px;
    padding: 8px 16px;
    font-size: 12px;
    color: var(--text-muted);
    border-top: 1px solid var(--background-modifier-border);
    background: var(--background-secondary);
}
```

### 11. Empty State

```css
.dm-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    height: 100%;
    color: var(--text-muted);
}

.dm-empty span {
    font-size: 48px;
    margin-bottom: 16px;
}

.dm-empty p {
    font-size: 18px;
}
```

---

## ✨ Animations

### Hover Lift Effect (Cards)

```css
.dm-card {
    transition: all 0.2s ease;
}

.dm-card:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
```

### Loading Pulse

```css
@keyframes dm-pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
}

.dm-loading {
    animation: dm-pulse 1.5s ease infinite;
}
```

### Sidebar Collapse

```css
.dm-sidebar {
    transition: width 0.2s ease;
}
```

### Button/Tag Hover

```css
.dm-tag {
    transition: all 0.15s ease;
}

.dm-list-item {
    transition: all 0.15s ease;
}
```

---

## 📱 Responsive Design

### Breakpoint: 768px (Tablet/Mobile)

```css
@media (max-width: 768px) {
    /* Sidebar becomes overlay */
    .dm-sidebar {
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        z-index: 100;
        box-shadow: 2px 0 8px rgba(0, 0, 0, 0.2);
    }
    
    .dm-sidebar.collapsed {
        box-shadow: none;
    }
    
    /* Smaller card grid */
    .dm-grid {
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    }
}
```

### Touch Targets

All interactive elements maintain minimum 44px touch target:

| Element | Size |
|---------|------|
| Sidebar Toggle | `~40px` |
| View Buttons | `~36px` (6px padding + icon) |
| Tags | `~24px` (2px + 8px padding) |
| List Items | `~48px` (12px padding × 2 + content) |
| Table Rows | `~44px` (10px + 12px padding) |

---

## 🎭 Theme Compatibility

### Dark Theme Adjustments

```css
.theme-dark .dm-card:hover {
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
}
```

### Testing Themes

Document Manager should be tested with:
- ✅ Default Light
- ✅ Default Dark
- ✅ Minimal theme
- ✅ Blue Topaz
- ✅ Obsidian Nord
- ✅ California Coast

---

## 📜 Custom Scrollbars

```css
.dm-sidebar::-webkit-scrollbar,
.dm-documents::-webkit-scrollbar {
    width: 8px;
}

.dm-sidebar::-webkit-scrollbar-track,
.dm-documents::-webkit-scrollbar-track {
    background: transparent;
}

.dm-sidebar::-webkit-scrollbar-thumb,
.dm-documents::-webkit-scrollbar-thumb {
    background: var(--background-modifier-border);
    border-radius: 4px;
}

.dm-sidebar::-webkit-scrollbar-thumb:hover,
.dm-documents::-webkit-scrollbar-thumb:hover {
    background: var(--background-modifier-border-hover);
}
```

---

## 🏗️ CSS Architecture

### File Structure

```
styles.css (571 lines)
│
├── Container Layout (lines 1-10)
├── Sidebar (lines 11-120)
│   ├── Toggle
│   ├── Sections
│   ├── Search
│   ├── Filters
│   └── Tags
├── Main Content (lines 121-150)
├── Toolbar (lines 151-210)
├── Documents Container (lines 211-230)
├── Empty State (lines 231-250)
├── Grid View (lines 251-380)
│   ├── Grid Layout
│   ├── Cards
│   ├── Thumbnails
│   ├── Badges
│   └── Card Body
├── List View (lines 381-450)
├── Table View (lines 451-510)
├── Stats Bar (lines 511-520)
├── Responsive (lines 521-545)
├── Dark Theme (lines 546-550)
├── Animations (lines 551-560)
└── Scrollbars (lines 561-571)
```

### Naming Convention

Document Manager uses the `dm-` prefix (Document Manager) for all classes:

| Pattern | Example | Purpose |
|---------|---------|---------|
| `dm-{component}` | `dm-sidebar` | Main component |
| `dm-{component}-{element}` | `dm-card-title` | Component child |
| `dm-{component}-{modifier}` | `dm-tag.active` | State modifier |
| `dm-{view}-{element}` | `dm-list-item` | View-specific |

### CSS Variable Usage

**Always use Obsidian variables for:**
- Background colors
- Text colors
- Border colors
- Interactive/accent colors

**Use hardcoded values for:**
- Document type badge colors (brand colors)
- Shadows (opacity-based)
- Animations timing

---

## 🔧 Customization Guide

### Adding New Document Types

1. Add type badge color:
```css
.dm-card[data-type="newtype"] .dm-type-badge { 
    background: #yourcolor; 
}
```

2. Add icon in `models.ts`:
```typescript
case 'newtype': return '🆕';
```

### Adjusting Grid Card Size

Change minimum card width:
```css
.dm-grid {
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
}
```

### Changing Thumbnail Aspect Ratio

Default is 130% (roughly 3:4 book cover):
```css
.dm-card-thumb {
    padding-top: 100%; /* Square */
    padding-top: 75%;  /* 4:3 landscape */
    padding-top: 150%; /* Taller portrait */
}
```

---

## 📋 Design Checklist

When modifying styles, verify:

- [ ] Works in both light and dark themes
- [ ] Hover states are visible
- [ ] Focus states exist for keyboard navigation
- [ ] Touch targets are ≥44px on mobile
- [ ] Text remains readable at all sizes
- [ ] Animations don't cause layout shifts
- [ ] Scrollbars appear when needed
- [ ] Sidebar collapses correctly
- [ ] Cards don't overflow on narrow screens

---

## 📚 Resources

- [Obsidian CSS Variables](https://docs.obsidian.md/Reference/CSS+variables/CSS+variables)
- [Obsidian Plugin API](https://docs.obsidian.md/Plugins/Getting+started/Build+a+plugin)
- [CSS Grid Guide](https://css-tricks.com/snippets/css/complete-guide-grid/)
- [Flexbox Guide](https://css-tricks.com/snippets/css/a-guide-to-flexbox/)

---

**Document Manager Design Guide v1.0.0**  
*Author: Dr. William A King, Jr.*  
*Last Updated: December 2025*
