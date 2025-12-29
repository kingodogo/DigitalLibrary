import { ApiService } from './apiService.js';

// Service to fetch books using Python backend
export class BookService {
    constructor() {
        this.cache = new Map();
        this.apiService = new ApiService();
    }

    async searchBook(title, author) {
        try {
            const query = `${title} ${author}`.trim();
            const searchResults = await this.apiService.searchBooks(query, 5);
            
            if (searchResults.books && searchResults.books.length > 0) {
                return searchResults.books[0];
            }
            return null;
        } catch (error) {
            console.error('Error searching books:', error);
            return null;
        }
    }

    async fetchBookText(book) {
        // Extract book ID - handle different formats
        let bookId = book.id || book.openLibraryId;
        let source = null;
        
        // Handle Open Library key format
        if (book.openLibraryKey) {
            bookId = book.openLibraryKey.replace('/works/', '').replace('OL', '').replace('W', '');
        }
        
        // Handle Gutenberg ID
        if (book.gutenbergId) {
            source = `gutenberg:${book.gutenbergId}`;
        }
        
        // Fallback to title if no ID
        if (!bookId && book.title) {
            throw new Error('Book ID not found. Please search for the book first.');
        }
        
        const cacheKey = `${bookId}_${source || ''}`;
        
        // Check cache first
        if (this.cache.has(cacheKey)) {
            console.log('Using cached book:', cacheKey);
            return this.cache.get(cacheKey);
        }

        console.log('Fetching book from backend:', book.title, 'ID:', bookId);

        try {
            // Use backend API to fetch book text
            const text = await this.apiService.getBookText(bookId, source);
            
            if (text && text.length > 100) {
                this.cache.set(cacheKey, text);
                return text;
            }
            
            throw new Error('Book text is empty or too short');
        } catch (error) {
            console.error('Error fetching book:', error);
            throw new Error(`Could not fetch book "${book.title}". ${error.message}`);
        }
    }



    async getBookText(book) {
        const text = await this.fetchBookText(book);
        if (!text) {
            throw new Error('Could not fetch book content');
        }
        return text;
    }

    parseBookText(text) {
        if (!text) return [];
        
        // Extract table of contents first
        const toc = this.extractTableOfContents(text);
        
        // Remove Project Gutenberg headers and footers first
        const lines = text.split('\n');
        let startIndex = 0;
        let endIndex = lines.length;
        
        // Find the actual start of the book content (skip TOC)
        // Look for "*** START" markers first
        for (let i = 0; i < Math.min(300, lines.length); i++) {
            const line = lines[i].trim();
            if (/^\*\*\* START/.test(line) || /^\*\*\*START/.test(line)) {
                startIndex = i + 1;
                break;
            }
        }
        
        // If no *** START found, look for the first actual chapter content
        if (startIndex === 0) {
            let foundTOC = false;
            let tocEndIndex = 0;
            
            for (let i = 0; i < Math.min(500, lines.length); i++) {
                const line = lines[i].trim();
                
                // Detect TOC markers
                if (/^(CONTENTS|TABLE OF CONTENTS|INDEX)/i.test(line)) {
                    foundTOC = true;
                }
                
                // Detect TOC entries (chapter titles in list format)
                const isTOCEntry = /^CHAPTER\s+(ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN|ELEVEN|TWELVE|\d+|[IVX]+)/i.test(line) &&
                                   line.length < 100 &&
                                   !line.includes('"') &&
                                   !line.match(/^[A-Z][a-z]+ [a-z]+/);
                
                if (isTOCEntry && foundTOC) {
                    tocEndIndex = i;
                }
                
                // Find the actual start of content
                if (i > 50 &&
                    line.length > 50 &&
                    (line.includes('"') ||
                     line.match(/^[A-Z][a-z]+ [a-z]+ [a-z]+/) ||
                     (line.length > 100 && line.includes(' ')))) {
                    
                    if (i > tocEndIndex + 10 || !foundTOC) {
                        startIndex = i;
                        break;
                    }
                }
            }
        }
        
        // Find end
        for (let i = lines.length - 1; i >= Math.max(0, lines.length - 100); i--) {
            const line = lines[i].trim();
            if (line.includes('*** END') || 
                line.includes('End of Project') ||
                line.includes('End of the Project') ||
                line.includes('***END')) {
                endIndex = i;
                break;
            }
        }
        
        const content = lines.slice(startIndex, endIndex)
            .join('\n')
            .replace(/\r/g, '')
            .trim();
        
        // Store TOC for later use
        this.toc = toc;
        
        if (!content || content.length < 100) {
            console.warn('Content too short after parsing, using full text');
            return this.splitIntoPages(text);
        }
        
        console.log(`Extracted ${content.length} characters of content (from ${text.length} total)`);
        const pages = this.splitIntoPages(content);
        console.log(`Split into ${pages.length} pages`);
        
        // Verify we didn't lose text - check if pages contain most of the content
        const totalPageText = pages.join(' ').replace(/\s+/g, ' ').length;
        const contentLength = content.replace(/\s+/g, ' ').length;
        const textPreserved = (totalPageText / contentLength) * 100;
        
        if (textPreserved < 90) {
            console.warn(`Warning: May have lost text. Pages: ${totalPageText}, Original: ${contentLength} (${textPreserved.toFixed(1)}% preserved)`);
        } else {
            console.log(`✓ Text preserved: ${textPreserved.toFixed(1)}%`);
        }
        
        return pages;
    }
    
    extractTableOfContents(text) {
        const lines = text.split('\n');
        const toc = [];
        let inTOC = false;
        
        for (let i = 0; i < Math.min(500, lines.length); i++) {
            const line = lines[i].trim();
            
            // Detect TOC start
            if (/^(CONTENTS|TABLE OF CONTENTS|INDEX)/i.test(line)) {
                inTOC = true;
                continue;
            }
            
            if (inTOC) {
                // Skip empty lines and separators
                if (!line || line.length < 5) continue;
                
                // Detect TOC entries - various formats
                // Format 1: "CHAPTER ONE PLAYING PILGRIMS"
                // Format 2: "CHAPTER 1 PLAYING PILGRIMS"
                // Format 3: "CHAPTER I. PLAYING PILGRIMS"
                let chapterNum = '';
                let chapterTitle = '';
                
                // Try to match chapter patterns
                const patterns = [
                    /^CHAPTER\s+((?:ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN|ELEVEN|TWELVE|THIRTEEN|FOURTEEN|FIFTEEN|SIXTEEN|SEVENTEEN|EIGHTEEN|NINETEEN|TWENTY|\d+|[IVX]+))[\s\.]+(.+)/i,
                    /^CHAPTER\s+((?:ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN|ELEVEN|TWELVE|THIRTEEN|FOURTEEN|FIFTEEN|SIXTEEN|SEVENTEEN|EIGHTEEN|NINETEEN|TWENTY|\d+|[IVX]+)\s+)(.+)/i
                ];
                
                let matched = false;
                for (const pattern of patterns) {
                    const match = line.match(pattern);
                    if (match) {
                        chapterNum = match[1].trim();
                        chapterTitle = match[2].trim();
                        
                        // Clean up title - remove extra "CHAPTER" if present
                        chapterTitle = chapterTitle.replace(/^CHAPTER\s+/i, '').trim();
                        
                        // Only add if we have both number and title
                        if (chapterNum && chapterTitle && chapterTitle.length > 2) {
                            toc.push({
                                number: chapterNum,
                                title: chapterTitle,
                                page: toc.length + 1
                            });
                            matched = true;
                            break;
                        }
                    }
                }
                
                // If no pattern matched but line looks like TOC entry
                if (!matched && line.length > 10 && line.length < 100 && 
                    /^CHAPTER/i.test(line) && 
                    !line.includes('"') &&
                    !line.match(/^[A-Z][a-z]+ [a-z]+ [a-z]+/)) {
                    
                    // Try to split manually
                    const cleaned = line.replace(/^CHAPTER\s+/i, '');
                    const parts = cleaned.split(/\s+(.+)/);
                    if (parts.length >= 2 && parts[0].trim() && parts[1].trim()) {
                        chapterNum = parts[0].trim();
                        chapterTitle = parts[1].trim().replace(/^CHAPTER\s+/i, '').trim();
                        
                        if (chapterNum && chapterTitle && chapterTitle.length > 2) {
                            toc.push({
                                number: chapterNum,
                                title: chapterTitle,
                                page: toc.length + 1
                            });
                        }
                    }
                }
                
                // Stop if we hit actual content
                if (line.length > 100 || line.includes('"') || 
                    (line.match(/^[A-Z][a-z]+ [a-z]+ [a-z]+/) && i > 20)) {
                    break;
                }
            }
        }
        
        return toc;
    }
    
    splitIntoPages(text) {
        if (!text || text.length < 100) {
            return [text || 'No content available.'];
        }
        
        // More aggressive pagination - split by paragraphs first, then by sentences
        const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 0);
        const pages = [];
        let currentPage = '';
        
        // Conservative page size to prevent overflow - each page is 50% width with padding
        // Account for: padding (2.5rem each side), line height (1.7), font size (1rem)
        // Reduced to 900 chars per page to ensure text fits without cutting off
        const charsPerPage = 900;
        
        // Helper to detect if a paragraph is a chapter heading
        const isChapterHeading = (para) => {
            const trimmed = para.trim();
            if (!trimmed || trimmed.length < 10) return false;
            
            // Check if it's a TOC entry (short, all caps, no dialogue)
            const isTOCEntry = trimmed.length < 80 && 
                              trimmed === trimmed.toUpperCase() && 
                              /^CHAPTER\s+(ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN|ELEVEN|TWELVE|\d+|[IVX]+)/i.test(trimmed) &&
                              !trimmed.includes('"') &&
                              !trimmed.match(/^[A-Z][a-z]+ [a-z]+ [a-z]+/);
            
            // Actual chapter headings
            return !isTOCEntry && (
                /^(CHAPTER|Chapter|PART|Part|BOOK|Book)\s+[IVX\d]+/i.test(trimmed) || 
                /^[IVX]+\.\s+[A-Z]/.test(trimmed) ||
                (trimmed.length > 50 && trimmed.length < 150 && /^CHAPTER\s+[IVX\d]+\s+[A-Z]/.test(trimmed))
            );
        };
        
        for (const para of paragraphs) {
            const trimmedPara = para.trim();
            if (!trimmedPara) continue;
            
            // Check if this is a chapter heading
            const isChapter = isChapterHeading(trimmedPara);
            
            // If it's a chapter heading, start a new page
            if (isChapter && currentPage.trim()) {
                // Save current page before starting new chapter
                pages.push(currentPage.trim());
                currentPage = '';
            }
            
            // If paragraph alone is too long, split it by sentences
            if (trimmedPara.length > charsPerPage) {
                // Save current page if it has content
                if (currentPage.trim()) {
                    pages.push(currentPage.trim());
                    currentPage = '';
                }
                
                // Split long paragraph by sentences
                const sentences = trimmedPara.match(/[^.!?]+[.!?]+/g) || [trimmedPara];
                for (const sentence of sentences) {
                    const trimmedSentence = sentence.trim();
                    if (!trimmedSentence) continue;
                    
                    const testPage = currentPage + (currentPage ? ' ' : '') + trimmedSentence;
                    
                    if (testPage.length <= charsPerPage) {
                        currentPage = testPage;
                    } else {
                        // Current page is full, save it
                        if (currentPage.trim()) {
                            pages.push(currentPage.trim());
                        }
                        // If sentence itself is too long, split by words
                        if (trimmedSentence.length > charsPerPage) {
                            const words = trimmedSentence.split(/\s+/);
                            currentPage = '';
                            for (const word of words) {
                                const testPage2 = currentPage + (currentPage ? ' ' : '') + word;
                                if (testPage2.length <= charsPerPage) {
                                    currentPage = testPage2;
                                } else {
                                    if (currentPage.trim()) {
                                        pages.push(currentPage.trim());
                                    }
                                    currentPage = word;
                                }
                            }
                        } else {
                            currentPage = trimmedSentence;
                        }
                    }
                }
            } else {
                // Paragraph fits, check if it fits on current page
                const testPage = currentPage + (currentPage ? '\n\n' : '') + trimmedPara;
                
                if (testPage.length <= charsPerPage) {
                    currentPage = testPage;
                } else {
                    // Paragraph doesn't fit, save current page and start new one
                    if (currentPage.trim()) {
                        pages.push(currentPage.trim());
                    }
                    currentPage = trimmedPara;
                }
            }
        }
        
        // Add remaining text
        if (currentPage.trim()) {
            pages.push(currentPage.trim());
        }
        
        return pages.length > 0 ? pages : [text.substring(0, charsPerPage)];
    }

    async getBookText(book) {
        const text = await this.fetchBookText(book);
        if (!text) {
            throw new Error('Could not fetch book content');
        }
        return text;
    }

    async getBookPages(book) {
        // For backward compatibility, but we'll use getBookText for lazy loading
        const text = await this.getBookText(book);
        return this.parseBookText(text);
    }
}

