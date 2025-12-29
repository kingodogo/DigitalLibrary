// Comforting book quotes
const quotes = [
    {
        text: "Books are a uniquely portable magic.",
        author: "— Stephen King"
    },
    {
        text: "You can never get a cup of tea large enough or a book long enough to suit me.",
        author: "— C.S. Lewis"
    },
    {
        text: "A reader lives a thousand lives before he dies. The man who never reads lives only one.",
        author: "— George R.R. Martin"
    },
    {
        text: "There is no friend as loyal as a book.",
        author: "— Ernest Hemingway"
    },
    {
        text: "Books are the quietest and most constant of friends; they are the most accessible and wisest of counselors, and the most patient of teachers.",
        author: "— Charles W. Eliot"
    },
    {
        text: "The more that you read, the more things you will know. The more that you learn, the more places you'll go.",
        author: "— Dr. Seuss"
    },
    {
        text: "Reading gives us someplace to go when we have to stay where we are.",
        author: "— Mason Cooley"
    },
    {
        text: "A book is a dream that you hold in your hand.",
        author: "— Neil Gaiman"
    },
    {
        text: "Books are mirrors: you only see in them what you already have inside you.",
        author: "— Carlos Ruiz Zafón"
    },
    {
        text: "In the case of good books, the point is not to see how many of them you can get through, but rather how many can get through to you.",
        author: "— Mortimer J. Adler"
    },
    {
        text: "Reading is escape, and the opposite of escape; it's a way to make contact with reality after a day of making things up, and it's a way of making contact with someone else's imagination after a day that's all too real.",
        author: "— Nora Ephron"
    },
    {
        text: "Books are the plane, and the train, and the road. They are the destination, and the journey. They are home.",
        author: "— Anna Quindlen"
    },
    {
        text: "I have always imagined that Paradise will be a kind of library.",
        author: "— Jorge Luis Borges"
    },
    {
        text: "Books are the perfect entertainment: no commercials, no batteries, hours of enjoyment for each dollar spent.",
        author: "— Stephen King"
    },
    {
        text: "Reading was my escape and my comfort, my consolation, my stimulant of choice: reading for the pure pleasure of it, for the beautiful stillness that surrounds you when you hear an author's words reverberating in your head.",
        author: "— Paul Auster"
    }
];

// Real E-Books Library - All from free, legal sources
const realBooksLibrary = [
    // Comforting & Healing Books
    {
        id: 'little-women',
        title: 'Little Women',
        author: 'Louisa May Alcott',
        category: 'comfort',
        description: 'A heartwarming story of four sisters growing up during the Civil War',
        gutenbergId: '514',
        source: 'gutenberg',
        preview: 'Christmas won\'t be Christmas without any presents," grumbled Jo, lying on the rug. "It\'s so dreadful to be poor!" sighed Meg, looking down at her old dress. "I don\'t think it\'s fair for some girls to have plenty of pretty things, and other girls nothing at all," added little Amy, with an injured sniff. "We\'ve got Father and Mother, and each other," said Beth contentedly from her corner.'
    },
    {
        id: 'anne-of-green-gables',
        title: 'Anne of Green Gables',
        author: 'L.M. Montgomery',
        category: 'comfort',
        description: 'The delightful story of an imaginative orphan girl',
        gutenbergId: '45',
        source: 'gutenberg',
        preview: 'Mrs. Rachel Lynde lived just where the Avonlea main road dipped down into a little hollow, fringed with alders and ladies\' eardrops and traversed by a brook that had its source away back in the woods of the old Cuthbert place...'
    },
    {
        id: 'the-secret-garden',
        title: 'The Secret Garden',
        author: 'Frances Hodgson Burnett',
        category: 'comfort',
        description: 'A magical story of healing and growth through nature',
        gutenbergId: '113',
        source: 'gutenberg',
        preview: 'When Mary Lennox was sent to Misselthwaite Manor to live with her uncle everybody said she was the most disagreeable-looking child ever seen. It was true, too. She had a little thin face and a little thin body, thin light hair and a sour expression.'
    },
    {
        id: 'pride-and-prejudice',
        title: 'Pride and Prejudice',
        author: 'Jane Austen',
        category: 'classic',
        description: 'A timeless romance and social commentary',
        gutenbergId: '1342',
        source: 'gutenberg',
        preview: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife. However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters.'
    },
    {
        id: 'emma',
        title: 'Emma',
        author: 'Jane Austen',
        category: 'classic',
        description: 'A charming comedy of manners and matchmaking',
        gutenbergId: '158',
        source: 'gutenberg',
        preview: 'Emma Woodhouse, handsome, clever, and rich, with a comfortable home and happy disposition, seemed to unite some of the best blessings of existence; and had lived nearly twenty-one years in the world with very little to distress or vex her.'
    },
    {
        id: 'jane-eyre',
        title: 'Jane Eyre',
        author: 'Charlotte Brontë',
        category: 'classic',
        description: 'A powerful story of an independent woman\'s journey',
        gutenbergId: '1260',
        source: 'gutenberg',
        preview: 'There was no possibility of taking a walk that day. We had been wandering, indeed, in the leafless shrubbery an hour in the morning; but since dinner (Mrs. Reed, when there was no company, dined early) the cold winter wind had brought with it clouds so sombre, and a rain so penetrating, that further out-door exercise was now out of the question.'
    },
    {
        id: 'wuthering-heights',
        title: 'Wuthering Heights',
        author: 'Emily Brontë',
        category: 'classic',
        description: 'A passionate and haunting love story',
        gutenbergId: '768',
        source: 'gutenberg',
        preview: '1801.—I have just returned from a visit to my landlord—the solitary neighbour that I shall be troubled with. This is certainly a beautiful country! In all England, I do not believe that I could have fixed on a situation so completely removed from the stir of society.'
    },
    {
        id: 'alice-in-wonderland',
        title: 'Alice\'s Adventures in Wonderland',
        author: 'Lewis Carroll',
        category: 'fiction',
        description: 'A whimsical journey through a fantastical world',
        gutenbergId: '11',
        source: 'gutenberg',
        preview: 'Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, "and what is the use of a book," thought Alice "without pictures or conversation?"'
    },
    {
        id: 'the-wind-in-the-willows',
        title: 'The Wind in the Willows',
        author: 'Kenneth Grahame',
        category: 'comfort',
        description: 'A gentle tale of friendship and adventure',
        gutenbergId: '289',
        source: 'gutenberg',
        preview: 'The Mole had been working very hard all the morning, spring-cleaning his little home. First with brooms, then with dusters; then on ladders and steps and chairs, with a brush and a pail of whitewash; till he had dust in his throat and eyes, and splashes of whitewash all over his black fur, and an aching back and weary arms.'
    },
    {
        id: 'a-little-princess',
        title: 'A Little Princess',
        author: 'Frances Hodgson Burnett',
        category: 'comfort',
        description: 'A story of kindness, resilience, and hope',
        gutenbergId: '146',
        source: 'gutenberg',
        preview: 'Once on a dark winter\'s day, when the yellow fog hung so thick and heavy in the streets of London that the lamps were lighted and the shop windows blazed with gas as they do at night, an odd-looking little girl sat in a cab with her father and was driven rather slowly through the big thoroughfares.'
    },
    {
        id: 'the-velveteen-rabbit',
        title: 'The Velveteen Rabbit',
        author: 'Margery Williams',
        category: 'comfort',
        description: 'A touching story about love and becoming real',
        gutenbergId: '11757',
        source: 'gutenberg',
        preview: 'There was once a velveteen rabbit, and in the beginning he was really splendid. He was fat and bunchy, as a rabbit should be; his coat was spotted brown and white, he had real thread whiskers, and his ears were lined with pink sateen.'
    },
    {
        id: 'peter-pan',
        title: 'Peter Pan',
        author: 'J.M. Barrie',
        category: 'fiction',
        description: 'The magical story of the boy who never grew up',
        gutenbergId: '16',
        source: 'gutenberg',
        preview: 'All children, except one, grow up. They soon know that they will grow up, and the way Wendy knew was this. One day when she was two years old she was playing in a garden, and she plucked another flower and ran with it to her mother.'
    },
    {
        id: 'the-wizard-of-oz',
        title: 'The Wonderful Wizard of Oz',
        author: 'L. Frank Baum',
        category: 'fiction',
        description: 'A magical journey to the land of Oz',
        gutenbergId: '55',
        source: 'gutenberg',
        preview: 'Dorothy lived in the midst of the great Kansas prairies, with Uncle Henry, who was a farmer, and Aunt Em, who was the farmer\'s wife. Their house was small, for the lumber to build it had to be carried by wagon many miles.'
    },
    {
        id: 'poems-by-emily-dickinson',
        title: 'Poems by Emily Dickinson',
        author: 'Emily Dickinson',
        category: 'poetry',
        description: 'Beautiful, contemplative poetry',
        gutenbergId: '12242',
        source: 'gutenberg',
        preview: 'Success is counted sweetest\nBy those who ne\'er succeed.\nTo comprehend a nectar\nRequires sorest need.'
    },
    {
        id: 'leaves-of-grass',
        title: 'Leaves of Grass',
        author: 'Walt Whitman',
        category: 'poetry',
        description: 'Celebratory poetry about life and nature',
        gutenbergId: '1322',
        source: 'gutenberg',
        preview: 'I celebrate myself, and sing myself,\nAnd what I assume you shall assume,\nFor every atom belonging to me as good belongs to you.'
    },
    {
        id: 'sonnets-by-shakespeare',
        title: 'Shakespeare\'s Sonnets',
        author: 'William Shakespeare',
        category: 'poetry',
        description: 'Timeless love sonnets',
        gutenbergId: '1041',
        source: 'gutenberg',
        preview: 'From fairest creatures we desire increase,\nThat thereby beauty\'s rose might never die,\nBut as the riper should by time decease,\nHis tender heir might bear his memory:'
    },
    {
        id: 'the-railway-children',
        title: 'The Railway Children',
        author: 'E. Nesbit',
        category: 'comfort',
        description: 'A heartwarming story of family and adventure',
        gutenbergId: '1874',
        source: 'gutenberg',
        preview: 'They were not railway children to begin with. I don\'t suppose they had ever thought about railways except as a means of getting to Maskelyne and Cook\'s, the Pantomime, Zoological Gardens, and Madame Tussaud\'s.'
    },
    {
        id: 'pollyanna',
        title: 'Pollyanna',
        author: 'Eleanor H. Porter',
        category: 'comfort',
        description: 'A story of optimism and finding joy',
        gutenbergId: '1450',
        source: 'gutenberg',
        preview: 'Miss Polly Harrington entered her kitchen a little hurriedly this June morning. Miss Polly did not usually make hurried movements; she specially prided herself on her repose of manner.'
    },
    {
        id: 'heidi',
        title: 'Heidi',
        author: 'Johanna Spyri',
        category: 'comfort',
        description: 'A charming story of a young girl in the Swiss Alps',
        gutenbergId: '1448',
        source: 'gutenberg',
        preview: 'From the old and pleasantly situated village of Mayenfeld, a footpath winds through green and shady meadows to the foot of the mountains, which on this side look down from their stern and lofty heights upon the valley below.'
    },
    {
        id: 'rebecca-of-sunnybrook-farm',
        title: 'Rebecca of Sunnybrook Farm',
        author: 'Kate Douglas Wiggin',
        category: 'comfort',
        description: 'A delightful coming-of-age story',
        gutenbergId: '393',
        source: 'gutenberg',
        preview: 'The old stage coach was rumbling along the dusty road that runs from Maplewood to Riverboro. The day was as warm as midsummer, though it was only the middle of May, and Mr. Jeremiah Cobb was favoring the horses as much as possible, yet never losing sight of the fact that he carried the mail.'
    }
];

// Breathing exercise states
let breathingActive = false;
let breathingInterval = null;
let breathingPhase = 0;

// Book reader state
let currentBook = null;
let currentPageIndex = 0;
let isFlipping = false;
let currentCategory = 'all';
let searchQuery = '';

// DOM elements
const quoteElement = document.getElementById('quote');
const quoteAuthor = document.querySelector('.quote-author');
const newQuoteBtn = document.getElementById('newQuote');
const breathingCircle = document.getElementById('breathingCircle');
const breathingText = document.getElementById('breathingText');
const startBreathingBtn = document.getElementById('startBreathing');
const bookReaderOverlay = document.getElementById('bookReaderOverlay');
const flipbook3D = document.getElementById('flipbook3D');
const closeReaderBtn = document.getElementById('closeReader');
const prevPageBtn = document.getElementById('prevPageBtn');
const nextPageBtn = document.getElementById('nextPageBtn');
const readerPageIndicator = document.getElementById('readerPageIndicator');
const libraryContainer = document.getElementById('libraryContainer');
const bookSearch = document.getElementById('bookSearch');
const filterBtns = document.querySelectorAll('.filter-btn');
const readerBookTitle = document.getElementById('readerBookTitle');
const readerBookAuthor = document.getElementById('readerBookAuthor');
const bookExternalLink = document.getElementById('bookExternalLink');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    displayRandomQuote();
    
    if (newQuoteBtn) {
        newQuoteBtn.addEventListener('click', () => {
            displayRandomQuote();
            quoteElement.style.opacity = '0';
            setTimeout(() => {
                quoteElement.style.opacity = '1';
            }, 300);
        });
    }
    
    if (startBreathingBtn) {
        startBreathingBtn.addEventListener('click', toggleBreathing);
    }
    
    // Filter buttons
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.getAttribute('data-category');
            renderLibrary();
        });
    });
    
    // Search
    if (bookSearch) {
        bookSearch.addEventListener('input', (e) => {
            searchQuery = e.target.value.toLowerCase();
            renderLibrary();
        });
    }
    
    // Close reader
    if (closeReaderBtn) {
        closeReaderBtn.addEventListener('click', closeBookReader);
    }
    
    // Page navigation
    if (prevPageBtn) {
        prevPageBtn.addEventListener('click', () => goToPreviousPage());
    }
    
    if (nextPageBtn) {
        nextPageBtn.addEventListener('click', () => goToNextPage());
    }
    
    // Keyboard navigation
    document.addEventListener('keydown', handleKeyboard);
    
    // Initial render
    renderLibrary();
    animateBooks();
    observeCards();
});

// Display random quote
function displayRandomQuote() {
    if (!quoteElement) return;
    const randomIndex = Math.floor(Math.random() * quotes.length);
    const quote = quotes[randomIndex];
    quoteElement.textContent = `"${quote.text}"`;
    if (quoteAuthor) {
        quoteAuthor.textContent = quote.author;
    }
}

// Toggle breathing exercise
function toggleBreathing() {
    if (!breathingActive) {
        startBreathing();
    } else {
        stopBreathing();
    }
}

function startBreathing() {
    breathingActive = true;
    breathingCircle.classList.add('active');
    startBreathingBtn.textContent = 'Stop Exercise';
    
    breathingPhase = 0;
    updateBreathingText();
    
    breathingInterval = setInterval(() => {
        breathingPhase = (breathingPhase + 1) % 4;
        updateBreathingText();
    }, 4000);
}

function stopBreathing() {
    breathingActive = false;
    breathingCircle.classList.remove('active');
    startBreathingBtn.textContent = 'Start Breathing Exercise';
    
    if (breathingInterval) {
        clearInterval(breathingInterval);
        breathingInterval = null;
    }
    
    breathingText.textContent = 'Breathe In';
    breathingPhase = 0;
}

function updateBreathingText() {
    const messages = ['Breathe In', 'Hold', 'Breathe Out', 'Pause'];
    breathingText.textContent = messages[breathingPhase];
    breathingText.style.opacity = '0';
    setTimeout(() => {
        breathingText.style.opacity = '1';
    }, 200);
}

// Render library
function renderLibrary() {
    if (!libraryContainer) return;
    
    let filteredBooks = realBooksLibrary;
    
    // Filter by category
    if (currentCategory !== 'all') {
        filteredBooks = filteredBooks.filter(book => book.category === currentCategory);
    }
    
    // Filter by search
    if (searchQuery) {
        filteredBooks = filteredBooks.filter(book => 
            book.title.toLowerCase().includes(searchQuery) ||
            book.author.toLowerCase().includes(searchQuery) ||
            book.description.toLowerCase().includes(searchQuery)
        );
    }
    
    libraryContainer.innerHTML = '';
    
    if (filteredBooks.length === 0) {
        libraryContainer.innerHTML = '<p class="no-books-message">No books found. Try a different search or category.</p>';
        return;
    }
    
    filteredBooks.forEach(book => {
        const bookCard = document.createElement('div');
        bookCard.className = 'book-card';
        bookCard.setAttribute('data-book-id', book.id);
        
        bookCard.innerHTML = `
            <div class="book-card-cover">
                <div class="book-card-title">${book.title}</div>
                <div class="book-card-author">by ${book.author}</div>
                <div class="book-card-description">${book.description}</div>
                <div class="book-card-badge">Free E-Book</div>
            </div>
        `;
        
        bookCard.addEventListener('click', () => openBook(book.id));
        libraryContainer.appendChild(bookCard);
    });
}

// Open book reader
function openBook(bookId) {
    if (isFlipping) return;
    
    const book = realBooksLibrary.find(b => b.id === bookId);
    if (!book) return;
    
    currentBook = book;
    currentPageIndex = 0;
    
    // Set book info
    if (readerBookTitle) readerBookTitle.textContent = book.title;
    if (readerBookAuthor) readerBookAuthor.textContent = `by ${book.author}`;
    
    // Set external link
    if (bookExternalLink) {
        const link = bookExternalLink.querySelector('a');
        if (link) {
            if (book.source === 'gutenberg') {
                link.href = `https://www.gutenberg.org/ebooks/${book.gutenbergId}`;
            } else {
                link.href = book.externalUrl || '#';
            }
        }
    }
    
    // Load book content
    loadBookContent(book);
    bookReaderOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
}

// Load book content (preview + link to full book)
function loadBookContent(book) {
    if (!flipbook3D) return;
    
    flipbook3D.innerHTML = '';
    
    // Create preview pages
    const previewText = book.preview;
    const words = previewText.split(' ');
    const wordsPerPage = 150;
    const pages = [];
    
    for (let i = 0; i < words.length; i += wordsPerPage) {
        pages.push(words.slice(i, i + wordsPerPage).join(' '));
    }
    
    // Add intro page
    const introPage = document.createElement('div');
    introPage.className = 'flipbook-page left-page';
    introPage.innerHTML = `
        <div class="flipbook-page-content">
            <h3>${book.title}</h3>
            <p class="book-intro-author">by ${book.author}</p>
            <p class="book-intro-description">${book.description}</p>
            <p class="book-intro-note">This is a preview. Click "Read Full Book Online" below to read the complete book for free.</p>
        </div>
    `;
    flipbook3D.appendChild(introPage);
    
    // Add content pages
    pages.forEach((pageText, index) => {
        const pageElement = document.createElement('div');
        pageElement.className = `flipbook-page ${(index + 1) % 2 === 0 ? 'right-page' : 'left-page'}`;
        pageElement.id = `book-page-${index}`;
        
        pageElement.innerHTML = `
            <div class="flipbook-page-content">
                <p>${pageText}</p>
                <div class="flipbook-page-number">Preview Page ${index + 1}</div>
            </div>
        `;
        
        flipbook3D.appendChild(pageElement);
    });
    
    updateBookDisplay();
}

// Update book display
function updateBookDisplay() {
    if (!currentBook) return;
    
    const allPages = document.querySelectorAll('.flipbook-page');
    const totalPages = allPages.length;
    
    // Hide all pages
    allPages.forEach((page, index) => {
        page.style.display = 'none';
        page.classList.remove('flipped');
    });
    
    // Show current page pair
    const leftPageIndex = currentPageIndex;
    const rightPageIndex = currentPageIndex + 1;
    
    if (leftPageIndex < totalPages) {
        const leftPage = allPages[leftPageIndex];
        if (leftPage) {
            leftPage.style.display = 'block';
            leftPage.style.zIndex = '10';
        }
    }
    
    if (rightPageIndex < totalPages) {
        const rightPage = allPages[rightPageIndex];
        if (rightPage) {
            rightPage.style.display = 'block';
            rightPage.style.zIndex = '9';
        }
    }
    
    // Flip previous pages
    for (let i = 0; i < currentPageIndex; i++) {
        const page = allPages[i];
        if (page) {
            page.style.display = 'block';
            page.classList.add('flipped');
            page.style.zIndex = String(20 - i);
        }
    }
    
    // Update controls
    if (prevPageBtn) {
        prevPageBtn.disabled = currentPageIndex === 0 || isFlipping;
    }
    if (nextPageBtn) {
        nextPageBtn.disabled = currentPageIndex >= totalPages - 2 || isFlipping;
    }
    
    // Update indicator
    if (readerPageIndicator) {
        const pageNum = Math.floor(currentPageIndex / 2) + 1;
        const totalPairs = Math.ceil(totalPages / 2);
        readerPageIndicator.textContent = `Page ${pageNum} of ${totalPairs}`;
    }
}

// Navigate pages
function goToNextPage() {
    if (!currentBook || isFlipping) return;
    
    const allPages = document.querySelectorAll('.flipbook-page');
    if (currentPageIndex < allPages.length - 2) {
        isFlipping = true;
        currentPageIndex += 2;
        
        setTimeout(() => {
            updateBookDisplay();
            isFlipping = false;
        }, 400);
    }
}

function goToPreviousPage() {
    if (!currentBook || isFlipping) return;
    
    if (currentPageIndex > 0) {
        isFlipping = true;
        currentPageIndex -= 2;
        
        setTimeout(() => {
            updateBookDisplay();
            isFlipping = false;
        }, 400);
    }
}

// Close book reader
function closeBookReader() {
    bookReaderOverlay.classList.remove('active');
    document.body.style.overflow = '';
    currentBook = null;
    currentPageIndex = 0;
}

// Keyboard navigation
function handleKeyboard(e) {
    if (!bookReaderOverlay.classList.contains('active')) return;
    
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
        e.preventDefault();
        goToNextPage();
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        goToPreviousPage();
    } else if (e.key === 'Escape') {
        e.preventDefault();
        closeBookReader();
    }
}

// Animate book spines
function animateBooks() {
    const bookSpines = document.querySelectorAll('.book-spine');
    bookSpines.forEach((spine, index) => {
        spine.style.animationDelay = `${index * 0.1}s`;
    });
}

// Observe cards for fade-in
function observeCards() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    const cards = document.querySelectorAll('.comfort-card');
    cards.forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
}

