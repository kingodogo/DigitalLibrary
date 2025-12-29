/**
 * Node.js/Express backend server for book fetching using Open Library API
 */
import express from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
const PORT = 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Cache for book text
const bookCache = new Map();

/**
 * Clean Project Gutenberg headers and footers
 */
function cleanBookText(text) {
    if (!text) return '';
    
    const lines = text.split('\n');
    let startIndex = 0;
    let endIndex = lines.length;
    
    // Find start patterns
    const startPatterns = [
        /^\*\*\* START/i,
        /^\*\*\*START/i,
        /^CHAPTER/i,
        /^Chapter/i,
        /^PART/i,
        /^Part/i
    ];
    
    for (let i = 0; i < Math.min(200, lines.length); i++) {
        const line = lines[i].trim();
        if (startPatterns.some(pattern => pattern.test(line)) ||
            (line.length > 20 && i > 30 && /^[A-Z][a-z]+ [A-Z]/.test(line))) {
            startIndex = i + 1;
            break;
        }
    }
    
    // Find end patterns
    for (let i = lines.length - 1; i >= Math.max(0, lines.length - 100); i--) {
        const line = lines[i].trim();
        if (line.includes('*** END') ||
            line.includes('End of Project') ||
            line.includes('End of the Project') ||
            line.includes('***END')) {
            endIndex = i;
            break;
        }
    }
    
    return lines.slice(startIndex, endIndex).join('\n').trim();
}

/**
 * Split text into pages, avoiding mid-sentence breaks
 */
function splitIntoPages(text, charsPerPage = 2200) {
    if (!text || text.length < 100) {
        return [text || 'No content available.'];
    }
    
    // Split by sentences first to avoid breaking mid-sentence
    const sentenceRegex = /([.!?]+\s+)/;
    const sentences = text.split(sentenceRegex);
    
    // Recombine sentences (split includes delimiters)
    const combinedSentences = [];
    for (let i = 0; i < sentences.length - 1; i += 2) {
        if (i + 1 < sentences.length) {
            combinedSentences.push(sentences[i] + sentences[i + 1]);
        } else {
            combinedSentences.push(sentences[i]);
        }
    }
    
    if (combinedSentences.length === 0) {
        combinedSentences.push(text);
    }
    
    const pages = [];
    let currentPage = '';
    
    for (const sentence of combinedSentences) {
        const testPage = currentPage 
            ? (currentPage + ' ' + sentence.trim()).trim()
            : sentence.trim();
        
        if (testPage.length <= charsPerPage) {
            currentPage = testPage;
        } else {
            if (currentPage) {
                pages.push(currentPage);
            }
            // If sentence is too long, split by words
            const words = sentence.split(/\s+/);
            currentPage = '';
            for (const word of words) {
                const testText = currentPage 
                    ? (currentPage + ' ' + word).trim()
                    : word;
                if (testText.length <= charsPerPage) {
                    currentPage = testText;
                } else {
                    if (currentPage) {
                        pages.push(currentPage);
                    }
                    currentPage = word;
                }
            }
        }
    }
    
    if (currentPage) {
        pages.push(currentPage);
    }
    
    return pages.length > 0 ? pages : [text.substring(0, charsPerPage)];
}

// Routes
app.get('/', (req, res) => {
    res.json({ message: 'Cozy Reading Corner API', status: 'running' });
});

// Test endpoint to verify routing
app.get('/api/test', (req, res) => {
    res.json({ message: 'Test endpoint works!', timestamp: new Date().toISOString() });
});

/**
 * Search for books using multiple sources: Open Library, Internet Archive, Project Gutenberg
 */
app.get('/api/search', async (req, res) => {
    try {
        const { q, limit = 20 } = req.query;
        if (!q) {
            return res.status(400).json({ error: 'Query parameter "q" is required' });
        }
        
        const allBooks = [];
        const seenIds = new Set();
        
        // 1. Search Open Library
        try {
            const openLibUrl = `https://openlibrary.org/search.json?q=${encodeURIComponent(q)}&limit=${Math.min(limit, 15)}&fields=key,title,author_name,first_publish_year,cover_i,ia,ia_collection,language`;
            const openLibResponse = await axios.get(openLibUrl, { timeout: 10000 });
            
            (openLibResponse.data.docs || []).forEach(doc => {
                const iaId = doc.ia ? doc.ia[0] : (doc.ia_collection && doc.ia_collection[0] ? doc.ia_collection[0] : null);
                const bookId = doc.key ? doc.key.replace('/works/', '') : '';
                
                if (!seenIds.has(bookId)) {
                    allBooks.push({
                        id: bookId,
                        title: doc.title || 'Unknown',
                        author: (doc.author_name || ['Unknown']).join(', '),
                        publishYear: doc.first_publish_year,
                        coverId: doc.cover_i,
                        iaId: iaId,
                        openLibraryKey: doc.key,
                        source: 'openlibrary',
                        description: `Published in ${doc.first_publish_year || 'unknown year'}${iaId ? ' • Available in Internet Archive' : ''}`
                    });
                    seenIds.add(bookId);
                }
            });
        } catch (err) {
            console.log('Open Library search failed:', err.message);
        }
        
        // 2. Search Internet Archive directly
        try {
            const iaUrl = `https://archive.org/advancedsearch.php?q=${encodeURIComponent(q)}+AND+mediatype:texts&fl=identifier,title,creator,date,item_size&sort[]=downloads+desc&rows=${Math.min(limit, 15)}&output=json`;
            const iaResponse = await axios.get(iaUrl, { timeout: 10000 });
            
            if (iaResponse.data && iaResponse.data.response && iaResponse.data.response.docs) {
                iaResponse.data.response.docs.forEach(doc => {
                    const identifier = doc.identifier;
                    if (identifier && !seenIds.has(`ia_${identifier}`)) {
                        allBooks.push({
                            id: `ia_${identifier}`,
                            title: doc.title || 'Unknown',
                            author: (doc.creator && Array.isArray(doc.creator) ? doc.creator.join(', ') : doc.creator) || 'Unknown',
                            publishYear: doc.date ? parseInt(doc.date) : null,
                            coverId: null,
                            iaId: identifier,
                            openLibraryKey: null,
                            source: 'internetarchive',
                            description: `Internet Archive • ${doc.date || 'unknown year'}${doc.item_size ? ` • ${(parseInt(doc.item_size) / 1024 / 1024).toFixed(1)} MB` : ''}`
                        });
                        seenIds.add(`ia_${identifier}`);
                    }
                });
            }
        } catch (err) {
            console.log('Internet Archive search failed:', err.message);
        }
        
        // 3. Search Project Gutenberg (for public domain books)
        try {
            const gutenbergUrl = `https://gutendex.com/books/?search=${encodeURIComponent(q)}&languages=en`;
            const gutenbergResponse = await axios.get(gutenbergUrl, { timeout: 10000 });
            
            if (gutenbergResponse.data && gutenbergResponse.data.results) {
                gutenbergResponse.data.results.slice(0, Math.min(limit, 10)).forEach(book => {
                    const bookId = `gutenberg_${book.id}`;
                    if (!seenIds.has(bookId)) {
                        // Try to find Internet Archive version
                        let iaId = null;
                        if (book.formats && book.formats['text/html']) {
                            // Extract IA ID from Gutenberg HTML URL if available
                            const htmlUrl = book.formats['text/html'];
                            const iaMatch = htmlUrl.match(/archive\.org\/details\/([^\/]+)/);
                            if (iaMatch) {
                                iaId = iaMatch[1];
                            }
                        }
                        
                        allBooks.push({
                            id: bookId,
                            title: book.title || 'Unknown',
                            author: (book.authors && book.authors.length > 0 ? book.authors.map(a => a.name).join(', ') : 'Unknown'),
                            publishYear: null,
                            coverId: null,
                            iaId: iaId,
                            gutenbergId: book.id,
                            openLibraryKey: null,
                            source: 'gutenberg',
                            description: `Project Gutenberg${iaId ? ' • Available in Internet Archive' : ''}`
                        });
                        seenIds.add(bookId);
                    }
                });
            }
        } catch (err) {
            console.log('Project Gutenberg search failed:', err.message);
        }
        
        // Sort by relevance (books with IA ID first, then by source priority)
        allBooks.sort((a, b) => {
            if (a.iaId && !b.iaId) return -1;
            if (!a.iaId && b.iaId) return 1;
            const sourcePriority = { 'internetarchive': 1, 'openlibrary': 2, 'gutenberg': 3 };
            return (sourcePriority[a.source] || 99) - (sourcePriority[b.source] || 99);
        });
        
        // Limit results
        const limitedBooks = allBooks.slice(0, limit);
        
        res.json({ 
            books: limitedBooks, 
            total: allBooks.length,
            sources: {
                openlibrary: allBooks.filter(b => b.source === 'openlibrary').length,
                internetarchive: allBooks.filter(b => b.source === 'internetarchive').length,
                gutenberg: allBooks.filter(b => b.source === 'gutenberg').length
            }
        });
    } catch (error) {
        console.error('Search error:', error.message);
        res.status(500).json({ error: `Search failed: ${error.message}` });
    }
});

/**
 * IMPORTANT: More specific routes MUST come BEFORE general routes
 * Route order: /text, /images, /content, /pages (most specific first)
 */

/**
 * Get book text - SIMPLIFIED: Just return text, no PDF/EPUB complexity
 * This route must come FIRST
 */
app.get('/api/book/:bookId/text', async (req, res) => {
    console.log('📥 /api/book/:bookId/text route hit!');
    console.log('   bookId:', req.params.bookId);
    console.log('   source:', req.query.source);
    
    const { bookId } = req.params;
    const { source } = req.query;
    const cacheKey = `text:${bookId}_${source || ''}`;
    
    // Check cache
    if (bookCache.has(cacheKey)) {
        return res.json({ 
            text: bookCache.get(cacheKey), 
            cached: true 
        });
    }
    
    try {
        // Try Project Gutenberg first if provided
        if (source && source.startsWith('gutenberg:')) {
            const gutenbergId = source.replace('gutenberg:', '');
            console.log(`  Trying Project Gutenberg with ID: ${gutenbergId}`);
            const gutenbergUrls = [
                `https://www.gutenberg.org/files/${gutenbergId}/${gutenbergId}-0.txt`,
                `https://www.gutenberg.org/cache/epub/${gutenbergId}/pg${gutenbergId}.txt`,
                `https://www.gutenberg.org/ebooks/${gutenbergId}.txt.utf-8`
            ];
            
            for (const url of gutenbergUrls) {
                try {
                    console.log(`  Attempting: ${url}`);
                    const response = await axios.get(url, { 
                        timeout: 30000,
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (compatible; CozyReadingCorner/1.0)'
                        }
                    });
                    if (response.data && response.data.length > 1000) {
                        console.log(`  ✅ Success! Got ${response.data.length} chars from ${url}`);
                        const cleaned = cleanBookText(response.data);
                        bookCache.set(cacheKey, cleaned);
                        return res.json({ 
                            text: cleaned, 
                            cached: false, 
                            source: 'gutenberg' 
                        });
                    }
                } catch (err) {
                    console.log(`  ❌ Failed ${url}: ${err.message}`);
                    continue;
                }
            }
            console.log('  All Gutenberg URLs failed');
        }
        
        // Also try using bookId directly if it looks like a Gutenberg ID
        if (bookId && /^\d+$/.test(bookId)) {
            console.log(`  bookId looks like Gutenberg ID, trying: ${bookId}`);
            const gutenbergUrls = [
                `https://www.gutenberg.org/files/${bookId}/${bookId}-0.txt`,
                `https://www.gutenberg.org/cache/epub/${bookId}/pg${bookId}.txt`,
                `https://www.gutenberg.org/ebooks/${bookId}.txt.utf-8`
            ];
            
            for (const url of gutenbergUrls) {
                try {
                    console.log(`  Attempting: ${url}`);
                    const response = await axios.get(url, { 
                        timeout: 30000,
                        headers: {
                            'User-Agent': 'Mozilla/5.0 (compatible; CozyReadingCorner/1.0)'
                        }
                    });
                    if (response.data && response.data.length > 1000) {
                        console.log(`  ✅ Success! Got ${response.data.length} chars from ${url}`);
                        const cleaned = cleanBookText(response.data);
                        bookCache.set(cacheKey, cleaned);
                        return res.json({ 
                            text: cleaned, 
                            cached: false, 
                            source: 'gutenberg' 
                        });
                    }
                } catch (err) {
                    console.log(`  ❌ Failed ${url}: ${err.message}`);
                    continue;
                }
            }
        }
        
        // Try to get book details from Open Library
        let workId = bookId.trim();
        if (workId.startsWith('/works/')) {
            workId = workId.replace('/works/', '');
        }
        if (!workId.startsWith('OL')) {
            workId = `OL${workId}W`;
        }
        
        const bookUrl = `https://openlibrary.org/works/${workId}.json`;
        console.log(`Fetching book from: ${bookUrl}`);
        const bookResponse = await axios.get(bookUrl, { timeout: 15000 });
        
        if (bookResponse.data) {
            const bookData = bookResponse.data;
            
            // Try Project Gutenberg if available in identifiers
            if (bookData.identifiers && bookData.identifiers.gutenberg) {
                const gutenbergId = Array.isArray(bookData.identifiers.gutenberg) 
                    ? bookData.identifiers.gutenberg[0] 
                    : bookData.identifiers.gutenberg;
                
                const gutenbergUrls = [
                    `https://www.gutenberg.org/files/${gutenbergId}/${gutenbergId}-0.txt`,
                    `https://www.gutenberg.org/cache/epub/${gutenbergId}/pg${gutenbergId}.txt`
                ];
                
                for (const url of gutenbergUrls) {
                    try {
                        const response = await axios.get(url, { timeout: 30000 });
                        if (response.data && response.data.length > 1000) {
                            const cleaned = cleanBookText(response.data);
                            bookCache.set(cacheKey, cleaned);
                            return res.json({ 
                                text: cleaned, 
                                cached: false, 
                                source: 'gutenberg' 
                            });
                        }
                    } catch (err) {
                        continue;
                    }
                }
            }
            
            // Try Internet Archive for text
            let iaIds = bookData.ia || [];
            if (iaIds.length === 0 && bookData.ia_collection) {
                for (const collection of bookData.ia_collection) {
                    if (typeof collection === 'string') {
                        iaIds.push(collection);
                    }
                }
            }
            
            // Try each IA ID for text
            for (const iaId of iaIds.slice(0, 5)) {
                if (!iaId) continue;
                
                const iaUrls = [
                    `https://archive.org/download/${iaId}/${iaId}.txt`,
                    `https://archive.org/stream/${iaId}/${iaId}_djvu.txt`,
                    `https://archive.org/download/${iaId}/${iaId}_archive.txt`
                ];
                
                for (const url of iaUrls) {
                    try {
                        const response = await axios.get(url, { timeout: 30000 });
                        if (response.data && response.data.length > 1000) {
                            const cleaned = cleanBookText(response.data);
                            bookCache.set(cacheKey, cleaned);
                            return res.json({ 
                                text: cleaned, 
                                cached: false, 
                                source: 'internet_archive' 
                            });
                        }
                    } catch (err) {
                        continue;
                    }
                }
            }
        }
        
        res.status(404).json({ error: 'Book text not available from any source' });
    } catch (error) {
        console.error('Error fetching book text:', error);
        res.status(500).json({ error: `Failed to fetch book text: ${error.message}` });
    }
});

/**
 * Get book page images from Internet Archive (EPUB, PDF, or images)
 * This route comes AFTER /text
 */
app.get('/api/book/:bookId/images', async (req, res) => {
    console.log('📥 /api/book/:bookId/images route hit!');
    console.log('   bookId:', req.params.bookId);
    console.log('   iaId query:', req.query.iaId);
    try {
        const { bookId } = req.params;
        const { iaId } = req.query;
        
        if (!iaId) {
            // Try to get IA ID from book details
            try {
                let workId = bookId.trim();
                if (workId.startsWith('/works/')) {
                    workId = workId.replace('/works/', '');
                }
                if (!workId.startsWith('OL')) {
                    workId = `OL${workId}W`;
                }
                
                const bookUrl = `https://openlibrary.org/works/${workId}.json`;
                const bookResponse = await axios.get(bookUrl, { timeout: 15000 });
                
                if (bookResponse.data) {
                    const bookData = bookResponse.data;
                    let iaIds = bookData.ia || [];
                    if (iaIds.length === 0 && bookData.ia_collection) {
                        for (const collection of bookData.ia_collection) {
                            if (typeof collection === 'string') {
                                iaIds.push(collection);
                            }
                        }
                    }
                    
                    if (iaIds.length > 0) {
                        const firstIaId = iaIds[0];
                        const iaMetadataUrl = `https://archive.org/metadata/${firstIaId}`;
                        const metadataResponse = await axios.get(iaMetadataUrl, { timeout: 10000 });
                        
                        if (metadataResponse.data) {
                            // Try EPUB first
                            let epubFile = null;
                            if (metadataResponse.data.files) {
                                epubFile = metadataResponse.data.files.find(f => 
                                    f.name && /\.epub$/i.test(f.name) && 
                                    !f.name.includes('_text') && !f.name.includes('_meta')
                                );
                            }
                            
                            if (epubFile) {
                                const epubUrl = `https://archive.org/download/${firstIaId}/${encodeURIComponent(epubFile.name)}`;
                                return res.json({ iaId: firstIaId, epubUrl, type: 'epub', totalPages: 0 });
                            }
                            
                            // Try PDF
                            let pdfFile = null;
                            if (metadataResponse.data.files) {
                                pdfFile = metadataResponse.data.files.find(f => 
                                    f.name && /\.pdf$/i.test(f.name) && 
                                    !f.name.includes('_text') && !f.name.includes('_meta')
                                );
                            }
                            
                            if (pdfFile) {
                                const pdfUrl = `https://archive.org/download/${firstIaId}/${encodeURIComponent(pdfFile.name)}`;
                                return res.json({ iaId: firstIaId, pdfUrl, type: 'pdf', totalPages: 0 });
                            }
                            
                            // Try images
                            if (metadataResponse.data.files) {
                                const imageFiles = metadataResponse.data.files.filter(f => 
                                    f.name && /\.(jpg|jpeg|png|jp2|gif)$/i.test(f.name) &&
                                    !f.name.includes('_thumb') && !f.name.includes('_small') &&
                                    (f.name.match(/page\d+\.(jpg|png|jp2)/i) || f.name.match(/^\d+\.(jpg|png|jp2)/i))
                                );
                                
                                if (imageFiles.length > 0) {
                                    imageFiles.sort((a, b) => {
                                        const aNum = parseInt(a.name.match(/\d+/)?.[0] || '0');
                                        const bNum = parseInt(b.name.match(/\d+/)?.[0] || '0');
                                        return aNum - bNum;
                                    });
                                    
                                    const pageImages = imageFiles.map((file, index) => ({
                                        pageNumber: index + 1,
                                        url: `https://archive.org/download/${firstIaId}/${encodeURIComponent(file.name)}`,
                                        thumbnail: `https://archive.org/download/${firstIaId}/${encodeURIComponent(file.name)}`,
                                        directImage: `https://archive.org/download/${firstIaId}/${encodeURIComponent(file.name)}`
                                    }));
                                    
                                    return res.json({ iaId: firstIaId, pages: pageImages, totalPages: pageImages.length, type: 'images' });
                                }
                            }
                        }
                    } else {
                        // No IA ID found - try Project Gutenberg as fallback
                        console.log('No IA ID found, trying Project Gutenberg...');
                        // Check if book has gutenbergId in metadata
                        if (bookData.identifiers && bookData.identifiers.gutenberg) {
                            const gutenbergId = Array.isArray(bookData.identifiers.gutenberg) 
                                ? bookData.identifiers.gutenberg[0] 
                                : bookData.identifiers.gutenberg;
                            
                            // Return text source indicator - frontend can fetch text
                            return res.json({
                                type: 'text',
                                source: 'gutenberg',
                                gutenbergId: gutenbergId,
                                message: 'Book available as text from Project Gutenberg'
                            });
                        }
                        
                        // Last resort: return text type so frontend can try to fetch text
                        return res.json({
                            type: 'text',
                            source: 'openlibrary',
                            bookId: workId,
                            message: 'Book may be available as text. Frontend will attempt to fetch.'
                        });
                    }
                }
            } catch (err) {
                console.error('Error getting IA ID:', err.message);
                console.error('Error stack:', err.stack);
                // Return text type as fallback
                return res.json({
                    type: 'text',
                    source: 'openlibrary',
                    bookId: bookId,
                    message: 'Could not find Internet Archive content. Frontend will attempt to fetch text.'
                });
            }
            
            // If we get here, no IA ID was found and no fallback worked
            return res.status(404).json({ 
                error: 'Internet Archive ID not found for this book',
                message: 'This book may not be available in Internet Archive. Please try a different book.'
            });
        }
        
        // Use provided IA ID
        let finalIaId = iaId;
        if (bookId.startsWith('ia_')) {
            finalIaId = bookId.replace('ia_', '');
        }
        
        if (!finalIaId) {
            return res.status(404).json({ 
                error: 'Internet Archive ID not found',
                message: 'This book is not available in Internet Archive.'
            });
        }
        
        const iaMetadataUrl = `https://archive.org/metadata/${finalIaId}`;
        const metadataResponse = await axios.get(iaMetadataUrl, { timeout: 10000 });
        
        if (metadataResponse.data) {
            // Try EPUB, PDF, or images (same logic as above)
            let epubFile = null, pdfFile = null;
            if (metadataResponse.data.files) {
                epubFile = metadataResponse.data.files.find(f => 
                    f.name && /\.epub$/i.test(f.name) && !f.name.includes('_text') && !f.name.includes('_meta')
                );
                pdfFile = metadataResponse.data.files.find(f => 
                    f.name && /\.pdf$/i.test(f.name) && !f.name.includes('_text') && !f.name.includes('_meta')
                );
            }
            
            if (epubFile) {
                const epubUrl = `https://archive.org/download/${finalIaId}/${encodeURIComponent(epubFile.name)}`;
                return res.json({ iaId: finalIaId, epubUrl, type: 'epub', totalPages: 0 });
            }
            
            if (pdfFile) {
                const pdfUrl = `https://archive.org/download/${finalIaId}/${encodeURIComponent(pdfFile.name)}`;
                return res.json({ iaId: finalIaId, pdfUrl, type: 'pdf', totalPages: 0 });
            }
            
            // Fallback to images or BookReader
            const pageImages = [];
            for (let i = 0; i < 200; i++) {
                pageImages.push({
                    pageNumber: i + 1,
                    url: `https://archive.org/stream/${finalIaId}/page/n${i}/mode/1up`,
                    thumbnail: `https://archive.org/stream/${finalIaId}/page/n${i}/mode/1up`,
                    directImage: `https://archive.org/stream/${finalIaId}/page/n${i}/mode/1up`
                });
            }
            
            return res.json({ iaId: finalIaId, pages: pageImages, totalPages: pageImages.length, type: 'images' });
        } else {
            return res.status(404).json({ 
                error: 'Internet Archive metadata not found',
                message: 'This book is not available in Internet Archive.'
            });
        }
    } catch (error) {
        console.error('Error fetching book images:', error);
        return res.status(500).json({ 
            error: 'Failed to fetch book images',
            message: error.message 
        });
    }
});

/**
 * Get book content - PDF or images ONLY (no text)
 * This route must come BEFORE /api/book/:bookId
 */
app.get('/api/book/:bookId/content', async (req, res) => {
    const { bookId } = req.params;
    const { source } = req.query;
    const cacheKey = `${bookId}_${source || ''}`;
    
    // Check cache
    if (bookCache.has(cacheKey)) {
        return res.json({ 
            text: bookCache.get(cacheKey), 
            cached: true 
        });
    }
    
    try {
        // Try Project Gutenberg first if provided (faster and more reliable)
        if (source && source.startsWith('gutenberg:')) {
            const gutenbergId = source.replace('gutenberg:', '');
            const gutenbergUrls = [
                `https://www.gutenberg.org/files/${gutenbergId}/${gutenbergId}-0.txt`,
                `https://www.gutenberg.org/cache/epub/${gutenbergId}/pg${gutenbergId}.txt`
            ];
            
            for (const url of gutenbergUrls) {
                try {
                    const response = await axios.get(url, { timeout: 30000 });
                    if (response.data && response.data.length > 1000) {
                        const cleaned = cleanBookText(response.data);
                        bookCache.set(cacheKey, cleaned);
                        return res.json({ 
                            text: cleaned, 
                            cached: false, 
                            source: 'gutenberg' 
                        });
                    }
                } catch (err) {
                    console.log(`Gutenberg URL failed ${url}:`, err.message);
                    continue;
                }
            }
        }
        
        // Try to get book details from Open Library
        try {
            // Handle different ID formats: "123", "OL123W", "/works/OL123W"
            let workId = bookId.trim();
            
            // Normalize to OL123W format
            if (workId.startsWith('/works/')) {
                workId = workId.replace('/works/', '');
            }
            
            if (!workId.startsWith('OL')) {
                workId = `OL${workId}W`;
            }
            
            const bookUrl = `https://openlibrary.org/works/${workId}.json`;
            console.log(`Fetching book from: ${bookUrl}`);
            const bookResponse = await axios.get(bookUrl, { timeout: 15000 });
            
            if (bookResponse.data) {
                const bookData = bookResponse.data;
                console.log(`Got book data, title: ${bookData.title || 'Unknown'}`);
                
                // Try Internet Archive
                let iaIds = bookData.ia || [];
                if (iaIds.length === 0 && bookData.ia_collection) {
                    for (const collection of bookData.ia_collection) {
                        if (typeof collection === 'string') {
                            iaIds.push(collection);
                        }
                    }
                }
                
                console.log(`Found ${iaIds.length} Internet Archive IDs`);
                
                // Try each IA ID
                for (const iaId of iaIds.slice(0, 5)) {
                    if (!iaId) continue;
                    
                    console.log(`Trying Internet Archive ID: ${iaId}`);
                    const iaUrls = [
                        `https://archive.org/download/${iaId}/${iaId}.txt`,
                        `https://archive.org/stream/${iaId}/${iaId}_djvu.txt`,
                        `https://archive.org/download/${iaId}/${iaId}_archive.txt`
                    ];
                    
                    for (const url of iaUrls) {
                        try {
                            console.log(`  Trying URL: ${url}`);
                            const response = await axios.get(url, { timeout: 30000 });
                            if (response.data && response.data.length > 1000) {
                                const cleaned = cleanBookText(response.data);
                                bookCache.set(cacheKey, cleaned);
                                console.log(`  Success! Returning ${cleaned.length} characters`);
                                return res.json({ 
                                    text: cleaned, 
                                    cached: false, 
                                    source: 'internet_archive' 
                                });
                            }
                        } catch (err) {
                            console.log(`  URL failed: ${err.message}`);
                            continue;
                        }
                    }
                }
            } else {
                console.log(`Open Library request failed: ${bookResponse.status}`);
            }
        } catch (err) {
            console.log(`Open Library lookup failed: ${err.message}`);
        }
        
        res.status(404).json({ error: 'Book text not available from any source' });
    } catch (error) {
        console.error('Error fetching book text:', error);
        res.status(500).json({ error: `Failed to fetch book: ${error.message}` });
    }
});

/**
 * Get book text split into pages
 */
app.get('/api/book/:bookId/pages', async (req, res) => {
    try {
        const { bookId } = req.params;
        const { source } = req.query;
        const cacheKey = `${bookId}_${source || ''}`;
        
        // Check if we have text in cache
        let text, textSource;
        if (bookCache.has(cacheKey)) {
            text = bookCache.get(cacheKey);
            textSource = 'cached';
        } else {
            // Fetch book text using internal function
            try {
                // Make internal request to /text endpoint
                const textResponse = await axios.get(
                    `http://localhost:${PORT}/api/book/${bookId}/text${source ? `?source=${encodeURIComponent(source)}` : ''}`,
                    { timeout: 60000 }
                );
                text = textResponse.data.text;
                textSource = textResponse.data.source || 'unknown';
            } catch (error) {
                if (error.response && error.response.status === 404) {
                    return res.status(404).json({ error: 'No book text available' });
                }
                throw error;
            }
        }
        
        if (!text || text.length < 100) {
            return res.status(404).json({ error: 'No book text available' });
        }
        
        const pages = splitIntoPages(text, 2200);
        res.json({
            pages,
            totalPages: pages.length,
            source: textSource
        });
    } catch (error) {
        console.error('Error processing pages:', error);
        if (error.response && error.response.status === 404) {
            res.status(404).json({ error: 'No book text available' });
        } else {
            res.status(500).json({ error: `Failed to process pages: ${error.message}` });
        }
    }
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Cozy Reading Corner API running on http://0.0.0.0:${PORT}`);
    console.log(`📚 Ready to fetch books!`);
});

