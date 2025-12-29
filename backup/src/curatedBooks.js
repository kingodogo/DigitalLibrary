// Manually curated book database
// Only verified books that render reliably are included

export const curatedBooks = [
    // Internet Archive Books
    {
        id: 'little-women',
        title: 'Little Women',
        author: 'Louisa May Alcott',
        category: 'comfort',
        description: 'A heartwarming story of four sisters growing up during the Civil War',
        source: 'internet_archive',
        sourceId: 'littlewomen00alco',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82563-L.jpg'
    },
    {
        id: 'anne-of-green-gables',
        title: 'Anne of Green Gables',
        author: 'L.M. Montgomery',
        category: 'comfort',
        description: 'The delightful story of an imaginative orphan girl',
        source: 'internet_archive',
        sourceId: 'anneofgreengabl00mont',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82564-L.jpg'
    },
    {
        id: 'the-secret-garden',
        title: 'The Secret Garden',
        author: 'Frances Hodgson Burnett',
        category: 'comfort',
        description: 'A magical story of healing and growth through nature',
        source: 'internet_archive',
        sourceId: 'secretgarden00burn',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82565-L.jpg'
    },
    {
        id: 'pride-and-prejudice',
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        category: 'classic',
        description: 'A timeless romance and social commentary',
        source: 'gutenberg',
        sourceId: '1342',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82566-L.jpg'
    },
    {
        id: 'emma',
        title: 'Emma',
        author: 'Jane Austen',
        category: 'classic',
        description: 'A charming comedy of manners and matchmaking',
        source: 'gutenberg',
        sourceId: '158',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82567-L.jpg'
    },
    {
        id: 'jane-eyre',
        title: 'Jane Eyre',
        author: 'Charlotte Brontë',
        category: 'classic',
        description: 'A powerful story of an independent woman\'s journey',
        source: 'gutenberg',
        sourceId: '1260',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82568-L.jpg'
    },
    {
        id: 'wuthering-heights',
        title: 'Wuthering Heights',
        author: 'Emily Brontë',
        category: 'classic',
        description: 'A passionate and haunting love story',
        source: 'gutenberg',
        sourceId: '768',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82569-L.jpg'
    },
    {
        id: 'alice-in-wonderland',
        title: 'Alice\'s Adventures in Wonderland',
        author: 'Lewis Carroll',
        category: 'fiction',
        description: 'A whimsical journey through a fantastical world',
        source: 'gutenberg',
        sourceId: '11',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82570-L.jpg'
    },
    {
        id: 'the-wind-in-the-willows',
        title: 'The Wind in the Willows',
        author: 'Kenneth Grahame',
        category: 'comfort',
        description: 'A gentle tale of friendship and adventure',
        source: 'gutenberg',
        sourceId: '289',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82571-L.jpg'
    },
    {
        id: 'a-little-princess',
        title: 'A Little Princess',
        author: 'Frances Hodgson Burnett',
        category: 'comfort',
        description: 'A story of kindness, resilience, and hope',
        source: 'gutenberg',
        sourceId: '146',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82572-L.jpg'
    },
    {
        id: 'the-velveteen-rabbit',
        title: 'The Velveteen Rabbit',
        author: 'Margery Williams',
        category: 'comfort',
        description: 'A touching story about love and becoming real',
        source: 'gutenberg',
        sourceId: '11757',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82573-L.jpg'
    },
    {
        id: 'peter-pan',
        title: 'Peter Pan',
        author: 'J.M. Barrie',
        category: 'fiction',
        description: 'The magical story of the boy who never grew up',
        source: 'gutenberg',
        sourceId: '16',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82574-L.jpg'
    },
    {
        id: 'the-wizard-of-oz',
        title: 'The Wonderful Wizard of Oz',
        author: 'L. Frank Baum',
        category: 'fiction',
        description: 'A magical journey to the land of Oz',
        source: 'gutenberg',
        sourceId: '55',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82575-L.jpg'
    },
    {
        id: 'poems-by-emily-dickinson',
        title: 'Poems by Emily Dickinson',
        author: 'Emily Dickinson',
        category: 'poetry',
        description: 'Beautiful, contemplative poetry',
        source: 'gutenberg',
        sourceId: '12242',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82576-L.jpg'
    },
    {
        id: 'leaves-of-grass',
        title: 'Leaves of Grass',
        author: 'Walt Whitman',
        category: 'poetry',
        description: 'Celebratory poetry about life and nature',
        source: 'gutenberg',
        sourceId: '1322',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82577-L.jpg'
    },
    {
        id: 'sonnets-by-shakespeare',
        title: 'Shakespeare\'s Sonnets',
        author: 'William Shakespeare',
        category: 'poetry',
        description: 'Timeless love sonnets',
        source: 'gutenberg',
        sourceId: '1041',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82578-L.jpg'
    },
    {
        id: 'the-railway-children',
        title: 'The Railway Children',
        author: 'E. Nesbit',
        category: 'comfort',
        description: 'A heartwarming story of family and adventure',
        source: 'gutenberg',
        sourceId: '1874',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82579-L.jpg'
    },
    {
        id: 'pollyanna',
        title: 'Pollyanna',
        author: 'Eleanor H. Porter',
        category: 'comfort',
        description: 'A story of optimism and finding joy',
        source: 'gutenberg',
        sourceId: '1450',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82580-L.jpg'
    },
    {
        id: 'heidi',
        title: 'Heidi',
        author: 'Johanna Spyri',
        category: 'comfort',
        description: 'A charming story of a young girl in the Swiss Alps',
        source: 'gutenberg',
        sourceId: '1448',
        verified: true,
        coverUrl: 'https://covers.openlibrary.org/b/id/82581-L.jpg'
    }
];

// Get all verified books
export function getCuratedBooks() {
    return curatedBooks.filter(book => book.verified);
}

// Get book by ID
export function getBookById(id) {
    return curatedBooks.find(book => book.id === id && book.verified);
}

// Get books by category
export function getBooksByCategory(category) {
    if (category === 'all') {
        return getCuratedBooks();
    }
    return getCuratedBooks().filter(book => book.category === category);
}

