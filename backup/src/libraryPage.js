// Library page component
import { getCuratedBooks, getBooksByCategory, getBookById } from './curatedBooks.js';
import { Router } from './router.js';

export class LibraryPage {
    constructor() {
        this.books = getCuratedBooks();
        this.currentCategory = 'all';
        this.searchQuery = '';
        this.router = null;
    }

    init(router) {
        this.router = router;
        this.render();
        this.setupFilters();
    }

    render() {
        const container = document.getElementById('app');
        if (!container) return;

        container.innerHTML = `
            <div class="library-page">
                <header class="library-header">
                    <button class="back-home-btn" id="backHomeBtn">← Home</button>
                    <h1 class="library-title">Your Personal Library</h1>
                    <p class="library-subtitle">Curated collection of free books</p>
                </header>

                <div class="library-search">
                    <input type="text" id="librarySearchInput" placeholder="Search books by title or author..." class="search-input">
                </div>

                <div class="library-filters">
                    <button class="filter-btn active" data-category="all">All Books</button>
                    <button class="filter-btn" data-category="comfort">Comforting Reads</button>
                    <button class="filter-btn" data-category="classic">Classics</button>
                    <button class="filter-btn" data-category="poetry">Poetry</button>
                    <button class="filter-btn" data-category="fiction">Fiction</button>
                </div>

                <div class="library-container" id="libraryContainer">
                    <!-- Books will be rendered here -->
                </div>
            </div>
        `;

        this.renderBooks();
        this.setupFilters();
        this.setupSearch();
        this.setupBackButton();
    }

    setupBackButton() {
        const backBtn = document.getElementById('backHomeBtn');
        if (backBtn && this.router) {
            backBtn.addEventListener('click', () => {
                this.router.navigate('/');
            });
        }
    }

    setupFilters() {
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.currentCategory = btn.getAttribute('data-category');
                this.renderBooks();
            });
        });
    }

    setupSearch() {
        const searchInput = document.getElementById('librarySearchInput');
        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                const query = e.target.value.trim().toLowerCase();
                this.searchQuery = query;
                
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.renderBooks();
                }, 300); // Debounce search
            });
        }
    }

    renderBooks() {
        const container = document.getElementById('libraryContainer');
        if (!container) return;

        let filteredBooks = getBooksByCategory(this.currentCategory);

        // Apply search filter
        if (this.searchQuery) {
            filteredBooks = filteredBooks.filter(book => 
                book.title.toLowerCase().includes(this.searchQuery) ||
                book.author.toLowerCase().includes(this.searchQuery) ||
                (book.description && book.description.toLowerCase().includes(this.searchQuery))
            );
        }

        if (filteredBooks.length === 0) {
            container.innerHTML = '<p class="no-books-message">No books found. Try a different search or category.</p>';
            return;
        }

        container.innerHTML = '';

        filteredBooks.forEach(book => {
            const bookCard = this.createBookCard(book);
            container.appendChild(bookCard);
        });
    }

    createBookCard(book) {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.setAttribute('data-book-id', book.id);

        const coverStyle = book.coverUrl 
            ? `background-image: url('${book.coverUrl}'); background-size: cover; background-position: center;`
            : '';

        card.innerHTML = `
            <div class="book-card-cover" ${coverStyle ? `style="${coverStyle}"` : ''}>
                <div class="book-card-badge">Free</div>
                <div class="book-card-overlay"></div>
                <div class="book-card-content">
                    <div class="book-card-title">${this.escapeHtml(book.title)}</div>
                    <div class="book-card-author">by ${this.escapeHtml(book.author)}</div>
                    <div class="book-card-description">${this.escapeHtml(book.description || 'Available to read')}</div>
                    <div class="book-card-category">${this.getCategoryLabel(book.category)}</div>
                </div>
            </div>
        `;

        card.addEventListener('click', () => {
            if (this.router) {
                this.router.navigate(`/book/${book.id}`);
            } else {
                window.location.href = `/book/${book.id}`;
            }
        });

        return card;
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

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

