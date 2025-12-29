import { EmbeddedReader } from './embeddedReader.js';

export class InternetArchiveReader extends EmbeddedReader {
    constructor(container, progressTracker) {
        super(container);
        this.progressTracker = progressTracker;
    }

    async loadBook(book) {
        if (!book || !book.sourceId) {
            this.showError('Invalid book data: missing sourceId');
            return;
        }
        
        this.initUI(book);
        
        const content = this.container.querySelector('#readerContent');
        if (!content) return;

        try {
            const iaId = book.sourceId;
            // Internet Archive BookReader embed URL
            const embedUrl = `https://archive.org/stream/${iaId}?ui=embed`;

            const savedProgress = this.progressTracker.getProgress(book.id);
            let finalUrl = embedUrl;
            
            if (savedProgress && savedProgress.page) {
                finalUrl = `${embedUrl}#page/n${savedProgress.page}/mode/2up`;
            }

            const iframe = document.createElement('iframe');
            iframe.src = finalUrl;
            iframe.className = 'ia-reader-iframe';
            iframe.setAttribute('frameborder', '0');
            iframe.setAttribute('allowfullscreen', 'true');
            iframe.setAttribute('scrolling', 'yes');
            iframe.style.width = '100%';
            iframe.style.height = '100%';
            iframe.style.minHeight = 'calc(100vh - 200px)';
            iframe.style.border = 'none';
            iframe.style.display = 'block';
            iframe.style.visibility = 'visible';

            iframe.addEventListener('load', () => {
                this.updateProgress('Book loaded');
                this.setupProgressTracking(iframe, book);
            });

            iframe.addEventListener('error', () => {
                this.showError('Failed to load book from Internet Archive.');
            });

            content.innerHTML = '';
            content.appendChild(iframe);
            this.readerInstance = iframe;

        } catch (error) {
            this.showError('Failed to load book. Please try again later.');
        }
    }

    setupProgressTracking(iframe, book) {
        let lastPage = null;
        
        setInterval(() => {
            if (iframe.contentWindow) {
                try {
                    const iframeUrl = iframe.contentWindow.location.href;
                    const pageMatch = iframeUrl.match(/page\/n(\d+)/);
                    if (pageMatch) {
                        const page = parseInt(pageMatch[1]);
                        if (page !== lastPage) {
                            lastPage = page;
                            this.progressTracker.saveProgress(book.id, {
                                page: page,
                                source: 'internet_archive',
                                bookId: book.id
                            });
                            this.updateProgress(`Page ${page}`);
                        }
                    }
                } catch (e) {
                    // CORS - expected
                }
            }
        }, 2000);

        window.addEventListener('beforeunload', () => {
            if (lastPage) {
                this.progressTracker.saveProgress(book.id, {
                    page: lastPage,
                    source: 'internet_archive',
                    bookId: book.id
                });
            }
        });
    }
}
