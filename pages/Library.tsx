
import React, { useState, useEffect, useMemo } from 'react';
import { CURATED_BOOKS } from '../constants';
import BookCard from '../components/BookCard';
import { BookOpen, Bookmark, Heart, Search, ChevronDown, Filter } from 'lucide-react';
import { ReadingProgress, BookMetadata } from '../types';

const Library = () => {
  const [continueReading, setContinueReading] = useState<ReadingProgress[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'author' | 'category'>('title');
  const [allBooks, setAllBooks] = useState<BookMetadata[]>(CURATED_BOOKS);

  useEffect(() => {
    const saved = localStorage.getItem('lumiere_progress');
    if (saved) {
      setContinueReading(JSON.parse(saved));
    }

    // Load dynamic books from search
    const savedDynamic = localStorage.getItem('lumiere_dynamic_books');
    if (savedDynamic) {
      const dynamicBooks: BookMetadata[] = JSON.parse(savedDynamic);
      setAllBooks([...CURATED_BOOKS, ...dynamicBooks]);
    }
  }, []);

  const continueReadingBooks = allBooks.filter(b => 
    continueReading.some(p => p.bookId === b.id)
  );

  const filteredAndSortedBooks = useMemo(() => {
    let results = [...allBooks];

    // Search filtering
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      results = results.filter(book => 
        book.title.toLowerCase().includes(lowerSearch) ||
        book.author.toLowerCase().includes(lowerSearch) ||
        book.category.toLowerCase().includes(lowerSearch)
      );
    }

    // Sorting
    results.sort((a, b) => {
      const valA = a[sortBy].toLowerCase();
      const valB = b[sortBy].toLowerCase();
      if (valA < valB) return -1;
      if (valA > valB) return 1;
      return 0;
    });

    return results;
  }, [searchTerm, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 py-12 sm:py-16 md:py-20 space-y-16 sm:space-y-20 md:space-y-24 fade-in">
      <header className="space-y-6 sm:space-y-8 md:space-y-10">
        <div className="space-y-3 sm:space-y-4">
          <h1 className="serif-font text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tighter" style={{ color: '#242423' }}>Your Library</h1>
        </div>

        {/* Search and Sort Controls */}
        <div className="flex flex-col md:flex-row gap-4 sm:gap-6 items-stretch md:items-center p-4 sm:p-6 md:p-8 rounded-2xl sm:rounded-[2.5rem] md:rounded-[3rem] border shadow-sm" style={{ background: '#fefcf0', borderColor: 'rgba(255, 78, 0, 0.2)' }}>
          <div className="relative flex-grow">
            <Search className="absolute left-4 sm:left-6 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" style={{ color: '#333533' }} />
            <input 
              type="text"
              placeholder="Search by title, author, or vibe..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 sm:pl-14 md:pl-16 pr-4 sm:pr-6 py-3 sm:py-4 md:py-5 border border-transparent focus:ring-0 rounded-2xl sm:rounded-3xl text-xs sm:text-sm font-bold transition-all outline-none"
              style={{ background: '#f4f9e9', color: '#242423' }}
              onFocus={(e) => e.currentTarget.style.borderColor = 'rgba(255, 78, 0, 0.3)'}
              onBlur={(e) => e.currentTarget.style.borderColor = 'transparent'}
            />
          </div>
          
          <div className="flex items-center gap-2 sm:gap-3 md:gap-4 px-4 sm:px-6 md:px-8 py-3 sm:py-4 rounded-2xl sm:rounded-3xl border border-transparent" style={{ background: '#f4f9e9' }}>
            <Filter className="w-4 h-4 sm:w-5 sm:h-5" style={{ color: '#ff4e00' }} />
            <span className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.3em] font-black" style={{ color: '#333533' }}>Sort By:</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent text-[10px] sm:text-xs font-black outline-none cursor-pointer pr-2 sm:pr-4 uppercase tracking-wider sm:tracking-widest"
              style={{ color: '#242423' }}
            >
              <option value="title">Title</option>
              <option value="author">Author</option>
              <option value="category">Category</option>
            </select>
          </div>
        </div>
      </header>

      {/* Continue Reading */}
      {!searchTerm && continueReadingBooks.length > 0 && (
        <section className="space-y-6 sm:space-y-8 md:space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="flex items-center gap-2 sm:gap-3">
            <Bookmark className="w-5 h-5 sm:w-6 sm:h-6" fill="currentColor" style={{ color: '#ff4e00' }} />
            <h2 className="serif-font text-2xl sm:text-2xl md:text-3xl font-black" style={{ color: '#242423' }}>Keep Going</h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 md:gap-8 lg:gap-10">
            {continueReadingBooks.map(book => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </section>
      )}

      {/* Main Results */}
      <section className="space-y-8 sm:space-y-10 md:space-y-12">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-0 border-b pb-4 sm:pb-6" style={{ borderColor: 'rgba(255, 78, 0, 0.2)' }}>
          <div className="flex items-center gap-2 sm:gap-3">
            <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" style={{ color: '#ff4e00' }} />
            <h2 className="serif-font text-2xl sm:text-2xl md:text-3xl font-black" style={{ color: '#242423' }}>
              {searchTerm ? `Search Results` : 'The Collection'}
            </h2>
          </div>
          <div className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em]" style={{ color: '#333533' }}>
            {filteredAndSortedBooks.length} Volumes
          </div>
        </div>
        
        {filteredAndSortedBooks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 md:gap-8 lg:gap-10">
            {filteredAndSortedBooks.map(book => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        ) : (
          <div className="py-32 text-center space-y-6 opacity-40">
            <div className="relative inline-block">
               <Heart className="w-16 h-16 mx-auto" style={{ color: '#ff4e00' }} />
               <div className="absolute inset-0 blur-2xl rounded-full" style={{ background: 'rgba(255, 78, 0, 0.2)' }}></div>
            </div>
            <p className="serif-font italic text-2xl" style={{ color: '#242423' }}>"That story has yet to be discovered."</p>
            <button 
              onClick={() => setSearchTerm('')}
              className="text-[10px] uppercase tracking-[0.5em] font-black transition-colors underline"
              style={{ color: '#ff4e00' }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#242423'}
              onMouseLeave={(e) => e.currentTarget.style.color = '#ff4e00'}
            >
              Return Home
            </button>
          </div>
        )}
      </section>
    </div>
  );
};

export default Library;
