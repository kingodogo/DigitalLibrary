// Progress tracking for reading books
export class ProgressTracker {
    constructor() {
        this.storageKey = 'cozyReadingProgress';
    }

    // Save reading progress
    saveProgress(bookId, progress) {
        try {
            const allProgress = this.getAllProgress();
            allProgress[bookId] = {
                ...progress,
                timestamp: Date.now()
            };
            localStorage.setItem(this.storageKey, JSON.stringify(allProgress));
        } catch (e) {
            console.error('Failed to save progress:', e);
        }
    }

    // Get progress for a book
    getProgress(bookId) {
        try {
            const allProgress = this.getAllProgress();
            return allProgress[bookId] || null;
        } catch (e) {
            console.error('Failed to load progress:', e);
            return null;
        }
    }

    // Get all progress
    getAllProgress() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            return stored ? JSON.parse(stored) : {};
        } catch (e) {
            return {};
        }
    }

    // Get recently read books (sorted by timestamp)
    getRecentlyRead(limit = 5) {
        try {
            const allProgress = this.getAllProgress();
            const entries = Object.entries(allProgress)
                .map(([bookId, progress]) => ({ bookId, ...progress }))
                .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
                .slice(0, limit);
            
            return entries;
        } catch (e) {
            return [];
        }
    }

    // Clear progress for a book
    clearProgress(bookId) {
        try {
            const allProgress = this.getAllProgress();
            delete allProgress[bookId];
            localStorage.setItem(this.storageKey, JSON.stringify(allProgress));
        } catch (e) {
            console.error('Failed to clear progress:', e);
        }
    }
}

