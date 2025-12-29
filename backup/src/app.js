import { ComfortFeatures } from './comfortFeatures.js';
import { ProgressTracker } from './progressTracker.js';
import { getCuratedBooks } from './curatedBooks.js';

let libraryState = {
    currentCategory: 'all',
    searchQuery: '',
    allBooks: [],
    router: null,
    initialized: false
};

export function initApp() {
    libraryState.router = window.router;
    const progressTracker = new ProgressTracker();
    
    const comfortFeatures = new ComfortFeatures();
    comfortFeatures.init();

    addContinueReadingSection(progressTracker, libraryState.router);
    
    // Load books
    libraryState.allBooks = getCuratedBooks();
    
    // Setup library
    setupLibrary();
    
    // Force render
    setTimeout(renderBooksNow, 50);
    setTimeout(renderBooksNow, 200);
    setTimeout(renderBooksNow, 500);
}

function addContinueReadingSection(progressTracker, router) {
    const recentlyRead = progressTracker.getRecentlyRead(3);
    if (recentlyRead.length === 0) return;

    const readingSection = document.querySelector('.reading-section');
    if (!readingSection) return;

    const continueSection = document.createElement('section');
    continueSection.className = 'continue-reading-section';
    continueSection.innerHTML = `
        <h2 class="section-title">Continue Reading</h2>
        <div class="continue-reading-container" id="continueReadingContainer"></div>
    `;
    readingSection.parentNode.insertBefore(continueSection, readingSection);

    const container = document.getElementById('continueReadingContainer');
    if (!container) return;

    const allBooks = getCuratedBooks();
    recentlyRead.forEach(({ bookId, page, chapter }) => {
        const book = allBooks.find(b => b.id === bookId);
        if (!book) return;

        const bookCard = document.createElement('div');
        bookCard.className = 'continue-reading-card';
        const progressText = page ? `Page ${page}` : chapter ? `Chapter ${chapter}` : 'Continue reading';
        bookCard.innerHTML = `
            <div class="continue-card-content">
                <h3>${book.title}</h3>
                <p>by ${book.author}</p>
                <p class="continue-progress">${progressText}</p>
                <button class="continue-btn">Continue Reading</button>
            </div>
        `;
        bookCard.querySelector('.continue-btn').addEventListener('click', () => {
            if (router) router.navigate(`/book/${book.id}`);
            else window.location.href = `/book/${book.id}`;
        });
        container.appendChild(bookCard);
    });
}

function setupLibrary() {
    if (libraryState.initialized) return;
    libraryState.initialized = true;
    
    const searchInput = document.getElementById('homeBookSearch');
    if (searchInput) {
        let timeout;
        searchInput.addEventListener('input', (e) => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                libraryState.searchQuery = e.target.value.trim();
                renderBooksNow();
            }, 300);
        });
    }
    
    const filterBtns = document.querySelectorAll('.home-filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            libraryState.currentCategory = btn.getAttribute('data-category');
            renderBooksNow();
        });
    });
}

function renderBooksNow() {
    const container = document.getElementById('homeLibraryContainer');
    if (!container) return;
    
    if (!libraryState.allBooks || libraryState.allBooks.length === 0) {
        libraryState.allBooks = getCuratedBooks();
    }
    
    if (!libraryState.allBooks || libraryState.allBooks.length === 0) {
        container.innerHTML = '<p class="no-books-message">No books available.</p>';
        return;
    }
    
    let filtered = [...libraryState.allBooks];
    
    if (libraryState.currentCategory !== 'all') {
        filtered = filtered.filter(b => b.category === libraryState.currentCategory);
    }
    
    if (libraryState.searchQuery) {
        const query = libraryState.searchQuery.toLowerCase();
        filtered = filtered.filter(b =>
            b.title.toLowerCase().includes(query) ||
            b.author.toLowerCase().includes(query) ||
            (b.description && b.description.toLowerCase().includes(query))
        );
    }
    
    if (filtered.length === 0) {
        container.innerHTML = '<p class="no-books-message">No books found. Try a different search or category.</p>';
        return;
    }
    
    container.innerHTML = '';
    
    const booksToShow = filtered.slice(0, 12);
    booksToShow.forEach(book => {
        if (!book || !book.id || !book.title) return;
        const card = createBookCard(book);
        if (card) container.appendChild(card);
    });
    
    if (filtered.length > 12) {
        const btn = document.createElement('button');
        btn.className = 'view-all-books-btn';
        btn.textContent = `View All ${filtered.length} Books →`;
        btn.onclick = () => {
            if (libraryState.router) libraryState.router.navigate('/library');
            else window.location.href = '/library';
        };
        container.appendChild(btn);
    }
}

function createBookCard(book) {
    if (!book || !book.id || !book.title) return null;
    
    const card = document.createElement('div');
    card.className = 'book-card';
    
    const coverStyle = book.coverUrl 
        ? `style="background-image: url('${book.coverUrl}'); background-size: cover; background-position: center;"`
        : '';
    
    const title = (book.title || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const author = (book.author || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const desc = (book.description || 'Available to read').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const category = getCategoryLabel(book.category);
    
    card.innerHTML = `
        <div class="book-card-cover" ${coverStyle}>
            <div class="book-card-badge">Free</div>
            <div class="book-card-overlay"></div>
            <div class="book-card-content">
                <div class="book-card-title">${title}</div>
                <div class="book-card-author">by ${author}</div>
                <div class="book-card-description">${desc}</div>
                <div class="book-card-category">${category}</div>
            </div>
        </div>
    `;
    
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const bookId = book.id;
        if (libraryState.router) {
            libraryState.router.navigate(`/book/${bookId}`);
        } else if (window.router) {
            window.router.navigate(`/book/${bookId}`);
        } else {
            window.location.href = `/book/${bookId}`;
        }
    });
    
    return card;
}

function getCategoryLabel(category) {
    const labels = {
        'comfort': 'Comforting Read',
        'classic': 'Classic',
        'poetry': 'Poetry',
        'fiction': 'Fiction'
    };
    return labels[category] || 'Book';
}
