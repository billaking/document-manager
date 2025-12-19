// Document Manager - Thumbnail Generator

import { App, TFile, MarkdownRenderer, Component } from 'obsidian';
import type DocumentManagerPlugin from '../main';
import { Document, DocumentType } from './models';

export class ThumbnailGenerator {
	private app: App;
	private plugin: DocumentManagerPlugin;
	private cache: Map<string, string> = new Map();
	private pendingGenerations: Set<string> = new Set();

	constructor(app: App, plugin: DocumentManagerPlugin) {
		this.app = app;
		this.plugin = plugin;
	}

	// Get thumbnail for a document
	async getThumbnail(doc: Document): Promise<string | null> {
		// Check if custom cover is set in frontmatter
		if (doc.cover) {
			const coverPath = this.resolveCoverPath(doc.cover, doc.file);
			const coverFile = this.app.vault.getAbstractFileByPath(coverPath);
			if (coverFile instanceof TFile) {
				return this.app.vault.getResourcePath(coverFile);
			}
		}

		// Check cache
		if (this.cache.has(doc.id)) {
			return this.cache.get(doc.id) || null;
		}

		// Generate based on type
		if (!this.plugin.settings.autoGenerateThumbnails) {
			return this.getPlaceholder(doc.type);
		}

		// Prevent duplicate generation
		if (this.pendingGenerations.has(doc.id)) {
			return this.getPlaceholder(doc.type);
		}

		this.pendingGenerations.add(doc.id);

		try {
			let thumbnail: string | null = null;

			switch (doc.type) {
				case 'markdown':
					thumbnail = await this.generateMarkdownThumbnail(doc);
					break;
				case 'pdf':
					thumbnail = await this.generatePdfThumbnail(doc);
					break;
				case 'epub':
					thumbnail = await this.generateEpubThumbnail(doc);
					break;
				case 'image':
					thumbnail = this.app.vault.getResourcePath(doc.file);
					break;
			}

			if (thumbnail) {
				this.cache.set(doc.id, thumbnail);
			}

			return thumbnail || this.getPlaceholder(doc.type);
		} finally {
			this.pendingGenerations.delete(doc.id);
		}
	}

	// Resolve cover path relative to document or vault
	private resolveCoverPath(coverPath: string, docFile: TFile): string {
		// If absolute path (starts with /)
		if (coverPath.startsWith('/')) {
			return coverPath.substring(1);
		}

		// If relative path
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

		// Assume it's a vault-relative path
		return coverPath;
	}

	private normalizePath(path: string): string {
		const parts = path.split('/').filter(p => p && p !== '.');
		const result: string[] = [];

		for (const part of parts) {
			if (part === '..') {
				result.pop();
			} else {
				result.push(part);
			}
		}

		return result.join('/');
	}

	// Generate thumbnail for markdown file
	private async generateMarkdownThumbnail(doc: Document): Promise<string | null> {
		try {
			const content = await this.app.vault.read(doc.file);
			
			// Look for first image in the document
			const imageMatch = content.match(/!\[([^\]]*)\]\(([^)]+)\)/);
			if (imageMatch) {
				const imagePath = imageMatch[2];
				// Handle both internal and external images
				if (imagePath.startsWith('http')) {
					return imagePath;
				}
				
				const resolvedPath = this.resolveCoverPath(imagePath, doc.file);
				const imageFile = this.app.vault.getAbstractFileByPath(resolvedPath);
				if (imageFile instanceof TFile) {
					return this.app.vault.getResourcePath(imageFile);
				}
			}

			// Look for Obsidian-style embeds
			const embedMatch = content.match(/!\[\[([^\]]+)\]\]/);
			if (embedMatch) {
				const embedPath = embedMatch[1].split('|')[0]; // Remove alias
				const embedFile = this.app.metadataCache.getFirstLinkpathDest(embedPath, doc.file.path);
				if (embedFile instanceof TFile && this.isImageFile(embedFile)) {
					return this.app.vault.getResourcePath(embedFile);
				}
			}

			// Generate text preview as fallback
			return this.generateTextPreview(content, doc);
		} catch (error) {
			console.error('Error generating markdown thumbnail:', error);
			return null;
		}
	}

	// Generate thumbnail for PDF
	private async generatePdfThumbnail(doc: Document): Promise<string | null> {
		// PDF thumbnail generation requires PDF.js which is heavy
		// For now, return a styled placeholder
		// In a full implementation, you'd use PDF.js to render the first page
		return null;
	}

	// Generate thumbnail for EPUB
	private async generateEpubThumbnail(doc: Document): Promise<string | null> {
		try {
			// Read EPUB file as binary
			const data = await this.app.vault.readBinary(doc.file);
			
			// EPUB is a ZIP file, we need to find the cover image
			// This is a simplified approach - full implementation would use JSZip
			
			// For now, return placeholder
			return null;
		} catch (error) {
			console.error('Error generating epub thumbnail:', error);
			return null;
		}
	}

	// Generate text preview thumbnail (renders markdown content as SVG)
	private generateTextPreview(content: string, doc: Document): string | null {
		// Strip frontmatter
		const withoutFrontmatter = content.replace(/^---[\s\S]*?---\n?/, '');
		
		// Clean up markdown syntax for display
		let cleanContent = withoutFrontmatter
			.replace(/^#+\s*/gm, '') // Remove headers
			.replace(/\*\*([^*]+)\*\*/g, '$1') // Bold
			.replace(/\*([^*]+)\*/g, '$1') // Italic
			.replace(/_([^_]+)_/g, '$1') // Italic with underscore
			.replace(/`([^`]+)`/g, '$1') // Inline code
			.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Links
			.replace(/!\[([^\]]*)\]\([^)]+\)/g, '') // Images
			.replace(/!\[\[([^\]]+)\]\]/g, '') // Obsidian embeds
			.replace(/^\s*[-*+]\s+/gm, '• ') // Bullet lists
			.replace(/^\s*\d+\.\s+/gm, '') // Numbered lists
			.replace(/^\s*>\s*/gm, '') // Blockquotes
			.replace(/\n{3,}/g, '\n\n') // Multiple newlines
			.trim();
		
		// Get title and first lines
		const title = this.escapeXml(doc.title);
		const lines = cleanContent.split('\n').filter(l => l.trim()).slice(0, 12);
		
		// Build SVG with text content
		const width = 200;
		const height = 260;
		const padding = 12;
		const lineHeight = 14;
		const titleHeight = 24;
		
		let textElements = '';
		
		// Title
		textElements += `<text x="${padding}" y="${padding + 14}" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="600" fill="#333">${this.truncateText(title, 28)}</text>`;
		
		// Divider line
		textElements += `<line x1="${padding}" y1="${padding + titleHeight}" x2="${width - padding}" y2="${padding + titleHeight}" stroke="#ddd" stroke-width="1"/>`;
		
		// Content lines
		let y = padding + titleHeight + 16;
		for (const line of lines) {
			if (y > height - padding - 10) break;
			const truncated = this.truncateText(this.escapeXml(line), 32);
			textElements += `<text x="${padding}" y="${y}" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="#555">${truncated}</text>`;
			y += lineHeight;
		}
		
		// If there's more content, add ellipsis
		if (lines.length > 12 || cleanContent.length > 500) {
			textElements += `<text x="${padding}" y="${height - padding}" font-family="system-ui, -apple-system, sans-serif" font-size="10" fill="#999">...</text>`;
		}

		const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
			<rect width="${width}" height="${height}" fill="#fafafa"/>
			<rect x="4" y="4" width="${width - 8}" height="${height - 8}" rx="6" fill="#fff" stroke="#e0e0e0" stroke-width="1"/>
			${textElements}
		</svg>`;

		return 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svg)));
	}

	// Escape special XML characters
	private escapeXml(text: string): string {
		return text
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;')
			.replace(/'/g, '&apos;');
	}

	// Truncate text to fit width
	private truncateText(text: string, maxChars: number): string {
		if (text.length <= maxChars) return text;
		return text.substring(0, maxChars - 1) + '…';
	}

	// Get placeholder based on document type
	private getPlaceholder(type: DocumentType): string {
		// Return a data URL for a simple colored placeholder
		const colors: Record<DocumentType, string> = {
			markdown: '#4a9eff',
			pdf: '#e74c3c',
			epub: '#9b59b6',
			image: '#2ecc71'
		};

		const icons: Record<DocumentType, string> = {
			markdown: 'M',
			pdf: 'PDF',
			epub: 'E',
			image: 'IMG'
		};

		const color = colors[type];
		const icon = icons[type];

		// Create SVG placeholder
		const svg = `
			<svg xmlns="http://www.w3.org/2000/svg" width="200" height="260" viewBox="0 0 200 260">
				<rect width="200" height="260" fill="${color}20"/>
				<rect x="10" y="10" width="180" height="240" rx="8" fill="${color}30" stroke="${color}" stroke-width="2"/>
				<text x="100" y="140" text-anchor="middle" font-family="system-ui" font-size="32" font-weight="bold" fill="${color}">${icon}</text>
			</svg>
		`;

		return 'data:image/svg+xml;base64,' + btoa(svg);
	}

	// Check if file is an image
	private isImageFile(file: TFile): boolean {
		const imageExtensions = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'bmp'];
		return imageExtensions.includes(file.extension.toLowerCase());
	}

	// Clear cache for a specific document
	clearCache(docId?: string): void {
		if (docId) {
			this.cache.delete(docId);
		} else {
			this.cache.clear();
		}
	}

	// Preload thumbnails for a list of documents
	async preloadThumbnails(docs: Document[]): Promise<void> {
		const promises = docs.map(doc => this.getThumbnail(doc));
		await Promise.all(promises);
	}
}
