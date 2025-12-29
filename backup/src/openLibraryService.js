// Open Library API Service
export class OpenLibraryService {
    constructor() {
        this.baseUrl = 'https://openlibrary.org';
        this.cache = new Map();
    }

    async searchBooks(query, limit = 20) {
        const cacheKey = `search:${query}:${limit}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        try {
            const url = `${this.baseUrl}/search.json?q=${encodeURIComponent(query)}&limit=${limit}&fields=key,title,author_name,first_publish_year,cover_i,ia,ia_collection,language`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.cache.set(cacheKey, data);
            return data;
        } catch (error) {
            console.error('Error searching Open Library:', error);
            throw error;
        }
    }

    async getBookByKey(key) {
        const cacheKey = `book:${key}`;
        if (this.cache.has(cacheKey)) {
            return this.cache.get(cacheKey);
        }

        try {
            const url = `${this.baseUrl}${key}.json`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            this.cache.set(cacheKey, data);
            return data;
        } catch (error) {
            console.error('Error getting book from Open Library:', error);
            throw error;
        }
    }

    async getBookText(bookData) {
        // Try to get Internet Archive identifier
        const iaId = bookData.ia?.[0] || 
                    bookData.ia_id || 
                    (bookData.ia_collection && bookData.ia_collection[0]?.split('/').pop());
        
        if (!iaId) {
            return null;
        }

        // Try multiple Internet Archive URLs
        const urls = [
            `https://archive.org/download/${iaId}/${iaId}.txt`,
            `https://archive.org/stream/${iaId}/${iaId}_djvu.txt`,
            `https://archive.org/stream/${iaId}/${iaId}.txt`
        ];

        const corsProxy = 'https://api.allorigins.win/raw?url=';

        for (const url of urls) {
            try {
                const proxiedUrl = corsProxy + encodeURIComponent(url);
                const response = await fetch(proxiedUrl, {
                    headers: { 'Accept': 'text/plain, */*' }
                });
                
                if (response.ok) {
                    const text = await response.text();
                    if (text && text.length > 500) {
                        return text;
                    }
                }
            } catch (err) {
                console.log(`Failed to fetch from ${url}:`, err.message);
                continue;
            }
        }

        return null;
    }

    getCoverUrl(coverId, size = 'L') {
        if (!coverId) return null;
        const sizeMap = { S: 'S', M: 'M', L: 'L' };
        const sizeCode = sizeMap[size] || 'L';
        return `https://covers.openlibrary.org/b/id/${coverId}-${sizeCode}.jpg`;
    }

    formatBookData(openLibraryBook) {
        return {
            id: openLibraryBook.key?.replace('/works/', '') || openLibraryBook.key,
            title: openLibraryBook.title || 'Unknown Title',
            author: openLibraryBook.author_name?.[0] || openLibraryBook.author_name || 'Unknown Author',
            publishYear: openLibraryBook.first_publish_year,
            coverUrl: this.getCoverUrl(openLibraryBook.cover_i),
            openLibraryKey: openLibraryBook.key,
            iaId: openLibraryBook.ia?.[0] || openLibraryBook.ia_id,
            language: openLibraryBook.language?.[0]
        };
    }
}

