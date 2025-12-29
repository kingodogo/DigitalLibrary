export class EmbeddedReader {
    constructor(container) {
        this.container = container;
        this.currentBook = null;
        this.currentTheme = this.loadTheme();
        this.progressTracker = null;
        this.readerInstance = null;
    }

    loadTheme() {
        try {
            const saved = localStorage.getItem('cozyReaderTheme');
            return saved || 'light';
        } catch (e) {
            return 'light';
        }
    }

    saveTheme(theme) {
        try {
            localStorage.setItem('cozyReaderTheme', theme);
        } catch (e) {
            // Silent fail
        }
    }

    setTheme(theme) {
        this.currentTheme = theme;
        this.saveTheme(theme);
        // Preserve existing classes and add theme
        const baseClasses = this.container.className.split(' ').filter(c => !c.startsWith('theme-'));
        this.container.className = [...baseClasses, `theme-${theme}`].join(' ');
    }

    initUI(book) {
        this.currentBook = book;
        
        if (!book || !book.title) {
            this.showError('Invalid book data');
            return;
        }
        
        // Ensure container is visible
        this.container.style.display = 'flex';
        this.container.style.flexDirection = 'column';
        this.container.style.width = '100%';
        this.container.style.height = '100vh';
        this.container.style.overflow = 'hidden';
        
        this.container.innerHTML = `
            <div class="reader-header">
                <div class="reader-header-content">
                    <button class="reader-close-btn" id="readerCloseBtn">← Back to Library</button>
                    <div class="reader-book-info">
                        <h2 class="reader-title">${this.escapeHtml(book.title || 'Unknown Title')}</h2>
                        <p class="reader-author">by ${this.escapeHtml(book.author || 'Unknown Author')}</p>
                    </div>
                </div>
                <div class="reader-controls">
                    <div class="theme-selector">
                        <button class="theme-btn ${this.currentTheme === 'light' ? 'active' : ''}" data-theme="light" title="Light Theme">☀️</button>
                        <button class="theme-btn ${this.currentTheme === 'sepia' ? 'active' : ''}" data-theme="sepia" title="Sepia Theme">📜</button>
                        <button class="theme-btn ${this.currentTheme === 'dark' ? 'active' : ''}" data-theme="dark" title="Dark Theme">🌙</button>
                    </div>
                </div>
            </div>
            <div class="reader-content" id="readerContent">
                <div class="reader-loading">
                    <div class="loading-spinner"></div>
                    <p>Loading book...</p>
                </div>
            </div>
            <div class="reader-footer">
                <div class="reader-progress" id="readerProgress">Ready to read</div>
            </div>
        `;

        this.setTheme(this.currentTheme);

        const themeButtons = this.container.querySelectorAll('.theme-btn');
        themeButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const theme = btn.getAttribute('data-theme');
                this.setTheme(theme);
                themeButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
            });
        });

        const closeBtn = this.container.querySelector('#readerCloseBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.close();
            });
        }
    }

    updateProgress(message) {
        const progressEl = this.container.querySelector('#readerProgress');
        if (progressEl) {
            progressEl.textContent = message;
        }
    }

    showError(message) {
        const content = this.container.querySelector('#readerContent');
        if (content) {
            content.innerHTML = `
                <div class="reader-error">
                    <div class="error-icon">📚</div>
                    <h3>Unable to Load Book</h3>
                    <p>${this.escapeHtml(message)}</p>
                    <button class="error-retry-btn" id="errorRetryBtn">Try Again</button>
                </div>
            `;

            const retryBtn = content.querySelector('#errorRetryBtn');
            if (retryBtn) {
                retryBtn.addEventListener('click', () => {
                    if (this.currentBook) {
                        this.loadBook(this.currentBook);
                    }
                });
            }
        }
    }

    async loadBook(book) {
        throw new Error('loadBook must be implemented by specific reader');
    }

    close() {
        // Restore body scroll
        document.body.style.overflow = '';
        document.body.style.margin = '';
        document.body.style.padding = '';
        
        if (window.router) {
            window.router.navigate('/library');
        } else {
            window.location.href = '/library';
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
