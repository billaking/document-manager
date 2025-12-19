// Document Manager - Data Models and Utilities

import { TFile, TFolder, App } from 'obsidian';

// Document types supported
export type DocumentType = 'markdown' | 'pdf' | 'epub' | 'image';

// Document interface
export interface Document {
	id: string;
	file: TFile;
	title: string;
	type: DocumentType;
	path: string;
	folder: string;
	
	// Metadata from frontmatter
	cover?: string;           // Path to cover image
	category?: string;        // Category property
	tags: string[];           // Tags from frontmatter or inline
	author?: string;
	description?: string;
	status?: string;          // draft, published, archived, etc.
	rating?: number;          // 1-5 stars
	dateCreated: number;
	dateModified: number;
	
	// Computed
	thumbnail?: string;       // Generated or custom thumbnail
	excerpt?: string;         // First few lines of content
	wordCount?: number;
	pageCount?: number;
	size: number;             // File size in bytes
}

// Filter options
export interface FilterOptions {
	type?: DocumentType | 'all';
	category?: string;
	tags?: string[];
	status?: string;
	folder?: string;
	search?: string;
	rating?: number;
}

// Sort options
export type SortOption = 'title' | 'dateCreated' | 'dateModified' | 'type' | 'category' | 'rating';

// View modes
export type ViewMode = 'grid' | 'list' | 'table';

// Settings interface
export interface DocumentManagerSettings {
	// Display
	defaultView: ViewMode;
	thumbnailSize: number;
	gridColumns: number;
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
	includeFolders: string[];     // Folders to include (empty = all)
	excludeFolders: string[];     // Folders to exclude
	coverFolder: string;          // Default folder for covers
	
	// Frontmatter property names
	coverProperty: string;
	categoryProperty: string;
	statusProperty: string;
	ratingProperty: string;
	authorProperty: string;
	descriptionProperty: string;
	
	// Categories and statuses
	categories: string[];
	statuses: string[];
}

export const DEFAULT_SETTINGS: DocumentManagerSettings = {
	// Display
	defaultView: 'grid',
	thumbnailSize: 180,
	gridColumns: 4,
	showExtension: false,
	showWordCount: true,
	showDate: true,
	dateFormat: 'MMM DD, YYYY',
	
	// Behavior
	defaultSort: 'dateModified',
	sortDescending: true,
	autoGenerateThumbnails: true,
	indexOnStartup: true,
	openInNewTab: false,
	
	// Folders
	includeFolders: [],
	excludeFolders: ['.obsidian', 'node_modules', '.git', '.trash'],
	coverFolder: 'Covers',
	
	// Frontmatter property names
	coverProperty: 'cover',
	categoryProperty: 'category',
	statusProperty: 'status',
	ratingProperty: 'rating',
	authorProperty: 'author',
	descriptionProperty: 'description',
	
	// Categories and statuses
	categories: ['Documents', 'Books', 'Articles', 'Notes', 'Projects', 'Reference'],
	statuses: ['Draft', 'In Progress', 'Review', 'Published', 'Archived']
};

// Get document type from file extension
export function getDocumentType(file: TFile): DocumentType | null {
	const ext = file.extension.toLowerCase();
	
	if (ext === 'md') return 'markdown';
	if (ext === 'pdf') return 'pdf';
	if (ext === 'epub') return 'epub';
	if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'].includes(ext)) return 'image';
	
	return null;
}

// Get type icon
export function getTypeIcon(type: DocumentType): string {
	switch (type) {
		case 'markdown': return '📝';
		case 'pdf': return '📕';
		case 'epub': return '📖';
		case 'image': return '🖼️';
		default: return '📄';
	}
}

// Get type color
export function getTypeColor(type: DocumentType): string {
	switch (type) {
		case 'markdown': return '#4a9eff';
		case 'pdf': return '#e74c3c';
		case 'epub': return '#9b59b6';
		case 'image': return '#2ecc71';
		default: return '#95a5a6';
	}
}

// Parse document from file - async to read content for markdown
export async function parseDocument(
	file: TFile,
	app: App,
	settings: DocumentManagerSettings
): Promise<Document> {
	const metadata = app.metadataCache.getFileCache(file);
	const frontmatter = metadata?.frontmatter || {};
	
	// Get tags from frontmatter and inline
	let tags: string[] = [];
	if (frontmatter.tags) {
		if (Array.isArray(frontmatter.tags)) {
			tags = frontmatter.tags;
		} else if (typeof frontmatter.tags === 'string') {
			tags = frontmatter.tags.split(',').map((t: string) => t.trim());
		}
	}
	// Add hashtag tags from metadata
	if (metadata?.tags) {
		tags = [...tags, ...metadata.tags.map(t => t.tag.replace('#', ''))];
	}
	tags = [...new Set(tags)]; // Deduplicate
	
	const type = getDocumentType(file) || 'markdown';
	
	// Get excerpt and word count for markdown files
	let excerpt: string | undefined;
	let wordCount: number | undefined;
	
	if (type === 'markdown') {
		try {
			const content = await app.vault.read(file);
			excerpt = generateExcerpt(content, 150);
			wordCount = countWords(content);
		} catch (e) {
			// Ignore read errors
		}
	}
	
	return {
		id: file.path,
		file,
		title: frontmatter.title || file.basename,
		type,
		path: file.path,
		folder: file.parent?.path || '',
		
		cover: frontmatter[settings.coverProperty],
		category: frontmatter[settings.categoryProperty],
		tags,
		author: frontmatter[settings.authorProperty],
		description: frontmatter[settings.descriptionProperty] || frontmatter.summary,
		status: frontmatter[settings.statusProperty],
		rating: frontmatter[settings.ratingProperty],
		dateCreated: file.stat.ctime,
		dateModified: file.stat.mtime,
		size: file.stat.size,
		excerpt,
		wordCount,
	};
}

// Filter documents
export function filterDocuments(
	documents: Document[],
	filters: FilterOptions
): Document[] {
	return documents.filter(doc => {
		// Type filter
		if (filters.type && filters.type !== 'all' && doc.type !== filters.type) {
			return false;
		}
		
		// Category filter
		if (filters.category && doc.category !== filters.category) {
			return false;
		}
		
		// Tags filter (AND - must have all tags)
		if (filters.tags && filters.tags.length > 0) {
			const hasAllTags = filters.tags.every(tag => 
				doc.tags.some(t => t.toLowerCase() === tag.toLowerCase())
			);
			if (!hasAllTags) return false;
		}
		
		// Status filter (case-insensitive)
		if (filters.status && (!doc.status || doc.status.toLowerCase() !== filters.status.toLowerCase())) {
			return false;
		}
		
		// Folder filter
		if (filters.folder && !doc.folder.startsWith(filters.folder)) {
			return false;
		}
		
		// Rating filter
		if (filters.rating && (!doc.rating || doc.rating < filters.rating)) {
			return false;
		}
		
		// Search filter
		if (filters.search) {
			const query = filters.search.toLowerCase();
			const searchable = [
				doc.title,
				doc.description || '',
				doc.author || '',
				doc.category || '',
				...doc.tags
			].join(' ').toLowerCase();
			
			if (!searchable.includes(query)) {
				return false;
			}
		}
		
		return true;
	});
}

// Sort documents
export function sortDocuments(
	documents: Document[],
	sortBy: SortOption,
	descending: boolean
): Document[] {
	const sorted = [...documents].sort((a, b) => {
		let comparison = 0;
		
		switch (sortBy) {
			case 'title':
				comparison = a.title.localeCompare(b.title);
				break;
			case 'dateCreated':
				comparison = a.dateCreated - b.dateCreated;
				break;
			case 'dateModified':
				comparison = a.dateModified - b.dateModified;
				break;
			case 'type':
				comparison = a.type.localeCompare(b.type);
				break;
			case 'category':
				comparison = (a.category || '').localeCompare(b.category || '');
				break;
			case 'rating':
				comparison = (a.rating || 0) - (b.rating || 0);
				break;
		}
		
		return descending ? -comparison : comparison;
	});
	
	return sorted;
}

// Get all unique tags from documents (returns array of tag names sorted by frequency)
export function getAllTags(documents: Document[]): string[] {
	const tagMap = new Map<string, number>();
	
	documents.forEach(doc => {
		doc.tags.forEach(tag => {
			tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
		});
	});
	
	// Sort by frequency (descending) and return just the tag names
	return Array.from(tagMap.entries())
		.sort((a, b) => b[1] - a[1])
		.map(([tag]) => tag);
}

// Get all unique categories from documents (returns array sorted by frequency)
export function getAllCategories(documents: Document[]): string[] {
	const catMap = new Map<string, number>();
	
	documents.forEach(doc => {
		if (doc.category) {
			catMap.set(doc.category, (catMap.get(doc.category) || 0) + 1);
		}
	});
	
	// Sort by frequency (descending) and return just the category names
	return Array.from(catMap.entries())
		.sort((a, b) => b[1] - a[1])
		.map(([cat]) => cat);
}

// Get document statistics
export interface DocumentStats {
	total: number;
	totalWords: number;
	byType: Record<DocumentType, number>;
	byCategory: Record<string, number>;
	byStatus: Record<string, number>;
}

export function getDocumentStats(documents: Document[]): DocumentStats {
	const stats: DocumentStats = {
		total: documents.length,
		totalWords: 0,
		byType: { markdown: 0, pdf: 0, epub: 0, image: 0 },
		byCategory: {},
		byStatus: {}
	};
	
	documents.forEach(doc => {
		stats.byType[doc.type]++;
		
		if (doc.wordCount) {
			stats.totalWords += doc.wordCount;
		}
		
		if (doc.category) {
			stats.byCategory[doc.category] = (stats.byCategory[doc.category] || 0) + 1;
		}
		
		if (doc.status) {
			stats.byStatus[doc.status] = (stats.byStatus[doc.status] || 0) + 1;
		}
	});
	
	return stats;
}

// Format date
export function formatDate(timestamp: number): string {
	const date = new Date(timestamp);
	return date.toLocaleDateString(undefined, {
		year: 'numeric',
		month: 'short',
		day: 'numeric'
	});
}

// Format relative time
export function formatRelativeTime(timestamp: number): string {
	const now = Date.now();
	const diff = now - timestamp;
	
	const minute = 60 * 1000;
	const hour = 60 * minute;
	const day = 24 * hour;
	const week = 7 * day;
	const month = 30 * day;
	
	if (diff < minute) return 'Just now';
	if (diff < hour) return `${Math.floor(diff / minute)}m ago`;
	if (diff < day) return `${Math.floor(diff / hour)}h ago`;
	if (diff < week) return `${Math.floor(diff / day)}d ago`;
	if (diff < month) return `${Math.floor(diff / week)}w ago`;
	
	return formatDate(timestamp);
}

// Format file size
export function formatFileSize(bytes: number): string {
	if (bytes === 0) return '0 B';
	
	const units = ['B', 'KB', 'MB', 'GB'];
	const k = 1024;
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	
	if (i === 0) return `${bytes} B`;
	
	const size = bytes / Math.pow(k, i);
	return `${size.toFixed(size < 10 ? 1 : 0)} ${units[i]}`;
}

// Generate excerpt from content
export function generateExcerpt(content: string, maxLength: number = 150): string {
	// Remove frontmatter
	const withoutFrontmatter = content.replace(/^---[\s\S]*?---\n?/, '');
	
	// Remove markdown formatting
	const plainText = withoutFrontmatter
		.replace(/#+\s/g, '')           // Headers
		.replace(/\*\*([^*]+)\*\*/g, '$1')  // Bold
		.replace(/\*([^*]+)\*/g, '$1')      // Italic
		.replace(/`([^`]+)`/g, '$1')        // Inline code
		.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')  // Links
		.replace(/!\[([^\]]*)\]\([^)]+\)/g, '')   // Images
		.replace(/[-*+]\s/g, '')         // List markers
		.replace(/^\s*>\s/gm, '')        // Blockquotes
		.replace(/\n+/g, ' ')            // Newlines to spaces
		.trim();
	
	if (plainText.length <= maxLength) {
		return plainText;
	}
	
	return plainText.substring(0, maxLength).trim() + '...';
}

// Count words in content
export function countWords(content: string): number {
	const withoutFrontmatter = content.replace(/^---[\s\S]*?---\n?/, '');
	const words = withoutFrontmatter.trim().split(/\s+/);
	return words.filter(w => w.length > 0).length;
}

// Get folder structure
export function getFolderStructure(app: App, excludeFolders: string[]): TFolder[] {
	const folders: TFolder[] = [];
	
	const collectFolders = (folder: TFolder) => {
		if (!excludeFolders.some(ex => folder.path.startsWith(ex))) {
			folders.push(folder);
			folder.children.forEach(child => {
				if (child instanceof TFolder) {
					collectFolders(child);
				}
			});
		}
	};
	
	const root = app.vault.getRoot();
	root.children.forEach(child => {
		if (child instanceof TFolder) {
			collectFolders(child);
		}
	});
	
	return folders;
}

// Check if file should be included
export function shouldIncludeFile(
	file: TFile,
	settings: DocumentManagerSettings
): boolean {
	// Check extension
	const validExtensions = ['md', 'pdf', 'epub', 'png', 'jpg', 'jpeg', 'gif', 'webp'];
	if (!validExtensions.includes(file.extension.toLowerCase())) {
		return false;
	}
	
	// Check excluded folders
	for (const excluded of settings.excludeFolders) {
		if (file.path.startsWith(excluded)) {
			return false;
		}
	}
	
	// Check include folders (if specified)
	if (settings.includeFolders.length > 0) {
		const inIncludeFolder = settings.includeFolders.some(folder => 
			file.path.startsWith(folder)
		);
		if (!inIncludeFolder) {
			return false;
		}
	}
	
	return true;
}
