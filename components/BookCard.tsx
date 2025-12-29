
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Play, Book as BookIcon } from 'lucide-react';
import { BookMetadata } from '../types';

interface BookCardProps {
  book: BookMetadata;
}

const BookCard: React.FC<BookCardProps> = ({ book }) => {
  const [imgStatus, setImgStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  return (
    <div className="group relative rounded-[2rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-700 hover:-translate-y-4 border flex flex-col h-full" style={{ background: '#fefcf0', borderColor: 'rgba(255, 78, 0, 0.2)' }}>
      <div className="relative aspect-[2/3] overflow-hidden shadow-inner bg-gradient-to-br from-orange-500 to-red-500" style={{ background: 'linear-gradient(135deg, #ff4e00 0%, #fa4616 100%)', minHeight: '300px' }}>
        {/* Background image if available */}
        {book.coverImage && imgStatus !== 'error' && (
          <img 
            src={book.coverImage} 
            alt={book.title}
            onLoad={() => setImgStatus('loaded')}
            onError={() => setImgStatus('error')}
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-[2000ms] group-hover:scale-125 group-hover:rotate-1 ${imgStatus === 'loaded' ? 'opacity-100' : 'opacity-0'}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            style={{ objectPosition: 'center' }}
          />
        )}

        {/* Always show title and author on cover - overlay on image or as fallback design */}
        <div className={`absolute inset-0 flex flex-col items-center justify-between p-4 md:p-6 lg:p-10 text-center border-[8px] md:border-[12px] border-white/5 m-2 md:m-4 box-border shadow-2xl transition-all duration-500 ${
          imgStatus === 'loaded' && book.coverImage 
            ? 'bg-gradient-to-b from-black/75 via-black/60 to-black/75' 
            : 'bg-gradient-to-br from-orange-500 to-red-500'
        }`}>
          <div className="w-full h-[1px]" style={{ background: 'rgba(255, 255, 255, 0.4)' }}></div>
          <div className="space-y-3 md:space-y-4 lg:space-y-6 flex-1 flex flex-col justify-center w-full px-2">
            {(!book.coverImage || imgStatus === 'error' || imgStatus === 'loading') && (
              <div className="relative inline-block mb-1 md:mb-2">
                <BookIcon className="w-6 h-6 md:w-8 md:h-8 lg:w-10 lg:h-10 text-white mx-auto" />
                <div className="absolute inset-0 blur-xl rounded-full scale-150" style={{ background: 'rgba(255, 255, 255, 0.1)' }}></div>
              </div>
            )}
            <h3 className="serif-font text-xs md:text-sm lg:text-lg font-black text-white leading-tight uppercase tracking-tight line-clamp-3 break-words px-1" style={{ textShadow: '0 2px 10px rgba(0,0,0,0.9)' }}>
              {book.title}
            </h3>
            <div className="flex items-center justify-center gap-2 my-1">
              <div className="w-3 md:w-4 h-[1.5px] md:h-[2px] bg-white"></div>
              <div className="w-1 h-1 bg-white rounded-full"></div>
              <div className="w-3 md:w-4 h-[1.5px] md:h-[2px] bg-white"></div>
            </div>
            <p className="text-[8px] md:text-[9px] lg:text-[10px] italic text-white uppercase tracking-[0.2em] md:tracking-[0.3em] lg:tracking-[0.4em] font-black opacity-95 px-1" style={{ textShadow: '0 1px 5px rgba(0,0,0,0.9)' }}>
              {book.author}
            </p>
          </div>
          <div className="w-full h-[1px]" style={{ background: 'rgba(255, 255, 255, 0.4)' }}></div>
          
          <div className="absolute left-0 top-0 bottom-0 w-4 md:w-6 bg-gradient-to-r from-black/70 to-transparent pointer-events-none"></div>
        </div>
        
        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-all duration-700 flex flex-col items-center justify-center p-6 backdrop-blur-md">
          <Link 
            to={`/book/${book.id}`}
            className="text-white p-6 rounded-full transform translate-y-8 group-hover:translate-y-0 transition-all duration-700 hover:scale-110 active:scale-90"
            style={{ background: '#ff4e00', boxShadow: '0 20px 40px rgba(255, 78, 0, 0.4)' }}
            onMouseEnter={(e) => e.currentTarget.style.background = '#ff2414'}
            onMouseLeave={(e) => e.currentTarget.style.background = '#ff4e00'}
          >
            <Play fill="currentColor" className="w-8 h-8 ml-1" />
          </Link>
          <span className="mt-6 text-[11px] text-white uppercase tracking-[0.6em] font-black opacity-0 group-hover:opacity-100 transition-all duration-1000 delay-200">
            Open Chapter
          </span>
        </div>
        
        {book.isFavorite && (
          <div className="absolute top-6 right-6 z-10 scale-150" style={{ filter: 'drop-shadow(0 5px 15px rgba(255, 78, 0, 0.5))' }}>
            <Heart className="w-4 h-4 text-white animate-pulse" fill="white" />
          </div>
        )}
      </div>
      
      <div className="p-8 border-t mt-auto" style={{ background: '#fefcf0', borderColor: 'rgba(255, 78, 0, 0.15)' }}>
        <h3 className="serif-font text-base font-black truncate mb-2" style={{ color: '#242423' }} title={book.title}>
          {book.title}
        </h3>
        <p className="text-[11px] font-black truncate uppercase tracking-[0.2em]" style={{ color: '#333533' }}>{book.author}</p>
        <div className="mt-4 flex items-center justify-between">
           <span className="text-[9px] px-4 py-1.5 rounded-full uppercase tracking-[0.3em] font-black border" style={{ background: 'rgba(255, 78, 0, 0.1)', color: '#ff4e00', borderColor: 'rgba(255, 78, 0, 0.2)' }}>
            {book.category}
          </span>
        </div>
      </div>
    </div>
  );
};

export default BookCard;
