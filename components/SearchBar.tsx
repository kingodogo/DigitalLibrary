
import React, { useState } from 'react';
import { Search, Sparkles } from 'lucide-react';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim() && !isLoading) {
      onSearch(query.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl relative group">
      <div className="absolute inset-0 blur-3xl rounded-full scale-95 group-hover:scale-105 transition-transform duration-1000 opacity-50" style={{ background: 'rgba(255, 78, 0, 0.1)' }}></div>
      <div className="relative flex items-center backdrop-blur-3xl border rounded-full p-2 sm:p-3 shadow-sm transition-all focus-within:shadow-2xl focus-within:shadow-[#ff4e00]/20 focus-within:border-[#ff4e00]/60" style={{ background: 'rgba(252, 252, 253, 0.8)', borderColor: 'rgba(255, 78, 0, 0.3)' }}>
        <div className="pl-3 sm:pl-4 md:pl-6" style={{ color: '#ff4e00' }}>
          <Search className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="What story are you longing for tonight?"
          className="flex-grow bg-transparent border-none outline-none px-2 sm:px-4 md:px-6 py-2 sm:py-3 md:py-4 font-bold italic text-sm sm:text-base md:text-lg"
          style={{ color: '#242423' }}
          disabled={isLoading}
        />
        <button
          type="submit"
          disabled={isLoading}
          className="text-white px-4 sm:px-6 md:px-10 py-2 sm:py-3 md:py-4 rounded-full flex items-center gap-1.5 sm:gap-2 md:gap-3 transition-all disabled:shadow-2xl active:scale-95 group/btn"
          style={{ background: isLoading ? '#d3d3d3' : '#ff4e00' }}
          onMouseEnter={(e) => {
            if (!isLoading) e.currentTarget.style.background = '#ff2414';
          }}
          onMouseLeave={(e) => {
            if (!isLoading) e.currentTarget.style.background = '#ff4e00';
          }}
        >
          {isLoading ? (
            <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
          ) : (
            <>
              <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 group-hover/btn:rotate-12 transition-transform" />
              <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] sm:tracking-[0.3em] hidden sm:inline">Summon</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
