import { getBookById } from './curatedBooks.js';
import { InternetArchiveReader } from './internetArchiveReader.js';
import { GutenbergReader } from './gutenbergReader.js';
import { ProgressTracker } from './progressTracker.js';

export class BookReaderPage {
    constructor() {
        this.reader = null;
        this.progressTracker = new ProgressTracker();
        this.router = null;
    }

    init(router, bookId) {
        this.router = router;
        
        const book = getBookById(bookId);
        if (!book) {
            this.showError('Book not found');
            return;
        }

        this.loadBook(book);
    }

    async loadBook(book) {
        const container = document.getElementById('app');
        if (!container) {
            setTimeout(() => this.loadBook(book), 100);
            return;
        }

        // Clear everything and make container full screen
        container.innerHTML = '';
        container.style.padding = '0';
        container.style.margin = '0';
        container.style.width = '100%';
        container.style.height = '100vh';
        container.style.overflow = 'hidden';
        
        // Prevent body scroll
        document.body.style.overflow = 'hidden';
        document.body.style.margin = '0';
        document.body.style.padding = '0';
        
        // Create reader container - make it full screen
        const readerContainer = document.createElement('div');
        readerContainer.className = 'book-reader-page embedded-reader-container theme-light';
        readerContainer.id = 'bookReaderPage';
        readerContainer.style.width = '100%';
        readerContainer.style.height = '100vh';
        readerContainer.style.position = 'fixed';
        readerContainer.style.top = '0';
        readerContainer.style.left = '0';
        readerContainer.style.zIndex = '9999';
        readerContainer.style.display = 'flex';
        readerContainer.style.flexDirection = 'column';
        container.appendChild(readerContainer);

        try {
            if (book.source === 'internet_archive') {
                this.reader = new InternetArchiveReader(readerContainer, this.progressTracker);
            } else if (book.source === 'gutenberg') {
                this.reader = new GutenbergReader(readerContainer, this.progressTracker);
            } else {
                throw new Error(`Unknown book source: ${book.source}`);
            }

            await this.reader.loadBook(book);

        } catch (error) {
            this.showError(`Failed to load book: ${error.message}`);
        }
    }

    showError(message) {
        const container = document.getElementById('app');
        if (container) {
            container.innerHTML = `
                <div class="reader-error-page">
                    <div class="error-icon">📚</div>
                    <h2>Unable to Load Book</h2>
                    <p>${this.escapeHtml(message)}</p>
                    <button class="error-back-btn" id="errorBackBtn">Back to Library</button>
                </div>
            `;

            const backBtn = document.getElementById('errorBackBtn');
            if (backBtn && this.router) {
                backBtn.addEventListener('click', () => {
                    this.router.navigate('/library');
                });
            }
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
