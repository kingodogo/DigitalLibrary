import { ApiService } from './apiService.js';

// Default books - always available (embedded directly to avoid import issues)
const DEFAULT_BOOKS = [
    {
        id: 'little-women',
        title: 'Little Women',
        author: 'Louisa May Alcott',
        category: 'comfort',
        description: 'A heartwarming story of four sisters growing up during the Civil War',
        gutenbergId: '514',
        openLibraryId: 'OL82563W',
        source: 'openlibrary'
    },
    {
        id: 'anne-of-green-gables',
        title: 'Anne of Green Gables',
        author: 'L.M. Montgomery',
        category: 'comfort',
        description: 'The delightful story of an imaginative orphan girl',
        gutenbergId: '45',
        openLibraryId: 'OL82564W',
        source: 'openlibrary'
    },
    {
        id: 'the-secret-garden',
        title: 'The Secret Garden',
        author: 'Frances Hodgson Burnett',
        category: 'comfort',
        description: 'A magical story of healing and growth through nature',
        gutenbergId: '113',
        openLibraryId: 'OL82565W',
        source: 'openlibrary'
    },
    {
        id: 'pride-and-prejudice',
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        category: 'classic',
        description: 'A timeless romance and social commentary',
        gutenbergId: '1342',
        source: 'gutenberg'
    },
    {
        id: 'emma',
        title: 'Emma',
        author: 'Jane Austen',
        category: 'classic',
        description: 'A charming comedy of manners and matchmaking',
        gutenbergId: '158',
        source: 'gutenberg'
    },
    {
        id: 'jane-eyre',
        title: 'Jane Eyre',
        author: 'Charlotte Brontë',
        category: 'classic',
        description: 'A powerful story of an independent woman\'s journey',
        gutenbergId: '1260',
        source: 'gutenberg'
    },
    {
        id: 'wuthering-heights',
        title: 'Wuthering Heights',
        author: 'Emily Brontë',
        category: 'classic',
        description: 'A passionate and haunting love story',
        gutenbergId: '768',
        source: 'gutenberg'
    },
    {
        id: 'alice-in-wonderland',
        title: 'Alice\'s Adventures in Wonderland',
        author: 'Lewis Carroll',
        category: 'fiction',
        description: 'A whimsical journey through a fantastical world',
        gutenbergId: '11',
        source: 'gutenberg'
    },
    {
        id: 'the-wind-in-the-willows',
        title: 'The Wind in the Willows',
        author: 'Kenneth Grahame',
        category: 'comfort',
        description: 'A gentle tale of friendship and adventure',
        gutenbergId: '289',
        source: 'gutenberg'
    },
    {
        id: 'a-little-princess',
        title: 'A Little Princess',
        author: 'Frances Hodgson Burnett',
        category: 'comfort',
        description: 'A story of kindness, resilience, and hope',
        gutenbergId: '146',
        source: 'gutenberg'
    },
    {
        id: 'the-velveteen-rabbit',
        title: 'The Velveteen Rabbit',
        author: 'Margery Williams',
        category: 'comfort',
        description: 'A touching story about love and becoming real',
        gutenbergId: '11757',
        source: 'gutenberg'
    },
    {
        id: 'peter-pan',
        title: 'Peter Pan',
        author: 'J.M. Barrie',
        category: 'fiction',
        description: 'The magical story of the boy who never grew up',
        gutenbergId: '16',
        source: 'gutenberg'
    },
    {
        id: 'the-wizard-of-oz',
        title: 'The Wonderful Wizard of Oz',
        author: 'L. Frank Baum',
        category: 'fiction',
        description: 'A magical journey to the land of Oz',
        gutenbergId: '55',
        source: 'gutenberg'
    },
    {
        id: 'poems-by-emily-dickinson',
        title: 'Poems by Emily Dickinson',
        author: 'Emily Dickinson',
        category: 'poetry',
        description: 'Beautiful, contemplative poetry',
        gutenbergId: '12242',
        source: 'gutenberg'
    },
    {
        id: 'leaves-of-grass',
        title: 'Leaves of Grass',
        author: 'Walt Whitman',
        category: 'poetry',
        description: 'Celebratory poetry about life and nature',
        gutenbergId: '1322',
        source: 'gutenberg'
    },
    {
        id: 'sonnets-by-shakespeare',
        title: 'Shakespeare\'s Sonnets',
        author: 'William Shakespeare',
        category: 'poetry',
        description: 'Timeless love sonnets',
        gutenbergId: '1041',
        source: 'gutenberg'
    },
    {
        id: 'the-railway-children',
        title: 'The Railway Children',
        author: 'E. Nesbit',
        category: 'comfort',
        description: 'A heartwarming story of family and adventure',
        gutenbergId: '1874',
        source: 'gutenberg'
    },
    {
        id: 'pollyanna',
        title: 'Pollyanna',
        author: 'Eleanor H. Porter',
        category: 'comfort',
        description: 'A story of optimism and finding joy',
        gutenbergId: '1450',
        source: 'gutenberg'
    },
    {
        id: 'heidi',
        title: 'Heidi',
        author: 'Johanna Spyri',
        category: 'comfort',
        description: 'A charming story of a young girl in the Swiss Alps',
        gutenbergId: '1448',
        source: 'gutenberg'
    }
];

export class BookLibrary {
    constructor() {
        // Always use default books - they're embedded directly, no import needed
        this.books = [...DEFAULT_BOOKS];
        
        // Try to import additional books from booksData.js (optional)
        try {
            import('./booksData.js').then(module => {
                if (module && module.realBooksLibrary && Array.isArray(module.realBooksLibrary)) {
                    // Merge, avoiding duplicates by id
                    const existingIds = new Set(this.books.map(b => b.id));
                    let added = 0;
                    module.realBooksLibrary.forEach(book => {
                        if (!existingIds.has(book.id)) {
                            this.books.push(book);
                            added++;
                        }
                    });
                    if (added > 0) {
                        console.log(`✅ Added ${added} additional books from booksData.js. Total: ${this.books.length}`);
                        // Re-render if already initialized
                        if (this.currentCategory !== undefined) {
                            this.renderLibrary();
                        }
                    }
                }
            }).catch(() => {
                // Ignore - we have DEFAULT_BOOKS
            });
        } catch (error) {
            // Ignore - we have DEFAULT_BOOKS
        }
        
        console.log('✅ BookLibrary constructor - Books loaded:', this.books.length);
        console.log('First book:', this.books[0]);
        
        // Ensure we always have books
        if (!this.books || this.books.length === 0) {
            console.error('❌ CRITICAL: No books available! Using minimal fallback...');
            this.books = [
                {
                    id: 'fallback-1',
                    title: 'Little Women',
                    author: 'Louisa May Alcott',
                    category: 'comfort',
                    description: 'A heartwarming story of four sisters'
                }
            ];
        }
        
        this.currentCategory = 'all';
        this.searchQuery = '';
        this.apiService = new ApiService();
        this.searchResults = [];
        this.isSearching = false;
    }

    init() {
        console.log('=== BOOK LIBRARY INIT ===');
        console.log('Books count:', this.books?.length || 0);
        console.log('Books array:', this.books);
        console.log('First book:', this.books[0]);
        
        // Ensure we have books
        if (!this.books || this.books.length === 0) {
            console.error('❌ NO BOOKS AVAILABLE! Creating fallback...');
            this.books = [
                {
                    id: 'test-1',
                    title: 'Little Women',
                    author: 'Louisa May Alcott',
                    category: 'comfort',
                    description: 'A heartwarming story of four sisters'
                },
                {
                    id: 'test-2',
                    title: 'Pride and Prejudice',
                    author: 'Jane Austen',
                    category: 'classic',
                    description: 'A timeless romance'
                },
                {
                    id: 'test-3',
                    title: 'The Secret Garden',
                    author: 'Frances Hodgson Burnett',
                    category: 'comfort',
                    description: 'A magical story of healing and growth'
                }
            ];
            console.log('✅ Fallback books created:', this.books.length);
        }
        
        // Force render immediately and multiple times
        const renderNow = () => {
            console.log('🔄 Attempting to render library...');
            this.renderLibrary();
        };
        
        // Render immediately - use requestAnimationFrame for DOM readiness
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            requestAnimationFrame(() => {
                renderNow();
            });
        } else {
            document.addEventListener('DOMContentLoaded', () => {
                requestAnimationFrame(() => {
                    renderNow();
                });
            });
        }
        
        // Multiple fallback renders
        setTimeout(renderNow, 50);
        setTimeout(renderNow, 100);
        setTimeout(renderNow, 200);
        setTimeout(renderNow, 300);
        setTimeout(renderNow, 500);
        setTimeout(renderNow, 1000);
        setTimeout(renderNow, 2000);
        
        this.setupFilters();
        this.setupSearch();
    }

    setupFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentCategory = btn.getAttribute('data-category');
                this.renderLibrary();
            });
        });
    }

    setupSearch() {
        const searchInput = document.getElementById('bookSearch');
        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', async (e) => {
                const query = e.target.value.trim();
                this.searchQuery = query.toLowerCase();
                
                clearTimeout(searchTimeout);
                
                if (query.length >= 2) {
                    searchTimeout = setTimeout(async () => {
                        await this.performSearch(query);
                    }, 500); // Debounce search
                } else {
                    this.searchResults = [];
                    this.renderLibrary();
                }
            });
        }
    }

    async performSearch(query) {
        if (this.isSearching) return;
        
        this.isSearching = true;
        const container = document.getElementById('libraryContainer');
        
        // Show loading
        container.innerHTML = '<div class="search-loading">Searching books...</div>';
        
        try {
            const results = await this.apiService.searchBooks(query, 30);
            this.searchResults = results.books || [];
            this.renderLibrary();
        } catch (error) {
            console.error('Search error:', error);
            container.innerHTML = '<div class="search-error">Search failed. Please try again.</div>';
        } finally {
            this.isSearching = false;
        }
    }

    renderLibrary() {
        console.log('=== RENDER LIBRARY CALLED ===');
        const container = document.getElementById('libraryContainer');
        
        if (!container) {
            console.error('❌ Library container not found! Looking for #libraryContainer');
            console.log('Available elements:', document.querySelectorAll('[id*="library"], [id*="Library"]'));
            // Try again after a short delay
            setTimeout(() => this.renderLibrary(), 200);
            return;
        }

        console.log('✅ Container found:', container);
        console.log('Container innerHTML before clear:', container.innerHTML.substring(0, 100));

        // Clear container
        container.innerHTML = '';

        // If searching, show search results
        if (this.searchQuery && this.searchQuery.length >= 2 && this.searchResults.length > 0) {
            console.log('Showing search results:', this.searchResults.length);
            this.searchResults.forEach(book => {
                const bookCard = this.createBookCardFromSearch(book);
                if (bookCard) container.appendChild(bookCard);
            });
            return;
        }

        // Otherwise show library books
        let filteredBooks = this.books || [];
        
        console.log('📚 Rendering library - Total books:', filteredBooks.length);
        console.log('Current category:', this.currentCategory);
        console.log('Search query:', this.searchQuery);
        console.log('Books array type:', Array.isArray(filteredBooks));
        console.log('First 3 books:', filteredBooks.slice(0, 3));

        // Filter by category
        if (this.currentCategory !== 'all') {
            filteredBooks = filteredBooks.filter(book => book.category === this.currentCategory);
        }

        // Filter by search (local) - only if search query is less than 2 chars
        if (this.searchQuery && this.searchQuery.length > 0 && this.searchQuery.length < 2) {
            const query = this.searchQuery.toLowerCase();
            filteredBooks = filteredBooks.filter(book =>
                book.title.toLowerCase().includes(query) ||
                book.author.toLowerCase().includes(query) ||
                (book.description && book.description.toLowerCase().includes(query))
            );
        }

        console.log('Filtered books:', filteredBooks.length);

        if (filteredBooks.length === 0) {
            container.innerHTML = '<p class="no-books-message">No books found. Try a different search or category.</p>';
            return;
        }

        // Render books
        let renderedCount = 0;
        const fragment = document.createDocumentFragment(); // Use fragment for better performance
        
        filteredBooks.forEach((book, index) => {
            try {
                console.log(`[${index + 1}/${filteredBooks.length}] Rendering:`, book.title);
                const bookCard = this.createBookCard(book);
                if (bookCard) {
                    fragment.appendChild(bookCard);
                    renderedCount++;
                    console.log(`  ✓ Card created`);
                } else {
                    console.error(`  ✗ Failed to create card for: ${book.title}`);
                }
            } catch (error) {
                console.error(`  ✗ Error rendering "${book.title}":`, error);
            }
        });
        
        // Append all at once
        container.appendChild(fragment);
        
        console.log(`=== FINAL: Rendered ${renderedCount}/${filteredBooks.length} books ===`);
        console.log('Container now has', container.children.length, 'children');
        console.log('Container HTML length:', container.innerHTML.length);
        
        // Verify books are actually in DOM
        const bookCards = container.querySelectorAll('.book-card');
        console.log('Found', bookCards.length, 'book cards in DOM');
        
        if (renderedCount === 0 && filteredBooks.length > 0) {
            console.error('❌ CRITICAL ERROR: No books rendered despite having', filteredBooks.length, 'books!');
            // Show a visible error
            container.innerHTML = `
                <div style="color: red; padding: 2rem; text-align: center; border: 2px solid red; border-radius: 8px; background: #ffe0e0;">
                    <p style="font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem;">⚠️ Error Rendering Books</p>
                    <p>Expected: ${filteredBooks.length} books</p>
                    <p>Rendered: ${renderedCount} books</p>
                    <p style="margin-top: 1rem;">Check browser console (F12) for details</p>
                </div>
            `;
        } else if (renderedCount > 0) {
            console.log('✅ SUCCESS! Books should be visible now.');
        }
    }

    createBookCardFromSearch(book) {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.setAttribute('data-book-id', book.id);

        const coverUrl = this.apiService.getCoverUrl(book.coverId);

        card.innerHTML = `
            <div class="book-card-cover" ${coverUrl ? `style="background-image: url('${coverUrl}'); background-size: cover; background-position: center;"` : ''}>
                <div class="book-card-badge">Free</div>
                <div class="book-card-overlay"></div>
                <div class="book-card-content">
                    <div class="book-card-title">${this.escapeHtml(book.title)}</div>
                    <div class="book-card-author">by ${this.escapeHtml(book.author)}</div>
                    <div class="book-card-description">${this.escapeHtml(book.description || 'Available to read')}</div>
                </div>
            </div>
        `;

        card.addEventListener('click', () => {
            // Preserve the original book object - don't strip IDs for IA books
            let cleanId = book.id;
            let openLibraryKey = book.openLibraryKey;
            
            // Only clean Open Library IDs, NOT Internet Archive direct IDs
            if (book.id && book.id.startsWith('ia_')) {
                // Keep IA ID as-is
                cleanId = book.id;
            } else if (book.id && book.id.startsWith('gutenberg_')) {
                // Keep Gutenberg ID as-is
                cleanId = book.id;
            } else if (book.openLibraryKey) {
                // Extract ID from "/works/OL123W" format for Open Library
                cleanId = book.openLibraryKey.replace('/works/', '').replace('OL', '').replace('W', '');
            } else if (book.id && book.id.includes('/works/')) {
                cleanId = book.id.replace('/works/', '').replace('OL', '').replace('W', '');
            } else if (book.id && book.id.startsWith('OL')) {
                cleanId = book.id.replace('OL', '').replace('W', '');
            }
            
            // Pass the complete book object with all fields
            const event = new CustomEvent('bookSelected', { 
                detail: { 
                    book: {
                        id: cleanId,
                        title: book.title,
                        author: book.author,
                        openLibraryId: book.id && !book.id.startsWith('ia_') && !book.id.startsWith('gutenberg_') ? cleanId : null,
                        openLibraryKey: openLibraryKey || (book.id && !book.id.startsWith('ia_') ? `/works/OL${cleanId}W` : null),
                        iaId: book.iaId, // CRITICAL: Preserve IA ID
                        source: book.source, // Preserve source
                        gutenbergId: book.gutenbergId, // Preserve Gutenberg ID if exists
                        // Pass original book object for debugging
                        _original: book
                    }
                } 
            });
            document.dispatchEvent(event);
        });

        return card;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    createBookCard(book) {
        console.log('Creating book card for:', book?.title);
        
        if (!book || !book.title) {
            console.error('❌ Invalid book data:', book);
            return null;
        }
        
        try {
            const card = document.createElement('div');
            card.className = 'book-card';
            card.setAttribute('data-book-id', book.id || 'unknown');

            // Escape HTML to prevent XSS
            const title = this.escapeHtml(book.title || 'Unknown Title');
            const author = this.escapeHtml(book.author || 'Unknown Author');
            const description = this.escapeHtml(book.description || 'No description available');
            const category = this.getCategoryLabel(book.category || 'all');

            card.innerHTML = `
                <div class="book-card-cover">
                    <div class="book-card-badge">Free</div>
                    <div class="book-card-title">${title}</div>
                    <div class="book-card-author">by ${author}</div>
                    <div class="book-card-description">${description}</div>
                    <div class="book-card-category">${category}</div>
                </div>
            `;

            card.addEventListener('click', () => {
                const event = new CustomEvent('bookSelected', { detail: { book } });
                document.dispatchEvent(event);
            });

            console.log('✅ Book card created for:', title);
            return card;
        } catch (error) {
            console.error('❌ Error creating book card:', error, book);
            return null;
        }
    }

    getCategoryLabel(category) {
        const labels = {
            'comfort': 'Comforting Read',
            'classic': 'Classic',
            'poetry': 'Poetry',
            'fiction': 'Fiction'
        };
        return labels[category] || 'Book';
    }
}

