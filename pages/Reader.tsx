
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Settings, Type, Moon, Sun, Coffee, ChevronUp, ChevronDown, Heart, BookOpen } from 'lucide-react';
import { CURATED_BOOKS } from '../constants';
import { Theme, ReadingProgress, BookMetadata } from '../types';

const FallingPetal = ({ delay, left, duration, size, color }: { delay: number; left: string; duration: number; size: number; color: string }) => (
  <div 
    className="absolute pointer-events-none opacity-0 z-0"
    style={{ 
      left, 
      animation: `fallDrift ${duration}s linear ${delay}s infinite`,
    }}
  >
    <svg 
      style={{ 
        width: `${size}px`,
        height: `${size}px`,
        animation: `petalSway ${duration/3}s ease-in-out infinite alternate`,
      }}
      viewBox="0 0 24 24" 
      fill={color}
    >
      {/* Teardrop Petal Shape */}
      <path d="M12 2C12 2 6 10 6 16C6 19.3137 8.68629 22 12 22C15.3137 22 18 19.3137 18 16C18 10 12 2 12 2Z" className="opacity-40" />
    </svg>
  </div>
);

const FloatingHeart = ({ delay, left, duration, color }: { delay: number; left: string; duration: number; color: string }) => (
  <div 
    className="absolute pointer-events-none opacity-0 z-0"
    style={{ 
      left, 
      bottom: '-50px',
      animation: `floatUp ${duration}s ease-in ${delay}s infinite`,
    }}
  >
    <Heart 
      className="animate-pulse" 
      fill={color}
      style={{ 
        color,
        width: `${Math.random() * 15 + 10}px`,
        height: `${Math.random() * 15 + 10}px`,
        opacity: 0.2,
        animationDuration: `${3 + Math.random() * 2}s`
      }}
    />
  </div>
);

const Reader = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  
  const [book, setBook] = useState<BookMetadata | null>(null);
  const [theme, setTheme] = useState<Theme>('light');
  const [fontSize, setFontSize] = useState(20);
  const [showSettings, setShowSettings] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => {
    let foundBook = CURATED_BOOKS.find(b => b.id === id);
    if (!foundBook) {
      const saved = localStorage.getItem('lumiere_dynamic_books');
      if (saved) {
        const dynamicBooks: BookMetadata[] = JSON.parse(saved);
        foundBook = dynamicBooks.find(b => b.id === id);
      }
    }

    if (!foundBook) {
      navigate('/library');
      return;
    }
    setBook(foundBook);

    // Add book to library if it's from search (not in CURATED_BOOKS)
    const isFromSearch = !CURATED_BOOKS.find(b => b.id === id);
    if (isFromSearch) {
      const saved = localStorage.getItem('lumiere_dynamic_books') || '[]';
      const dynamicBooks: BookMetadata[] = JSON.parse(saved);
      if (!dynamicBooks.find(b => b.id === id)) {
        dynamicBooks.push(foundBook);
        localStorage.setItem('lumiere_dynamic_books', JSON.stringify(dynamicBooks));
      }
    }

    const savedSettings = localStorage.getItem('lumiere_settings');
    if (savedSettings) {
      const { theme: t, fontSize: f } = JSON.parse(savedSettings);
      setTheme(t || 'light');
      setFontSize(f || 20);
    }
  }, [id, navigate]);

  const handlePageTurn = (direction: 'next' | 'prev') => {
    if (!iframeRef.current) return;
    
    const viewportHeight = iframeRef.current.clientHeight;
    const nextPage = direction === 'next' ? page + 1 : Math.max(0, page - 1);
    const newScroll = nextPage * viewportHeight;
    
    iframeRef.current.contentWindow?.scrollTo({
      top: newScroll,
      behavior: 'smooth'
    });

    setPage(nextPage);

    const saved = localStorage.getItem('lumiere_progress');
    let progressList: ReadingProgress[] = saved ? JSON.parse(saved) : [];
    const existing = progressList.find(p => p.bookId === id);
    if (existing) {
      existing.scrollPosition = newScroll;
      existing.lastRead = Date.now();
    } else {
      progressList.push({ bookId: id!, scrollPosition: newScroll, lastRead: Date.now() });
    }
    localStorage.setItem('lumiere_progress', JSON.stringify(progressList));
  };

  // Auto-save scroll position as user reads
  useEffect(() => {
    if (!iframeRef.current || !book || !id) return;

    let scrollTimeout: NodeJS.Timeout;
    
    const handleScroll = () => {
      // Debounce scroll events
      clearTimeout(scrollTimeout);
      scrollTimeout = setTimeout(() => {
        try {
          const scrollY = iframeRef.current?.contentWindow?.scrollY || 
                         iframeRef.current?.contentWindow?.pageYOffset || 0;
          
          if (scrollY > 0) {
            const saved = localStorage.getItem('lumiere_progress');
            let progressList: ReadingProgress[] = saved ? JSON.parse(saved) : [];
            const existing = progressList.find(p => p.bookId === id);
            
            if (existing) {
              existing.scrollPosition = scrollY;
              existing.lastRead = Date.now();
            } else {
              progressList.push({ bookId: id, scrollPosition: scrollY, lastRead: Date.now() });
            }
            localStorage.setItem('lumiere_progress', JSON.stringify(progressList));
            
            // Update page number based on scroll
            const viewportHeight = iframeRef.current?.clientHeight || window.innerHeight;
            setPage(Math.round(scrollY / viewportHeight));
          }
        } catch (e) {
          // Cross-origin restriction - can't access scroll position
          console.log('Cannot access scroll position due to cross-origin restrictions');
        }
      }, 300);
    };

    const iframeWindow = iframeRef.current.contentWindow;
    const iframeDoc = iframeRef.current.contentDocument;
    
    if (iframeWindow) {
      // Try to attach scroll listener
      try {
        if (iframeDoc) {
          iframeDoc.addEventListener('scroll', handleScroll, { passive: true });
        }
        iframeWindow.addEventListener('scroll', handleScroll, { passive: true });
      } catch (e) {
        // Cross-origin - use polling as fallback
        const pollInterval = setInterval(() => {
          try {
            const scrollY = iframeWindow.scrollY || iframeWindow.pageYOffset || 0;
            if (scrollY > 0) {
              const saved = localStorage.getItem('lumiere_progress');
              let progressList: ReadingProgress[] = saved ? JSON.parse(saved) : [];
              const existing = progressList.find(p => p.bookId === id);
              
              if (existing) {
                if (Math.abs(existing.scrollPosition - scrollY) > 50) {
                  existing.scrollPosition = scrollY;
                  existing.lastRead = Date.now();
                  localStorage.setItem('lumiere_progress', JSON.stringify(progressList));
                  
                  const viewportHeight = iframeRef.current?.clientHeight || window.innerHeight;
                  setPage(Math.round(scrollY / viewportHeight));
                }
              } else {
                progressList.push({ bookId: id, scrollPosition: scrollY, lastRead: Date.now() });
                localStorage.setItem('lumiere_progress', JSON.stringify(progressList));
              }
            }
          } catch (err) {
            clearInterval(pollInterval);
          }
        }, 1000);
        
        return () => {
          clearInterval(pollInterval);
          clearTimeout(scrollTimeout);
        };
      }
      
      return () => {
        clearTimeout(scrollTimeout);
        try {
          if (iframeDoc) {
            iframeDoc.removeEventListener('scroll', handleScroll);
          }
          iframeWindow.removeEventListener('scroll', handleScroll);
        } catch (e) {
          // Ignore cleanup errors
        }
      };
    }
  }, [book, id, page]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['PageDown', ' ', 'ArrowRight', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        handlePageTurn('next');
      } else if (['PageUp', 'ArrowLeft', 'ArrowUp'].includes(e.key)) {
        e.preventDefault();
        handlePageTurn('prev');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [page]);

  if (!book && !loading) return null;

  const atmospheres = {
    light: {
      bg: '#fefcf0',
      page: '#ffffff',
      filter: 'none',
      overlay: 'transparent',
      blend: 'normal',
      accent: '#ff4e00',
      petal: '#fb4c42'
    },
    dark: {
      bg: '#242423',
      page: '#333533',
      filter: 'invert(0.9) hue-rotate(180deg) brightness(0.8) contrast(1.1)',
      overlay: 'rgba(255, 78, 0, 0.1)',
      blend: 'hard-light',
      accent: '#ff4e00',
      petal: '#fa4616'
    },
    sepia: {
      bg: '#f2e9e4',
      page: '#fdfcdc',
      filter: 'sepia(0.5) brightness(0.95) contrast(0.95)',
      overlay: 'rgba(255, 78, 0, 0.1)',
      blend: 'multiply',
      accent: '#ff4e00',
      petal: '#fb4c42'
    }
  };

  const currentAtmosphere = atmospheres[theme];

  return (
    <div className="fixed inset-0 z-[100] transition-colors duration-1000 flex flex-col overflow-hidden" style={{ background: currentAtmosphere.bg }}>
      
      {/* Background Decorations */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Sparing Petals */}
        {Array.from({ length: 12 }).map((_, i) => (
          <FallingPetal 
            key={`petal-${i}`}
            left={`${Math.random() * 100}%`} 
            delay={Math.random() * 15} 
            duration={15 + Math.random() * 10} 
            size={12 + Math.random() * 12}
            color={String(i % 2 === 0 ? currentAtmosphere.accent : currentAtmosphere.petal)}
          />
        ))}
        {/* Sparing Hearts */}
        {Array.from({ length: 8 }).map((_, i) => (
          <FloatingHeart 
            key={`heart-${i}`}
            left={`${Math.random() * 100}%`} 
            delay={Math.random() * 20} 
            duration={20 + Math.random() * 15} 
            color={String(currentAtmosphere.accent)}
          />
        ))}
        <div className="absolute inset-0 pointer-events-none" style={{ boxShadow: 'inset 0 0 250px rgba(255, 78, 0, 0.08)' }}></div>
      </div>

      <header className="px-12 py-6 flex items-center justify-between border-b z-20 backdrop-blur-2xl" style={{ borderColor: 'rgba(255, 78, 0, 0.2)', background: 'rgba(252, 252, 253, 0.4)' }}>
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-4 transition-all group"
          style={{ color: '#242423' }}
          onMouseEnter={(e) => e.currentTarget.style.color = '#ff4e00'}
          onMouseLeave={(e) => e.currentTarget.style.color = '#242423'}
        >
          <ArrowLeft className="w-5 h-5 group-hover:-translate-x-2 transition-transform" />
          <span className="serif-font text-xs font-black uppercase tracking-[0.5em]">DigiLib</span>
        </button>

        <div className="flex flex-col items-center text-center">
          <span className="serif-font text-sm font-black uppercase tracking-widest" style={{ color: '#242423' }}>{book?.title}</span>
          <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.4em] font-black" style={{ color: '#fb4c42' }}>
             <BookOpen className="w-3 h-3" />
             <span>Section {page + 1}</span>
          </div>
        </div>

        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="p-3 rounded-full transition-all group border"
          style={{ borderColor: 'rgba(255, 78, 0, 0.2)' }}
          onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 78, 0, 0.1)'}
          onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
        >
          <Settings className="w-6 h-6 group-hover:rotate-180 transition-transform duration-1000" style={{ color: '#242423' }} />
        </button>
      </header>

      <div className="flex-grow relative flex items-center justify-center p-8 md:p-16 lg:p-20 z-10">
        <div className="relative w-full max-w-5xl h-full rounded-[3rem] overflow-hidden transition-all duration-[1.5s] border flex flex-col" style={{ background: currentAtmosphere.page, boxShadow: '0 100px 200px -50px rgba(0,0,0,0.5)', borderColor: 'rgba(255, 78, 0, 0.2)' }}>
          <div 
            className="absolute inset-0 pointer-events-none z-20 transition-colors duration-[1.5s]"
            style={{ background: currentAtmosphere.overlay, mixBlendMode: currentAtmosphere.blend as any }}
          ></div>
          
          <div className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')] z-10"></div>

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-30 bg-inherit">
              <div className="relative">
                <div className="w-20 h-20 border-[6px] rounded-full animate-spin mb-8 shadow-inner" style={{ borderColor: 'rgba(255, 78, 0, 0.1)', borderTopColor: '#ff4e00' }}></div>
                <Heart className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 animate-pulse" fill="currentColor" style={{ color: '#fb4c42' }} />
              </div>
              <p className="serif-font font-black italic text-base opacity-60 uppercase tracking-[0.8em]" style={{ color: '#ff4e00' }}>Gathering Magic...</p>
            </div>
          )}

          <div className="w-full h-full overflow-hidden flex flex-col relative z-0">
            <iframe 
              ref={iframeRef}
              src={book?.sourceUrl}
              title={book?.title}
              className="w-full h-full border-0 select-none scrolling-touch"
              onLoad={() => {
                setLoading(false);
                // Restore scroll position after iframe loads - try multiple times for cross-origin content
                const restoreScroll = () => {
                  if (!iframeRef.current) return;
                  
                  const savedProgress = localStorage.getItem('lumiere_progress');
                  if (!savedProgress) return;
                  
                  const progressList: ReadingProgress[] = JSON.parse(savedProgress);
                  const progress = progressList.find(p => p.bookId === id);
                  
                  if (progress && progress.scrollPosition) {
                    try {
                      const iframeWindow = iframeRef.current.contentWindow;
                      const iframeDoc = iframeRef.current.contentDocument || iframeWindow?.document;
                      
                      if (iframeWindow && iframeDoc) {
                        // Check if document is ready
                        if (iframeDoc.readyState === 'complete' || iframeDoc.readyState === 'interactive') {
                          iframeWindow.scrollTo({
                            top: progress.scrollPosition,
                            behavior: 'auto'
                          });
                          
                          const viewportHeight = iframeRef.current.clientHeight || window.innerHeight;
                          setPage(Math.round(progress.scrollPosition / viewportHeight));
                        } else {
                          // Wait for document to be ready
                          iframeDoc.addEventListener('DOMContentLoaded', () => {
                            setTimeout(() => {
                              if (iframeWindow) {
                                iframeWindow.scrollTo({
                                  top: progress.scrollPosition,
                                  behavior: 'auto'
                                });
                                const viewportHeight = iframeRef.current?.clientHeight || window.innerHeight;
                                setPage(Math.round(progress.scrollPosition / viewportHeight));
                              }
                            }, 200);
                          });
                        }
                      }
                    } catch (e) {
                      // Cross-origin restriction - try alternative method
                      console.log('Cross-origin iframe, using alternative scroll method');
                      // Try scrolling via postMessage if supported, or use multiple attempts
                      let attempts = 0;
                      const tryScroll = setInterval(() => {
                        attempts++;
                        try {
                          if (iframeRef.current?.contentWindow) {
                            iframeRef.current.contentWindow.scrollTo({
                              top: progress.scrollPosition,
                              behavior: 'auto'
                            });
                            const viewportHeight = iframeRef.current.clientHeight || window.innerHeight;
                            setPage(Math.round(progress.scrollPosition / viewportHeight));
                            clearInterval(tryScroll);
                          }
                        } catch (err) {
                          if (attempts >= 10) {
                            clearInterval(tryScroll);
                          }
                        }
                      }, 300);
                    }
                  }
                };
                
                // Try immediately, then with delays for slow-loading content
                restoreScroll();
                setTimeout(restoreScroll, 500);
                setTimeout(restoreScroll, 1000);
                setTimeout(restoreScroll, 2000);
              }}
              onError={() => setError(true)}
              style={{
                filter: currentAtmosphere.filter,
                backgroundColor: 'transparent',
                fontSize: `${fontSize}px`,
                opacity: loading ? 0 : 1,
                transition: 'opacity 2.5s ease-in-out, filter 1.5s ease-in-out'
              }}
            />
          </div>
        </div>
      </div>

      <footer className="p-8 flex items-center justify-center gap-8 text-[11px] uppercase tracking-[0.8em] font-black opacity-40 z-20">
        <Heart className="w-5 h-5 animate-pulse" fill="currentColor" style={{ color: '#ff4e00' }} />
        <span style={{ color: '#242423' }}>DigiLib by Kingo</span>
        <div className="w-2 h-2 rounded-full shadow-lg" style={{ background: '#fb4c42' }}></div>
        <span style={{ color: '#242423' }}>Section {page + 1}</span>
        <Heart className="w-5 h-5 animate-pulse" fill="currentColor" style={{ color: '#ff4e00' }} />
      </footer>

      {showSettings && (
        <div className="fixed top-32 right-12 z-[110] p-12 rounded-[4rem] border w-[420px] animate-in fade-in zoom-in-95 duration-700" style={{ background: '#fefcf0', boxShadow: '0 60px 120px -30px rgba(255, 78, 0, 0.2)', borderColor: 'rgba(255, 78, 0, 0.2)' }}>
           <div className="space-y-12">
            <div className="space-y-6">
              <label className="text-xs uppercase tracking-[0.5em] font-black flex items-center gap-4" style={{ color: '#ff4e00' }}>
                <Sun className="w-5 h-5" />
                Select Mood
              </label>
              <div className="grid grid-cols-3 gap-5">
                {[
                  { id: 'light', icon: Sun, label: 'Noon' },
                  { id: 'sepia', icon: Coffee, label: 'Dusk' },
                  { id: 'dark', icon: Moon, label: 'Night' }
                ].map((t) => (
                  <button 
                    key={t.id}
                    onClick={() => {
                      setTheme(t.id as Theme);
                      localStorage.setItem('lumiere_settings', JSON.stringify({ theme: t.id, fontSize }));
                    }} 
                    className={`p-8 rounded-[2.5rem] border-2 flex flex-col items-center gap-4 transition-all duration-500 ${theme === t.id ? 'scale-110 shadow-2xl' : ''}`}
                    style={theme === t.id ? { borderColor: '#ff4e00', background: 'rgba(255, 78, 0, 0.1)', color: '#ff4e00' } : { borderColor: 'rgba(255, 78, 0, 0.2)', color: '#333533' }}
                    onMouseEnter={(e) => {
                      if (theme !== t.id) {
                        e.currentTarget.style.borderColor = 'rgba(255, 78, 0, 0.4)';
                        e.currentTarget.style.background = 'rgba(252, 252, 253, 0.5)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (theme !== t.id) {
                        e.currentTarget.style.borderColor = 'rgba(255, 78, 0, 0.2)';
                        e.currentTarget.style.background = 'transparent';
                      }
                    }}
                  >
                    <t.icon className="w-6 h-6" />
                    <span className="text-[10px] font-black uppercase tracking-tight">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <label className="text-xs uppercase tracking-[0.5em] font-black flex items-center gap-4" style={{ color: '#ff4e00' }}>
                <Type className="w-5 h-5" />
                Text Size
              </label>
              <div className="flex justify-between items-center rounded-[3rem] p-4 border shadow-inner" style={{ background: '#ffffff', borderColor: 'rgba(255, 78, 0, 0.2)' }}>
                <button 
                  onClick={() => {
                    const next = Math.max(14, fontSize - 2);
                    setFontSize(next);
                    localStorage.setItem('lumiere_settings', JSON.stringify({ theme, fontSize: next }));
                  }} 
                  className="p-5 rounded-full shadow-sm transition-all active:scale-75 group"
                  style={{ background: 'transparent' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#fefcf0'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <ChevronDown className="w-6 h-6 group-hover:opacity-70 transition-opacity" style={{ color: '#242423' }} />
                </button>
                <span className="font-black text-lg serif-font tracking-[0.3em]" style={{ color: '#242423' }}>{fontSize}px</span>
                <button 
                  onClick={() => {
                    const next = Math.min(44, fontSize + 2);
                    setFontSize(next);
                    localStorage.setItem('lumiere_settings', JSON.stringify({ theme, fontSize: next }));
                  }} 
                  className="p-5 rounded-full shadow-sm transition-all active:scale-75 group"
                  style={{ background: 'transparent' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#fefcf0'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <ChevronUp className="w-6 h-6 group-hover:opacity-70 transition-opacity" style={{ color: '#242423' }} />
                </button>
              </div>
            </div>
            
            <button 
              onClick={() => setShowSettings(false)}
              className="w-full py-6 text-white rounded-[3rem] text-xs font-black uppercase tracking-[0.6em] transition-all flex items-center justify-center gap-4 active:scale-95"
              style={{ background: '#242423' }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#ff4e00'}
              onMouseLeave={(e) => e.currentTarget.style.background = '#242423'}
            >
              <Heart className="w-5 h-5" fill="currentColor" />
              Return To Story
            </button>
           </div>
        </div>
      )}

      <style>{`
        iframe::-webkit-scrollbar { display: none; }
        iframe { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 8s linear infinite; }
      `}</style>
    </div>
  );
};

export default Reader;
