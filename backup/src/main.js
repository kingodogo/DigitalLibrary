import { Router } from './router.js';
import { initApp } from './app.js';
import { LibraryPage } from './libraryPage.js';
import { BookReaderPage } from './bookReaderPage.js';
import './styles.css';

// Initialize router and app
document.addEventListener('DOMContentLoaded', () => {
    const router = new Router();
    window.router = router; // Make router globally available

    // Store original home page HTML
    const app = document.getElementById('app');
    const originalHomeHTML = app ? app.innerHTML : '';

    // Home route
    router.route('/', () => {
        // Restore original home page content
        if (app && originalHomeHTML) {
            app.innerHTML = originalHomeHTML;
        }
        // Initialize immediately
        setTimeout(() => {
            initApp();
        }, 10);
    });

    // Library route
    router.route('/library', () => {
        const libraryPage = new LibraryPage();
        libraryPage.init(router);
    });

    // Book reader route
    router.route('/book/:id', (params) => {
        const bookReaderPage = new BookReaderPage();
        bookReaderPage.init(router, params.id);
    });

    // Initialize router (handles current route)
    router.handleRoute();
});
