// Simplified API Service - only for cover images
// No backend needed - all books are embedded via iframe

export class ApiService {
    constructor() {
        // No backend URL needed
    }

    // Get cover image URL from Open Library CDN
    getCoverUrl(coverId, size = 'L') {
        if (!coverId) return null;
        const sizeMap = { S: 'S', M: 'M', L: 'L' };
        const sizeCode = sizeMap[size] || 'L';
        return `https://covers.openlibrary.org/b/id/${coverId}-${sizeCode}.jpg`;
    }
}
