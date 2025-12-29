
import React, { useState } from 'react';
// Added missing Link import from react-router-dom to fix reference errors
import { Link } from 'react-router-dom';
import { Heart, Star, Moon, BookOpen, Sparkles, Coffee, ShieldCheck, Sun } from 'lucide-react';
import { GoogleGenAI, Type } from "@google/genai";
import SearchBar from '../components/SearchBar';
import BookCard from '../components/BookCard';
import { BookMetadata } from '../types';
import { CURATED_BOOKS } from '../constants';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const Home = () => {
  const [searchResults, setSearchResults] = useState<BookMetadata[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  
  // Rotating quotes about love and happiness
  const quotes = [
    "Every page you read brings a little more love into your heart.",
    "Books are the quiet friends that never leave your side.",
    "In every story, there's a piece of happiness waiting for you.",
    "Reading is like finding love - it finds you when you least expect it.",
    "The best stories fill your heart with warmth and joy.",
    "Every book is a journey to a happier place.",
    "Love and stories go hand in hand, both make life beautiful.",
    "Open a book and let happiness pour into your day.",
    "Books remind us that love and hope are always possible.",
    "The pages of a good book hold endless love and joy."
  ];
  
  // Get a random quote on component mount
  const [currentQuote] = useState(() => quotes[Math.floor(Math.random() * quotes.length)]);

  const featuredBooks = [
    CURATED_BOOKS.find(b => b.id === 'pride-and-prejudice'),
    CURATED_BOOKS.find(b => b.id === 'the-prophet'),
    CURATED_BOOKS.find(b => b.id === 'jane-eyre'),
    CURATED_BOOKS.find(b => b.id === 'anne-of-green-gables')
  ].filter(Boolean) as BookMetadata[];

  const handleSearch = async (query: string) => {
    setIsSearching(true);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `I am looking for a readable online version of the book "${query}". 
        Please find the title, author, a brief comforting summary, and a direct URL to a readable HTML version (preferably from Project Gutenberg).
        Format the response as a JSON object.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              author: { type: Type.STRING },
              summary: { type: Type.STRING },
              gutenbergHtmlUrl: { type: Type.STRING },
              coverUrl: { type: Type.STRING, description: "A high-quality Unsplash image URL that matches the mood of the book" }
            },
            required: ["title", "author", "summary", "gutenbergHtmlUrl", "coverUrl"]
          }
        },
      });

      // Safely access response.text property (not a method) as per GenAI SDK guidelines
      const responseText = response.text || '';
      
      let data;
      try {
        // Search grounding may sometimes return non-JSON despite the schema, adding safety
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error("Grounding response was not valid JSON:", responseText);
        return;
      }
      
      const newBook: BookMetadata = {
        id: `search-${Date.now()}`,
        title: data.title,
        author: data.author,
        description: data.summary,
        sourceUrl: data.gutenbergHtmlUrl,
        category: "Discovery",
        coverImage: data.coverUrl || 'https://images.unsplash.com/photo-1543004471-240ce4775d3c?q=80&w=600',
        isFavorite: false
      };

      setSearchResults([newBook, ...searchResults].slice(0, 3));
      
      const saved = localStorage.getItem('lumiere_dynamic_books') || '[]';
      localStorage.setItem('lumiere_dynamic_books', JSON.stringify([...JSON.parse(saved), newBook]));

    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8 lg:px-10 py-12 sm:py-16 md:py-20 lg:py-28 flex flex-col items-center gap-20 sm:gap-28 md:gap-32 lg:gap-40">
      {/* Welcome Section */}
      <section className="text-center space-y-12 sm:space-y-16 md:space-y-20 fade-in flex flex-col items-center w-full">
        <div className="space-y-6 sm:space-y-8 md:space-y-10">
          <div className="relative inline-block">
            <div className="absolute inset-0 blur-3xl rounded-full scale-[2] animate-pulse" style={{ background: 'rgba(255, 78, 0, 0.2)' }}></div>
            <Heart className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 mb-4 sm:mb-5 md:mb-6 relative z-10 animate-heartbeat" fill="#ff4e00" style={{ color: '#ff4e00' }} />
          </div>
          <div className="space-y-3 sm:space-y-4">
            <h1 className="serif-font text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-9xl font-black tracking-tighter leading-[0.85] px-2" style={{ color: '#242423' }}>
              <span className="animate-sanctuary-glow" style={{ color: '#ff4e00' }}>Sanctuary</span>
            </h1>
            <div className="flex items-center justify-center gap-2 sm:gap-4 opacity-40">
              <div className="h-[1px] w-4 sm:w-6 md:w-8" style={{ background: '#242423' }}></div>
              <p className="text-xs sm:text-sm font-bold tracking-[0.6em] sm:tracking-[0.8em] uppercase px-2" style={{ color: '#242423' }}>Digital Library Just For You</p>
              <div className="h-[1px] w-4 sm:w-6 md:w-8" style={{ background: '#242423' }}></div>
            </div>
          </div>
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl font-light tracking-[0.05em] italic max-w-2xl mx-auto px-4" style={{ color: '#333533' }}>
            "{currentQuote}"
          </p>
        </div>

        <div className="w-full flex flex-col items-center gap-6 sm:gap-8 px-4">
          <SearchBar onSearch={handleSearch} isLoading={isSearching} />
          <div className="flex items-center gap-2 sm:gap-4 text-[8px] sm:text-[9px] md:text-[10px] uppercase tracking-[0.3em] sm:tracking-[0.4em] md:tracking-[0.5em] font-black text-center px-4" style={{ color: '#333533' }}>
            <Sun className="w-2.5 h-2.5 sm:w-3 sm:h-3 flex-shrink-0" style={{ color: '#fb4c42' }} />
            <span className="break-words">Summon any story from the digital aether</span>
            <Moon className="w-2.5 h-2.5 sm:w-3 sm:h-3 flex-shrink-0" style={{ color: '#ff4e00' }} />
          </div>
        </div>
      </section>

      {/* Discovery Results */}
      {searchResults.length > 0 && (
        <section className="w-full space-y-10 sm:space-y-12 md:space-y-16 animate-in fade-in slide-in-from-bottom-12 duration-1000 px-4">
          <div className="flex items-center justify-between border-b pb-6 sm:pb-8" style={{ borderColor: 'rgba(255, 78, 0, 0.2)' }}>
             <div className="flex items-center gap-3 sm:gap-4 md:gap-5">
                <div className="p-2 sm:p-3 md:p-4 rounded-2xl sm:rounded-3xl shadow-2xl" style={{ background: '#ff4e00', color: '#ffffff' }}>
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" style={{ color: '#ffffff' }} />
                </div>
                <div>
                  <h2 className="serif-font text-2xl sm:text-3xl md:text-4xl font-black" style={{ color: '#242423' }}>New Discoveries</h2>
                  <p className="text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] mt-1" style={{ color: '#fb4c42' }}>Found especially for you</p>
                </div>
             </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 sm:gap-12 md:gap-16">
            {searchResults.map(book => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        </section>
      )}

      {/* Comfort Shortlist */}
      <section className="w-full space-y-10 sm:space-y-12 md:space-y-16 px-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0 border-b pb-6 sm:pb-8" style={{ borderColor: 'rgba(255, 78, 0, 0.2)' }}>
          <div className="flex items-center gap-3 sm:gap-4 md:gap-5">
            <div className="p-2 sm:p-3 md:p-4 text-white rounded-2xl sm:rounded-3xl shadow-xl" style={{ background: '#ff4e00', boxShadow: '0 10px 30px rgba(255, 78, 0, 0.2)' }}>
              <Coffee className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8" style={{ color: '#ffffff' }} />
            </div>
            <div>
              <h2 className="serif-font text-3xl sm:text-4xl md:text-5xl font-black" style={{ color: '#242423' }}>Hand Picked just for you</h2>
              <p className="text-[8px] sm:text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] mt-1" style={{ color: '#333533' }}>Special books chosen with care</p>
            </div>
          </div>
          <Link to="/library" className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.3em] sm:tracking-[0.4em] transition-colors border-b-2 border-transparent pb-1" style={{ color: '#ff4e00' }} onMouseEnter={(e) => { e.currentTarget.style.color = '#242423'; e.currentTarget.style.borderColor = '#242423'; }} onMouseLeave={(e) => { e.currentTarget.style.color = '#ff4e00'; e.currentTarget.style.borderColor = 'transparent'; }}>
            Explore All
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 sm:gap-10 md:gap-12 lg:gap-16">
          {featuredBooks.map(book => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      </section>

      {/* Heart-to-Heart Reminders */}
      <section className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 md:gap-12 px-4">
        {[
          { icon: ShieldCheck, color: '#242423', accent: '#fefcf0', title: 'Your Strength', text: 'You are a masterpiece of resilience, still in progress.' },
          { icon: Moon, color: '#ff4e00', accent: 'rgba(255, 78, 0, 0.1)', title: 'Midnight Muse', text: 'The stars witness your growth every time you turn a page.' },
          { icon: Heart, color: '#fb4c42', accent: 'rgba(251, 76, 66, 0.1)', title: 'Sanctuary', text: 'This space belongs to you. No noise, no haste, just peace.' },
          { icon: Star, color: '#242423', accent: '#f4f9e9', title: 'Bright Spirit', text: 'Your light shines through the words of every story you read.' }
        ].map((item, idx) => (
          <div key={idx} className="group rounded-2xl sm:rounded-[2.5rem] md:rounded-[3rem] p-8 sm:p-12 md:p-16 flex flex-col items-center text-center space-y-6 sm:space-y-8 border transition-all duration-1000 shadow-sm hover:shadow-2xl" style={{ background: '#fefcf0', borderColor: 'rgba(255, 78, 0, 0.2)' }} onMouseEnter={(e) => e.currentTarget.style.borderColor = 'rgba(255, 78, 0, 0.4)'} onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255, 78, 0, 0.2)'}>
            <div className="p-4 sm:p-5 md:p-6 rounded-full transform group-hover:rotate-12 group-hover:scale-125 transition-all duration-700 shadow-sm" style={{ background: item.accent, color: item.color }}>
              <item.icon className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8" />
            </div>
            <div className="space-y-3 sm:space-y-4">
              <h3 className="serif-font text-2xl sm:text-2xl md:text-3xl font-black" style={{ color: '#242423' }}>{item.title}</h3>
              <div className="h-[2px] w-6 mx-auto opacity-40 group-hover:w-12 transition-all duration-700" style={{ background: '#fb4c42' }}></div>
              <p className="text-[10px] sm:text-[11px] leading-relaxed font-black uppercase tracking-[0.08em] sm:tracking-[0.1em] px-2" style={{ color: '#333533' }}>{item.text}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};

export default Home;
