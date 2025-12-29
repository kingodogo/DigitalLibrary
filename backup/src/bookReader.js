import { ApiService } from './apiService.js';
import { BookService } from './bookService.js';
import { PDFRenderer } from './pdfRenderer.js';
import { EPUBRenderer } from './epubRenderer.js';

export class BookReader {
    constructor() {
        this.apiService = new ApiService();
        this.bookService = new BookService(); // Fallback
        this.currentBook = null;
        this.currentPageIndex = 0;
        this.pages = []; // All parsed pages
        this.loadedPages = []; // Pages currently rendered in DOM
        this.fullBookText = null; // Full book text for lazy loading
        this.isFlipping = false;
        this.isLoading = false;
        this.isLoadingMore = false;
        this.pagesPerChunk = 6; // Load 6 pages at a time (3 pairs)
        this.loadThreshold = 3; // Load more when 3 pages from end
        this.storageKey = 'cozyReadingProgress'; // localStorage key
        this.usePDF = false; // Use PDF rendering
        this.useEPUB = false; // Use EPUB rendering
        this.pdfUrl = null; // PDF URL
        this.epubUrl = null; // EPUB URL
        this.pdfRenderer = null; // PDF renderer instance
        this.epubRenderer = null; // EPUB renderer instance
        
        this.overlay = document.getElementById('bookReaderOverlay');
        this.flipbook = document.getElementById('flipbook3D');
        this.closeBtn = document.getElementById('closeReader');
        this.prevBtn = document.getElementById('prevPageBtn');
        this.nextBtn = document.getElementById('nextPageBtn');
        this.pageIndicator = document.getElementById('readerPageIndicator');
        this.bookTitle = document.getElementById('readerBookTitle');
        this.bookAuthor = document.getElementById('readerBookAuthor');
        
        this.setupEventListeners();
        this.setupPageClickHandlers();
    }

    setupEventListeners() {
        if (this.closeBtn) {
            this.closeBtn.addEventListener('click', () => this.close());
        }

        if (this.prevBtn) {
            this.prevBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.goToPreviousPage();
            });
        }
        
        if (this.nextBtn) {
            this.nextBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.goToNextPage();
            });
        }

        // Keyboard navigation
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Click outside to close
        if (this.overlay) {
            this.overlay.addEventListener('click', (e) => {
                if (e.target === this.overlay) {
                    this.close();
                }
            });
        }
    }

    async openBook(book) {
        if (this.isLoading) return;
        
        console.log('📖 Opening book:', book);
        console.log('Book object keys:', Object.keys(book));
        console.log('Book openLibraryId:', book.openLibraryId);
        console.log('Book id:', book.id);
        console.log('Book openLibraryKey:', book.openLibraryKey);
        
        this.currentBook = book;
        this.isLoading = true;

        // Set book info
        if (this.bookTitle) this.bookTitle.textContent = book.title;
        if (this.bookAuthor) this.bookAuthor.textContent = `by ${book.author}`;

        // Show overlay immediately - no loading screen
        if (this.overlay) {
            this.overlay.classList.add('active');
            document.body.classList.add('book-reader-open');
            document.body.style.overflow = 'hidden';
        }

        // Load saved progress immediately
        const savedProgress = this.loadProgress(book);
        this.currentPageIndex = savedProgress || 0;
        
        // Clear flipbook - will show pages as soon as they load
        if (this.flipbook) {
            this.flipbook.innerHTML = '';
        }

        try {
            // PRIORITY 1: If book has Gutenberg ID, use it DIRECTLY - it's free and reliable
            if (book.gutenbergId) {
                console.log('✅ Book has Gutenberg ID, fetching directly from Project Gutenberg:', book.gutenbergId);
                try {
                    const text = await this.apiService.getBookText(book.gutenbergId, `gutenberg:${book.gutenbergId}`);
                    if (text && text.length > 100) {
                        console.log('✅ Got text from Gutenberg, rendering...');
                        this.renderAsText(text, book);
                        this.isLoading = false;
                        return;
                    }
                } catch (gError) {
                    console.error('Gutenberg fetch failed:', gError);
                    // Continue to other methods below
                }
            }
            
            console.log('Fetching book content for:', book.title);
            const startTime = Date.now();
            
            // Extract book ID - prioritize Open Library ID over custom ID
            let bookId = null;
            
            // Handle Internet Archive direct IDs
            if (book.id && book.id.startsWith('ia_')) {
                bookId = book.id;
            } else if (book.openLibraryKey) {
                // Extract from /works/OL123W format
                bookId = book.openLibraryKey.replace('/works/', '');
            } else if (book.openLibraryId) {
                // Use Open Library ID directly (e.g., "OL82563W")
                bookId = book.openLibraryId;
            } else if (book.id && book.id.includes('/works/')) {
                bookId = book.id.replace('/works/', '');
            } else if (book.id && book.id.startsWith('OL')) {
                bookId = book.id;
            } else if (book.id && !book.id.includes('-')) {
                // If ID is numeric, convert to OL format
                bookId = `OL${book.id}W`;
            } else {
                // Last resort: use the ID as-is (might be custom like "little-women")
                bookId = book.id;
            }
            
            if (!bookId) {
                throw new Error('No book ID available. Please search for the book first.');
            }
            
            console.log('Using bookId:', bookId, 'from book object:', {
                id: book.id,
                openLibraryId: book.openLibraryId,
                openLibraryKey: book.openLibraryKey
            });
            
            // ONLY fetch PDF or page images - NO TEXT
            console.log('Fetching PDF/images for book:', book.title, 'iaId:', book.iaId, 'bookId:', bookId, 'source:', book.source, 'full book object:', book);
            
            // For direct IA books, extract IA ID from bookId if not in book.iaId
            let finalIaId = book.iaId;
            if (bookId.startsWith('ia_')) {
                finalIaId = bookId.replace('ia_', '');
                console.log('Extracted IA ID from bookId:', finalIaId);
            } else if (!finalIaId && book.iaId) {
                finalIaId = book.iaId;
            }
            
            // If no IA ID, the backend will try to find it from Open Library
            // So we still call the API - it will look up the book and find the IA ID
            if (!finalIaId) {
                console.log('No IA ID in book object, but backend will try to find it from Open Library for bookId:', bookId);
            } else {
                console.log('Using IA ID:', finalIaId, 'for bookId:', bookId);
            }
            
            let contentData;
            try {
                // Pass null for iaId if not available - backend will look it up
                contentData = await this.apiService.getBookImages(bookId, finalIaId || null);
            } catch (fetchError) {
                console.error('Error fetching book images:', fetchError);
                // Check if it's a 404 - book not found in Internet Archive
                if (fetchError.message?.includes('404') || fetchError.message?.includes('not found')) {
                    throw new Error('This book is not available in Internet Archive with PDF or page images. Please try searching for the book using the search bar to find a version with Internet Archive access.');
                }
                throw new Error(`Failed to load book: ${fetchError.message || 'Unknown error'}`);
            }
            
            if (!contentData) {
                // Try to fetch text as fallback
                console.log('No PDF/EPUB/images found, trying text fallback...');
                try {
                    const textData = await this.apiService.getBookText(bookId, book.source);
                    if (textData && textData.length > 100) {
                        // Render as text
                        this.renderAsText(textData, book);
                        this.isLoading = false;
                        return;
                    }
                } catch (textError) {
                    console.error('Text fallback also failed:', textError);
                }
                throw new Error('No book content available. This book may not have EPUB, PDF, or page images available in Internet Archive.');
            }
            
            // Check if backend returned text type (fallback)
            if (contentData.type === 'text') {
                console.log('Backend returned text type, fetching text content...');
                try {
                    let text = '';
                    if (contentData.gutenbergId) {
                        text = await this.apiService.getBookText(contentData.gutenbergId, `gutenberg:${contentData.gutenbergId}`);
                    } else if (book.gutenbergId) {
                        // Use gutenbergId from book object
                        text = await this.apiService.getBookText(book.gutenbergId, `gutenberg:${book.gutenbergId}`);
                    } else {
                        text = await this.apiService.getBookText(bookId, book.source);
                    }
                    if (text && text.length > 100) {
                        this.renderAsText(text, book);
                        this.isLoading = false;
                        return;
                    }
                } catch (textError) {
                    console.error('Failed to fetch text:', textError);
                }
            }
            
            // Check if we got an EPUB (preferred - better rendering like pdfbooksworld.com)
            if (contentData.epubUrl) {
                console.log('Found EPUB, loading with EPUB.js:', contentData.epubUrl);
                this.epubUrl = contentData.epubUrl;
                this.useEPUB = true;
                this.usePDF = false;
                this.useImages = false;
                
                // Initialize EPUB renderer
                this.epubRenderer = new EPUBRenderer(this.flipbook);
                const numPages = await this.epubRenderer.loadEPUB(this.epubUrl);
                
                // Create pages array
                this.pages = [];
                for (let i = 1; i <= numPages; i++) {
                    this.pages.push({
                        type: 'epub',
                        pageNumber: i,
                        epubPage: i - 1
                    });
                }
                
                // Load saved progress
                const savedProgress = this.loadProgress(this.currentBook);
                this.currentPageIndex = savedProgress || 0;
                
                // Render initial pages
                await this.epubRenderer.renderCurrentPages(this.currentPageIndex);
                this.updateDisplay();
                this.saveProgress();
                this.isLoading = false;
                return;
            }
            
            // Check if we got a PDF
            if (contentData.pdfUrl) {
                console.log('Found PDF, loading with PDF.js:', contentData.pdfUrl);
                this.pdfUrl = contentData.pdfUrl;
                this.usePDF = true;
                this.useImages = false;
                
                // Initialize PDF renderer
                this.pdfRenderer = new PDFRenderer(this.flipbook);
                const numPages = await this.pdfRenderer.loadPDF(this.pdfUrl);
                
                // Create pages array
                this.pages = [];
                for (let i = 1; i <= numPages; i++) {
                    this.pages.push({
                        type: 'pdf',
                        pageNumber: i,
                        pdfPage: i
                    });
                }
                
                // Load saved progress
                const savedProgress = this.loadProgress(this.currentBook);
                this.currentPageIndex = savedProgress || 0;
                
                // Render initial pages
                await this.renderPDFPages();
                this.updateDisplay();
                this.saveProgress();
                this.isLoading = false;
                return;
            }
            
            // Check if we got page images
            if (contentData.pages && contentData.pages.length > 0) {
                console.log(`Successfully loaded ${contentData.pages.length} page images`);
                // Convert image pages to our format
                this.pages = contentData.pages.map(img => ({
                    type: 'image',
                    url: img.directImage || img.url || img.thumbnail,
                    thumbnail: img.thumbnail || img.url || img.directImage,
                    pageNumber: img.pageNumber || img.page || 1
                }));
                this.useImages = true;
                this.usePDF = false;
                const loadTime = ((Date.now() - startTime) / 1000).toFixed(1);
                console.log(`Loaded ${this.pages.length} page images in ${loadTime}s`);
            } else {
                throw new Error('No PDF or page images available for this book. The book may not be available in Internet Archive.');
            }
            
            if (!this.pages || this.pages.length === 0) {
                throw new Error('No book pages found. This book may not have PDF or page images available in Internet Archive.');
            }
            
            // Load pages starting from saved position - NO loading messages
            this.loadedPages = [];
            
            // Load current chunk first (what user is reading)
            const startChunk = Math.floor(this.currentPageIndex / this.pagesPerChunk) * this.pagesPerChunk;
            await this.loadPageChunk(startChunk);
            
            // Also load previous chunk if not at start
            if (this.currentPageIndex > 0) {
                const prevChunk = Math.max(0, startChunk - this.pagesPerChunk);
                await this.loadPageChunk(prevChunk);
            }
            
            // Pre-load multiple chunks ahead to prevent blank pages
            for (let i = 1; i <= 5; i++) {
                const chunkIndex = startChunk + (i * this.pagesPerChunk);
                if (chunkIndex < this.pages.length) {
                    await this.loadPageChunk(chunkIndex);
                }
            }
            
            // Render and show immediately - NO delays
            this.renderPages();
            this.updateDisplay();
            
            // Save progress
            this.saveProgress();
        } catch (error) {
            console.error('Error loading book:', error);
            
            // Last resort: try to get text and render it
            if (!this.pages || this.pages.length === 0) {
                console.log('Attempting text fallback...');
                try {
                    let text = null;
                    
                    // Try Gutenberg first if available (most reliable)
                    if (book.gutenbergId) {
                        console.log('Trying Project Gutenberg with ID:', book.gutenbergId);
                        try {
                            text = await this.apiService.getBookText(book.gutenbergId, `gutenberg:${book.gutenbergId}`);
                            if (text && text.length > 100) {
                                console.log('✅ Got text from Gutenberg, rendering...');
                                this.renderAsText(text, book);
                                this.isLoading = false;
                                return;
                            }
                        } catch (gError) {
                            console.log('Gutenberg failed:', gError.message);
                        }
                    }
                    
                    // If Gutenberg didn't work, try Open Library
                    if (!text || text.length < 100) {
                        let fallbackBookId = book.openLibraryId || book.id;
                        if (fallbackBookId && fallbackBookId.startsWith('OL')) {
                            // Already in correct format
                        } else if (fallbackBookId && !fallbackBookId.includes('-')) {
                            fallbackBookId = `OL${fallbackBookId}W`;
                        }
                        
                        console.log('Trying Open Library with ID:', fallbackBookId || book.id);
                        text = await this.apiService.getBookText(fallbackBookId || book.id, book.source || 'openlibrary');
                    }
                    
                    if (text && text.length > 100) {
                        console.log('✅ Got text, rendering...');
                        this.renderAsText(text, book);
                        this.isLoading = false;
                        return;
                    } else {
                        console.error('Text too short or empty:', text?.length || 0);
                    }
                } catch (textError) {
                    console.error('Text fallback failed:', textError);
                }
            }
            let errorMessage = error.message || 'Could not load book. Please try again later.';
            
            // Provide helpful error messages
            if (errorMessage.includes('Backend server')) {
                errorMessage += '\n\nMake sure to run: npm run server';
            }
            
            this.showError(errorMessage);
        } finally {
            this.isLoading = false;
        }
    }

    // Save reading progress to localStorage
    saveProgress() {
        if (!this.currentBook) return;
        
        const bookId = this.currentBook.id || this.currentBook.openLibraryId || this.currentBook.title;
        const progress = {
            bookId: bookId,
            title: this.currentBook.title,
            pageIndex: this.currentPageIndex,
            timestamp: Date.now()
        };
        
        try {
            const allProgress = this.getAllProgress();
            allProgress[bookId] = progress;
            localStorage.setItem(this.storageKey, JSON.stringify(allProgress));
        } catch (e) {
            console.error('Failed to save progress:', e);
        }
    }
    
    // Load reading progress from localStorage
    loadProgress(book) {
        if (!book) return null;
        
        const bookId = book.id || book.openLibraryId || book.title;
        
        try {
            const allProgress = this.getAllProgress();
            const saved = allProgress[bookId];
            
            if (saved && saved.pageIndex !== undefined) {
                return saved.pageIndex;
            }
        } catch (e) {
            console.error('Failed to load progress:', e);
        }
        
        return null;
    }
    
    // Get all reading progress
    getAllProgress() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : {};
        } catch (e) {
            return {};
        }
    }

    showError(message) {
        if (!this.flipbook) return;
        this.flipbook.innerHTML = `
            <div class="error-container">
                <div class="error-icon">📚</div>
                <p class="error-message">${message}</p>
                <button class="error-retry-btn" onclick="location.reload()">Try Again</button>
            </div>
        `;
    }

    async loadPageChunk(startIndex) {
        if (this.isLoadingMore) return;
        
        const endIndex = Math.min(startIndex + this.pagesPerChunk, this.pages.length);
        const chunk = this.pages.slice(startIndex, endIndex);
        
        console.log(`Loading page chunk: ${startIndex} to ${endIndex}`);
        
        // Add pages to loaded pages
        chunk.forEach((pageContent, relativeIndex) => {
            const absoluteIndex = startIndex + relativeIndex;
            if (!this.loadedPages[absoluteIndex]) {
                this.loadedPages[absoluteIndex] = pageContent;
            }
        });
    }

    async checkAndLoadMore() {
        const totalLoaded = this.loadedPages.filter(p => p !== undefined).length;
        const pagesUntilEnd = totalLoaded - this.currentPageIndex;
        
        // If we're within threshold of loaded pages, load more
        if (pagesUntilEnd <= this.loadThreshold && totalLoaded < this.pages.length) {
            if (!this.isLoadingMore) {
                this.isLoadingMore = true;
                
                // Load multiple chunks ahead to prevent blank pages
                const chunksToLoad = Math.min(5, Math.ceil((this.pages.length - totalLoaded) / this.pagesPerChunk));
                for (let i = 0; i < chunksToLoad; i++) {
                    await this.loadPageChunk(totalLoaded + (i * this.pagesPerChunk));
                }
                
                this.isLoadingMore = false;
                
                // Re-render to show new pages
                this.renderPages();
                this.updateDisplay();
            }
        }
    }

    renderPages() {
        if (!this.flipbook) return;
        
        // Clear only pages that aren't loaded yet
        const existingPages = this.flipbook.querySelectorAll('.flipbook-page');
        const loadedCount = this.loadedPages.filter(p => p !== undefined).length;
        
        // Remove pages beyond what we've loaded
        existingPages.forEach((page, index) => {
            if (index >= loadedCount) {
                page.remove();
            }
        });

        // Render only loaded pages - make current pages visible immediately
        this.loadedPages.forEach((pageContent, index) => {
            if (pageContent === undefined) return;
            
            // Check if page already exists
            const existingPage = document.getElementById(`page-${index}`);
            if (existingPage) {
                // Page already exists, don't recreate
                return;
            }
            
            const side = index % 2 === 0 ? 'left' : 'right';
            // For images, we need to handle pairs differently
            const page = this.createPage(pageContent, index, side);
            this.flipbook.appendChild(page);
        });
        
        // Don't call updateDisplay() here - it causes infinite recursion
        // The caller should call updateDisplay() after renderPages()
    }

    createPage(content, pageNum, side) {
        const page = document.createElement('div');
        page.className = `flipbook-page ${side}-page`;
        page.id = `page-${pageNum}`;
        
        let pageContent = '';
        
        // Check if this is an image page or text page
        if (this.useImages && content && content.type === 'image') {
            // Render as actual book page image
            const imageUrl = content.directImage || content.url || content.thumbnail;
            
            // Check if it's a BookReader URL (needs iframe) or direct image
            const isBookReaderUrl = imageUrl.includes('/stream/') && imageUrl.includes('/mode/');
            
            if (isBookReaderUrl) {
                // Use iframe for BookReader pages
                pageContent = `
                    <div class="flipbook-page-content book-page-image">
                        <iframe src="${imageUrl}" 
                                class="book-page-iframe"
                                frameborder="0"
                                scrolling="no"
                                allow="fullscreen"
                                loading="lazy"></iframe>
                        <div class="flipbook-page-number">${content.pageNumber}</div>
                    </div>
                `;
            } else {
                // Use direct image
                pageContent = `
                    <div class="flipbook-page-content book-page-image">
                        <img src="${imageUrl}" 
                             alt="Page ${content.pageNumber}" 
                             class="book-page-img"
                             loading="lazy"
                             crossorigin="anonymous"
                             onerror="console.error('Failed to load page image:', '${imageUrl}'); this.style.display='none';">
                        <div class="flipbook-page-number">${content.pageNumber}</div>
                    </div>
                `;
            }
        } else if (this.usePDF && content && content.type === 'pdf') {
            // PDF pages are handled by PDFRenderer
            return null; // Will be created by renderPDFPages
        } else {
            // Check if this is a TOC page
            if (content && typeof content === 'object' && content.type === 'toc' && content.content) {
                let tocHTML = '<div class="table-of-contents">';
                tocHTML += '<h1 class="toc-title">Table of Contents</h1>';
                tocHTML += '<div class="toc-list">';
                
                content.content.forEach((entry) => {
                    // Convert spelled numbers to digits for compact display
                    const numberMap = {
                        'ONE': '1', 'TWO': '2', 'THREE': '3', 'FOUR': '4', 'FIVE': '5',
                        'SIX': '6', 'SEVEN': '7', 'EIGHT': '8', 'NINE': '9', 'TEN': '10',
                        'ELEVEN': '11', 'TWELVE': '12', 'THIRTEEN': '13', 'FOURTEEN': '14', 'FIFTEEN': '15',
                        'SIXTEEN': '16', 'SEVENTEEN': '17', 'EIGHTEEN': '18', 'NINETEEN': '19', 'TWENTY': '20',
                        'TWENTY-ONE': '21', 'TWENTY-TWO': '22', 'TWENTY-THREE': '23', 'TWENTY-FOUR': '24', 'TWENTY-FIVE': '25',
                        'TWENTY-SIX': '26', 'TWENTY-SEVEN': '27', 'TWENTY-EIGHT': '28', 'TWENTY-NINE': '29', 'THIRTY': '30',
                        'THIRTY-ONE': '31', 'THIRTY-TWO': '32', 'THIRTY-THREE': '33', 'THIRTY-FOUR': '34', 'THIRTY-FIVE': '35',
                        'THIRTY-SIX': '36', 'THIRTY-SEVEN': '37', 'THIRTY-EIGHT': '38', 'THIRTY-NINE': '39', 'FORTY': '40',
                        'FORTY-ONE': '41', 'FORTY-TWO': '42', 'FORTY-THREE': '43', 'FORTY-FOUR': '44', 'FORTY-FIVE': '45',
                        'FORTY-SIX': '46', 'FORTY-SEVEN': '47', 'FORTY-EIGHT': '48', 'FORTY-NINE': '49', 'FIFTY': '50'
                    };
                    
                    let chapterNum = entry.number.toUpperCase();
                    if (numberMap[chapterNum]) {
                        chapterNum = numberMap[chapterNum];
                    }
                    
                    tocHTML += `<div class="toc-entry">
                        <span class="toc-chapter">${chapterNum}</span>
                        <span class="toc-title-text">${this.escapeHtml(entry.title)}</span>
                        <span class="toc-page">${entry.page}</span>
                    </div>`;
                });
                
                tocHTML += '</div></div>';
                
                // TOC is always page 1
                pageContent = `
                    <div class="flipbook-page-content">
                        ${tocHTML}
                        <div class="flipbook-page-number">1</div>
                    </div>
                `;
            } else {
                // TEXT CONTENT - Render as formatted text
                let textContent = '';
                if (typeof content === 'string') {
                    textContent = content;
                } else if (content && content.content) {
                    textContent = content.content;
                } else if (content && typeof content === 'object') {
                    // Try to extract text from various formats
                    textContent = content.text || content.pageText || JSON.stringify(content);
                }
                
                // Format the text with proper pagination
                const formatted = this.formatText(textContent);
                
                // Calculate correct page number
                // pageNum is the index in pages array (0-based)
                // Each "page" in the book is actually 2 array items (left + right)
                // If TOC exists, it's at index 0, so we need to account for that
                const hasTOC = this.toc && this.toc.length > 0;
                let actualPageNum;
                if (hasTOC && pageNum === 0) {
                    actualPageNum = 1; // TOC page
                } else if (hasTOC) {
                    // After TOC: pageNum 2,3 = page 2, pageNum 4,5 = page 3, etc.
                    actualPageNum = Math.floor((pageNum - 1) / 2) + 1;
                } else {
                    // No TOC: pageNum 0,1 = page 1, pageNum 2,3 = page 2, etc.
                    actualPageNum = Math.floor(pageNum / 2) + 1;
                }
                
                pageContent = `
                    <div class="flipbook-page-content">
                        <div class="book-text-content">${formatted}</div>
                        <div class="flipbook-page-number">${actualPageNum}</div>
                    </div>
                `;
            }
        }
        
        page.innerHTML = pageContent;
        
        // Add cozy entrance animation with staggered delay
        page.style.animationDelay = `${(pageNum % 6) * 0.05}s`;
        
        return page;
    }

    createEmptyPage(pageNum, side) {
        const page = document.createElement('div');
        page.className = `flipbook-page ${side}-page empty-page`;
        page.id = `page-${pageNum}`;
        
        page.innerHTML = `
            <div class="flipbook-page-content">
                <div class="empty-page-content">
                    <p>The End</p>
                </div>
            </div>
        `;
        
        return page;
    }

    formatText(text) {
        if (!text) return '<p>No content available.</p>';
        
        // Escape HTML to prevent XSS
        const escapeHtml = (str) => {
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        };
        
        // Clean text - preserve structure
        let cleaned = text
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n')
            .replace(/\n{4,}/g, '\n\n\n')
            .replace(/[ \t]{3,}/g, '  ')
            .trim();
        
        // Better chapter detection patterns
        const chapterPatterns = [
            /^(CHAPTER|Chapter)\s+[IVX\d]+[\.:]?\s*[^\n]{0,100}/gmi,
            /^(PART|Part)\s+[IVX\d]+[\.:]?\s*[^\n]{0,100}/gmi,
            /^[A-Z][A-Z\s]{15,80}$/gm, // All caps headings
            /^Chapter\s+\d+[\.:]?\s*[^\n]{0,100}/gmi,
            /^CHAPTER\s+\d+[\.:]?\s*[^\n]{0,100}/gmi
        ];
        
        // Split into lines first to detect chapter headings better
        const lines = cleaned.split(/\n/);
        const formatted = [];
        let currentParagraph = '';
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i].trim();
            if (!line) {
                if (currentParagraph) {
                    formatted.push(currentParagraph);
                    currentParagraph = '';
                }
                continue;
            }
            
            // Check if line is a chapter heading
            let isChapter = false;
            for (const pattern of chapterPatterns) {
                pattern.lastIndex = 0;
                if (pattern.test(line)) {
                    // Save current paragraph if exists
                    if (currentParagraph) {
                        formatted.push(`<p>${escapeHtml(currentParagraph)}</p>`);
                        currentParagraph = '';
                    }
                    // Add chapter heading
                    formatted.push(`<h2 class="chapter-heading">${escapeHtml(line)}</h2>`);
                    isChapter = true;
                    break;
                }
            }
            
            if (isChapter) continue;
            
            // Check for dialogue
            if (line.startsWith('"') || line.startsWith("'") || line.match(/^["'"]/)) {
                if (currentParagraph) {
                    formatted.push(`<p>${escapeHtml(currentParagraph)}</p>`);
                    currentParagraph = '';
                }
                formatted.push(`<p class="dialogue">${escapeHtml(line)}</p>`);
                continue;
            }
            
            // Add to current paragraph
            if (currentParagraph) {
                currentParagraph += ' ' + line;
            } else {
                currentParagraph = line;
            }
            
            // If paragraph is getting long, start a new one
            if (currentParagraph.length > 500 && line.match(/[.!?]$/)) {
                formatted.push(`<p>${escapeHtml(currentParagraph)}</p>`);
                currentParagraph = '';
            }
        }
        
        // Add remaining paragraph
        if (currentParagraph) {
            formatted.push(`<p>${escapeHtml(currentParagraph)}</p>`);
        }
        
        if (formatted.length > 0) {
            return formatted.join('');
        }
        
        // Fallback: simple paragraph formatting
        cleaned = cleaned.replace(/\n/g, ' ').replace(/[ ]{2,}/g, ' ');
        return `<p>${escapeHtml(cleaned)}</p>`;
    }

    updateDisplay() {
        const allPages = document.querySelectorAll('.flipbook-page');
        const loadedCount = this.loadedPages.filter(p => p !== undefined).length;
        const totalPages = this.pages.length;

        if (allPages.length === 0 && loadedCount > 0) {
            // Pages need to be rendered
            this.renderPages();
            // After rendering, continue with display update
            // Use requestAnimationFrame to break the call stack
            requestAnimationFrame(() => {
                this.updateDisplayInternal();
            });
            return;
        }
        
        this.updateDisplayInternal();
    }
    
    updateDisplayInternal() {
        const allPages = document.querySelectorAll('.flipbook-page');
        const loadedCount = this.loadedPages.filter(p => p !== undefined).length;
        const totalPages = this.pages.length;

        // Hide all pages first
        allPages.forEach((page) => {
            page.style.display = 'none';
            page.classList.remove('flipped');
        });

        // Show current page pair (left and right pages)
        const leftPageIndex = this.currentPageIndex;
        const rightPageIndex = this.currentPageIndex + 1;

        // Show left page
        if (leftPageIndex < totalPages) {
            // Ensure page is loaded
            if (leftPageIndex < loadedCount) {
                const leftPage = document.getElementById(`page-${leftPageIndex}`);
                if (leftPage) {
                    leftPage.style.display = 'block';
                    leftPage.style.zIndex = '10';
                    leftPage.classList.add('active');
                    leftPage.classList.remove('flipped');
                } else {
                    // Page not rendered yet, render it
                    if (this.loadedPages[leftPageIndex]) {
                        const side = leftPageIndex % 2 === 0 ? 'left' : 'right';
                        const page = this.createPage(this.loadedPages[leftPageIndex], leftPageIndex, side);
                        this.flipbook.appendChild(page);
                    }
                }
            } else {
                // Need to load this page immediately
                this.loadPageChunk(leftPageIndex);
                // Pages will be rendered when loaded, don't call renderPages here
            }
        }

        // Show right page (if exists)
        if (rightPageIndex < totalPages) {
            if (rightPageIndex < loadedCount) {
                const rightPage = document.getElementById(`page-${rightPageIndex}`);
                if (rightPage) {
                    rightPage.style.display = 'block';
                    rightPage.style.zIndex = '9';
                    rightPage.classList.add('active');
                    rightPage.classList.remove('flipped');
                } else {
                    // Page not rendered yet, render it
                    if (this.loadedPages[rightPageIndex]) {
                        const side = rightPageIndex % 2 === 0 ? 'left' : 'right';
                        const page = this.createPage(this.loadedPages[rightPageIndex], rightPageIndex, side);
                        this.flipbook.appendChild(page);
                    }
                }
            } else {
                // Need to load this page immediately
                this.loadPageChunk(rightPageIndex);
                // Pages will be rendered when loaded, don't call renderPages here
            }
        }

        // Flip previous pages (all pages before current)
        for (let i = 0; i < this.currentPageIndex && i < loadedCount; i++) {
            const page = document.getElementById(`page-${i}`);
            if (page) {
                page.style.display = 'block';
                page.classList.add('flipped');
                page.style.zIndex = String(Math.max(5, 20 - i));
            }
        }

        // Update controls - make sure buttons are always clickable when appropriate
        const canGoPrev = this.currentPageIndex > 0;
        const canGoNext = this.currentPageIndex < totalPages - 2;
        
        if (this.prevBtn) {
            const prevDisabled = !canGoPrev || this.isFlipping || this.isLoading || this.isLoadingMore;
            this.prevBtn.disabled = prevDisabled;
            // Remove pointer-events when disabled to prevent clicks
            if (prevDisabled) {
                this.prevBtn.style.opacity = '0.5';
                this.prevBtn.style.cursor = 'not-allowed';
                this.prevBtn.style.pointerEvents = 'none';
            } else {
                this.prevBtn.style.opacity = '1';
                this.prevBtn.style.cursor = 'pointer';
                this.prevBtn.style.pointerEvents = 'auto';
            }
        }
        if (this.nextBtn) {
            const nextDisabled = (!canGoNext && loadedCount >= totalPages) || this.isFlipping || this.isLoading || this.isLoadingMore;
            this.nextBtn.disabled = nextDisabled;
            // Remove pointer-events when disabled to prevent clicks
            if (nextDisabled) {
                this.nextBtn.style.opacity = '0.5';
                this.nextBtn.style.cursor = 'not-allowed';
                this.nextBtn.style.pointerEvents = 'none';
            } else {
                this.nextBtn.style.opacity = '1';
                this.nextBtn.style.cursor = 'pointer';
                this.nextBtn.style.pointerEvents = 'auto';
            }
        }

        // Update indicator with progress
        if (this.pageIndicator) {
            // Account for TOC if present
            const hasTOC = this.toc && this.toc.length > 0;
            let currentPageNum, totalPagePairs;
            
            if (hasTOC) {
                // TOC is page 1, then content starts
                if (this.currentPageIndex === 0) {
                    currentPageNum = 1; // TOC
                } else {
                    // After TOC: pageNum 2,3 = page 2, pageNum 4,5 = page 3, etc.
                    currentPageNum = Math.floor((this.currentPageIndex - 1) / 2) + 2;
                }
                // Total: 1 for TOC + content pages
                totalPagePairs = 1 + Math.ceil((totalPages - 1) / 2);
            } else {
                // No TOC: pageNum 0,1 = page 1, pageNum 2,3 = page 2, etc.
                currentPageNum = Math.floor(this.currentPageIndex / 2) + 1;
                totalPagePairs = Math.ceil(totalPages / 2);
            }
            
            const progressPercent = totalPagePairs > 0 ? Math.round((currentPageNum / totalPagePairs) * 100) : 0;
            this.pageIndicator.textContent = `Page ${currentPageNum} of ${totalPagePairs} • ${progressPercent}%`;
        }
    }

    async goToNextPage() {
        if (this.isFlipping || !this.currentBook || this.isLoading) {
            console.log('Cannot go to next page:', { isFlipping: this.isFlipping, hasBook: !!this.currentBook, isLoading: this.isLoading });
            return;
        }
        
        const totalPages = this.pages.length;
        if (this.currentPageIndex >= totalPages - 2) {
            console.log('Already at last page');
            return;
        }
        
        // Handle EPUB navigation
        if (this.useEPUB && this.epubRenderer) {
            this.isFlipping = true;
            this.currentPageIndex += 2;
            
            // Re-render EPUB pages
            await this.epubRenderer.renderCurrentPages(this.currentPageIndex);
            this.updateDisplay();
            this.saveProgress();
            
            setTimeout(() => {
                this.isFlipping = false;
            }, 300);
            return;
        }
        
        // Handle text/PDF/image navigation
        this.isFlipping = true;
        
        // Flip current pages first (proper book flip animation from center)
        const leftPage = document.getElementById(`page-${this.currentPageIndex}`);
        const rightPage = document.getElementById(`page-${this.currentPageIndex + 1}`);
        
        if (leftPage) {
            leftPage.classList.add('flipped');
            leftPage.style.zIndex = '5';
        }
        if (rightPage) {
            rightPage.classList.add('flipped');
            rightPage.style.zIndex = '5';
        }
        
        // Move to next page pair
        this.currentPageIndex += 2;
        
        // Load more pages if needed
        const nextChunk = Math.floor(this.currentPageIndex / this.pagesPerChunk) * this.pagesPerChunk;
        if (nextChunk + this.pagesPerChunk > this.loadedPages.filter(p => p !== undefined).length) {
            await this.loadPageChunk(nextChunk + this.pagesPerChunk);
        }
        
        // Wait for flip animation to complete, then update display
        setTimeout(() => {
            this.renderPages();
            this.updateDisplay();
            this.saveProgress();
            
            // Check if we need to load more pages
            this.checkAndLoadMore().then(() => {
                this.updateDisplay();
            });
            
            setTimeout(() => {
                this.isFlipping = false;
            }, 200);
        }, 600); // Wait for flip animation
    }

    async goToPreviousPage() {
        if (this.isFlipping || !this.currentBook || this.isLoading) {
            console.log('Cannot go to previous page:', { isFlipping: this.isFlipping, hasBook: !!this.currentBook, isLoading: this.isLoading });
            return;
        }
        
        if (this.currentPageIndex <= 0) {
            console.log('Already at first page');
            return;
        }
        
        // Handle EPUB navigation
        if (this.useEPUB && this.epubRenderer) {
            this.isFlipping = true;
            this.currentPageIndex = Math.max(0, this.currentPageIndex - 2);
            
            // Re-render EPUB pages
            await this.epubRenderer.renderCurrentPages(this.currentPageIndex);
            this.updateDisplay();
            this.saveProgress();
            
            setTimeout(() => {
                this.isFlipping = false;
            }, 300);
            return;
        }
        
        // Handle text/PDF/image navigation
        this.isFlipping = true;
        this.currentPageIndex = Math.max(0, this.currentPageIndex - 2);
        
        // Load previous pages if needed
        const prevChunk = Math.floor(this.currentPageIndex / this.pagesPerChunk) * this.pagesPerChunk;
        if (prevChunk >= 0 && !this.loadedPages[prevChunk]) {
            await this.loadPageChunk(prevChunk);
        }
        
        this.renderPages();
        this.updateDisplay();
        this.saveProgress();
        
        setTimeout(() => {
            this.isFlipping = false;
        }, 600);
        
        if (this.currentPageIndex > 0) {
            this.isFlipping = true;
            
            // Unflip previous pages (reverse animation)
            const prevLeftPage = document.getElementById(`page-${this.currentPageIndex - 2}`);
            const prevRightPage = document.getElementById(`page-${this.currentPageIndex - 1}`);
            
            if (prevLeftPage) prevLeftPage.classList.remove('flipped');
            if (prevRightPage) prevRightPage.classList.remove('flipped');
            
            // Move to previous page pair
            this.currentPageIndex = Math.max(0, this.currentPageIndex - 2);
            
            // Wait for unflip animation
            setTimeout(() => {
                this.updateDisplay();
                this.saveProgress();
                
                setTimeout(() => {
                    this.isFlipping = false;
                }, 200);
            }, 600);
        }
    }

    handleKeyboard(e) {
        if (!this.overlay || !this.overlay.classList.contains('active')) return;

        if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey)) {
            e.preventDefault();
            this.goToNextPage();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey)) {
            e.preventDefault();
            this.goToPreviousPage();
        } else if (e.key === 'Escape') {
            e.preventDefault();
            this.close();
        } else if (e.key === 'Home') {
            e.preventDefault();
            this.currentPageIndex = 0;
            this.updateDisplay();
            this.saveProgress();
        } else if (e.key === 'End') {
            e.preventDefault();
            this.currentPageIndex = Math.max(0, this.pages.length - 2);
            this.updateDisplay();
            this.saveProgress();
        }
    }
    
    // Allow clicking on pages to turn them
    setupPageClickHandlers() {
        if (!this.flipbook) return;
        
        // Click right side of book to go next, left side to go previous
        this.flipbook.addEventListener('click', (e) => {
            if (this.isFlipping || this.isLoading) return;
            
            const rect = this.flipbook.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const width = rect.width;
            
            // Right 40% of book = next page
            if (clickX > width * 0.6) {
                this.goToNextPage();
            }
            // Left 40% of book = previous page
            else if (clickX < width * 0.4) {
                this.goToPreviousPage();
            }
        });
    }

    close() {
        if (this.overlay) {
            this.overlay.classList.remove('active');
        }
        document.body.classList.remove('book-reader-open');
        document.body.style.overflow = '';
        this.currentBook = null;
        this.currentPageIndex = 0;
        this.pages = [];
        this.loadedPages = [];
        this.fullBookText = null;
    }

    async renderPDFPages() {
        if (!this.pdfRenderer || !this.flipbook) return;
        
        // Render current page pair
        const leftPageNum = this.currentPageIndex + 1;
        const rightPageNum = this.currentPageIndex + 2;
        
        // Render left page
        if (leftPageNum <= this.pages.length) {
            const leftImageUrl = await this.pdfRenderer.renderPage(leftPageNum, 'left');
            const leftPage = this.pdfRenderer.createPageElement(leftImageUrl, leftPageNum, 'left');
            this.flipbook.appendChild(leftPage);
        }
        
        // Render right page
        if (rightPageNum <= this.pages.length) {
            const rightImageUrl = await this.pdfRenderer.renderPage(rightPageNum, 'right');
            const rightPage = this.pdfRenderer.createPageElement(rightImageUrl, rightPageNum, 'right');
            this.flipbook.appendChild(rightPage);
        }
    }

    async renderEPUBPages() {
        if (!this.epubRenderer || !this.flipbook) return;
        await this.epubRenderer.renderCurrentPages(this.currentPageIndex);
    }
    
    renderAsText(text, book) {
        console.log('Rendering book as text...');
        this.usePDF = false;
        this.useEPUB = false;
        this.useImages = false;
        
        // Use BookService to parse text into pages
        this.pages = this.bookService.parseBookText(text);
        this.toc = this.bookService.toc || [];
        
        console.log(`Parsed ${this.pages.length} pages from text`);
        console.log(`Found ${this.toc.length} TOC entries`);
        
        // Add table of contents as first page if available
        if (this.toc.length > 0) {
            const tocPage = this.createTOCPage();
            this.pages.unshift(tocPage);
        }
        
        // Load saved progress
        const savedProgress = this.loadProgress(book);
        this.currentPageIndex = savedProgress || 0;
        
        // Initialize loaded pages array
        this.loadedPages = [];
        
        // Load current chunk first
        const startChunk = Math.floor(this.currentPageIndex / this.pagesPerChunk) * this.pagesPerChunk;
        this.loadPageChunk(startChunk);
        
        // Load previous chunk if not at start
        if (this.currentPageIndex > 0) {
            const prevChunk = Math.max(0, startChunk - this.pagesPerChunk);
            this.loadPageChunk(prevChunk);
        }
        
        // Pre-load multiple chunks ahead
        for (let i = 1; i <= 5; i++) {
            const chunkIndex = startChunk + (i * this.pagesPerChunk);
            if (chunkIndex < this.pages.length) {
                this.loadPageChunk(chunkIndex);
            }
        }
        
        // Render pages using the standard system
        this.renderPages();
        this.updateDisplay();
        this.saveProgress();
        this.isLoading = false;
    }
    
    createTOCPage() {
        // Return a special marker object that will be handled in createPage
        return {
            type: 'toc',
            content: this.toc
        };
    }
    
    createTextPage(content, pageNum, side) {
        const page = document.createElement('div');
        page.className = `flipbook-page ${side}-page`;
        page.id = `page-${pageNum}`;
        
        // Format text with basic paragraph detection
        const formatted = this.formatText(content);
        
        page.innerHTML = `
            <div class="flipbook-page-content">
                ${formatted}
                <div class="flipbook-page-number">${pageNum}</div>
            </div>
        `;
        
        return page;
    }
    
    formatText(text) {
        if (!text) return '';
        
        // First, convert underscores to italics (common in plain text formatting)
        // Pattern: _text_ becomes <em>text</em>
        // Match underscores that are not at start/end of line and have content between them
        let processedText = text.replace(/_([^_\n]+?)_/g, '<em>$1</em>');
        
        // Split into paragraphs
        const paragraphs = processedText.split(/\n\n+/).filter(p => p.trim().length > 0);
        
        let html = '';
        let lastWasChapter = false;
        
        for (const para of paragraphs) {
            const trimmed = para.trim();
            if (!trimmed) continue;
            
            // Detect chapter headings - but NOT table of contents entries
            // TOC entries are usually short, all caps, and don't have dialogue or proper sentences
            const isTOCEntry = trimmed.length < 80 && 
                              trimmed === trimmed.toUpperCase() && 
                              /^CHAPTER\s+(ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN|ELEVEN|TWELVE|\d+|[IVX]+)/i.test(trimmed) &&
                              !trimmed.includes('"') &&
                              !trimmed.match(/^[A-Z][a-z]+ [a-z]+ [a-z]+/);
            
            // Actual chapter headings are longer, have proper formatting, or appear before actual content
            const isChapter = !isTOCEntry && (
                /^(CHAPTER|Chapter|PART|Part|BOOK|Book)\s+[IVX\d]+/i.test(trimmed) || 
                /^[IVX]+\.\s+[A-Z]/.test(trimmed) ||
                (trimmed.length > 50 && trimmed.length < 150 && /^CHAPTER\s+[IVX\d]+\s+[A-Z]/.test(trimmed))
            );
            
            if (isChapter) {
                // Force chapter to start on new page - add page break marker
                // This will be handled by CSS page-break-before, but we also add visual separator
                if (html && !lastWasChapter) {
                    // Add a clear visual break before chapter
                    html += '<div class="chapter-page-break"></div>';
                }
                // Format chapter title properly
                const chapterText = trimmed.replace(/^(CHAPTER|Chapter|PART|Part|BOOK|Book)\s+/i, '').trim();
                const chapterNum = trimmed.match(/(\d+|[IVX]+)/i)?.[0] || '';
                const chapterType = trimmed.match(/^(CHAPTER|Chapter|PART|Part|BOOK|Book)/i)?.[0] || 'CHAPTER';
                
                html += `<h2 class="chapter-heading chapter-start"><span class="chapter-label">${chapterType.toUpperCase()}</span> <span class="chapter-number">${chapterNum}</span><br><span class="chapter-title">${this.escapeHtml(chapterText)}</span></h2>`;
                lastWasChapter = true;
            } else {
                // Escape HTML but preserve existing <em> tags from underscore conversion
                let escaped = this.escapeHtml(trimmed);
                // Re-apply italics if they were escaped (from our underscore conversion)
                escaped = escaped.replace(/&lt;em&gt;(.*?)&lt;\/em&gt;/g, '<em>$1</em>');
                html += `<p>${escaped}</p>`;
                lastWasChapter = false;
            }
        }
        
        // Final cleanup: convert any remaining underscores to italics (but not in HTML tags)
        html = html.replace(/_([^_<>\n]+?)_/g, '<em>$1</em>');
        
        return html || `<p>${this.escapeHtml(text)}</p>`;
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}


