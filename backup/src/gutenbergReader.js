import { EmbeddedReader } from './embeddedReader.js';

export class GutenbergReader extends EmbeddedReader {
    constructor(container, progressTracker) {
        super(container);
        this.progressTracker = progressTracker;
        this.currentChapter = 0;
    }

    async loadBook(book) {
        this.initUI(book);
        
        const content = this.container.querySelector('#readerContent');
        if (!content) return;

        try {
            const gutenbergId = book.sourceId;
            const htmlUrl = `https://www.gutenberg.org/files/${gutenbergId}/${gutenbergId}-h/${gutenbergId}-h.htm`;

            const savedProgress = this.progressTracker.getProgress(book.id);
            let finalUrl = htmlUrl;
            
            if (savedProgress && savedProgress.chapter) {
                finalUrl = `${htmlUrl}#chapter${savedProgress.chapter}`;
                this.currentChapter = savedProgress.chapter;
            }

            const iframe = document.createElement('iframe');
            iframe.src = finalUrl;
            iframe.className = 'gutenberg-reader-iframe';
            iframe.setAttribute('frameborder', '0');
            iframe.setAttribute('allowfullscreen', 'true');
            iframe.setAttribute('scrolling', 'yes');
            iframe.style.width = '100%';
            iframe.style.height = '100%';
            iframe.style.minHeight = '600px';
            iframe.style.border = 'none';

            iframe.addEventListener('load', () => {
                this.updateProgress('Book loaded');
                this.setupProgressTracking(iframe, book);
            });

            iframe.addEventListener('error', () => {
                this.showError('Failed to load book from Project Gutenberg.');
            });

            content.innerHTML = '';
            content.appendChild(iframe);
            this.readerInstance = iframe;

        } catch (error) {
            this.showError('Failed to load book. Please try again later.');
        }
    }

    setupProgressTracking(iframe, book) {
        let lastChapter = this.currentChapter;
        
        setInterval(() => {
            try {
                if (iframe.contentWindow) {
                    const iframeUrl = iframe.contentWindow.location.href;
                    const chapterMatch = iframeUrl.match(/chapter(\d+)/i) || iframeUrl.match(/#ch(\d+)/i);
                    
                    if (chapterMatch) {
                        const chapter = parseInt(chapterMatch[1]);
                        if (chapter !== lastChapter) {
                            lastChapter = chapter;
                            this.currentChapter = chapter;
                            this.progressTracker.saveProgress(book.id, {
                                chapter: chapter,
                                source: 'gutenberg',
                                bookId: book.id
                            });
                            this.updateProgress(`Chapter ${chapter}`);
                        }
                    }
                }
            } catch (e) {
                // CORS - expected
            }
        }, 2000);

        window.addEventListener('beforeunload', () => {
            if (lastChapter) {
                this.progressTracker.saveProgress(book.id, {
                    chapter: lastChapter,
                    source: 'gutenberg',
                    bookId: book.id
                });
            }
        });
    }
}
