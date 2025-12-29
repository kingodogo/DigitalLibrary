
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Heart, Library, Home } from 'lucide-react';
import { COLORS } from '../constants';

const FlowerMotif = ({ color }: { color: string }) => (
  <svg className="absolute opacity-10 pointer-events-none transition-all duration-1000" width="120" height="120" viewBox="0 0 100 100" fill={color}>
    <path d="M50 0C55 20 75 30 50 50C25 30 45 20 50 0Z" />
    <path d="M100 50C80 55 70 75 50 50C70 25 80 45 100 50Z" />
    <path d="M50 100C45 80 25 70 50 50C75 70 55 80 50 100Z" />
    <path d="M0 50C20 45 30 25 50 50C30 75 20 55 0 50Z" />
    <circle cx="50" cy="50" r="5" fill="white" />
  </svg>
);

const FallingFlower = ({ delay, left, duration, size, color, rotation }: { delay: number; left: string; duration: number; size: number; color: string; rotation: number }) => (
  <div 
    className="absolute pointer-events-none opacity-0 z-0"
    style={{ 
      left, 
      animation: `fallDrift ${duration}s linear ${delay}s infinite`,
      transform: `rotate(${rotation}deg)`,
    }}
  >
    <svg 
      style={{ 
        width: `${size}px`,
        height: `${size}px`,
        animation: `petalSway ${duration/3}s ease-in-out infinite alternate`,
      }}
      viewBox="0 0 100 100" 
      fill={color}
    >
      {/* Simple flower - just petals */}
      <circle cx="50" cy="50" r="6" fill={color} opacity="0.7" />
      <path d="M50 0C55 20 75 30 50 50C25 30 45 20 50 0Z" fill={color} opacity="0.5" />
      <path d="M100 50C80 55 70 75 50 50C70 25 80 45 100 50Z" fill={color} opacity="0.5" />
      <path d="M50 100C45 80 25 70 50 50C75 70 55 80 50 100Z" fill={color} opacity="0.5" />
      <path d="M0 50C20 45 30 25 50 50C30 75 20 55 0 50Z" fill={color} opacity="0.5" />
    </svg>
  </div>
);

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen relative flex flex-col transition-colors duration-500 overflow-hidden" style={{ background: 'linear-gradient(135deg, #fefcf0 0%, #fcfcfd 50%, #f2e9e4 100%)', color: '#242423' }}>
      {/* Animated Falling Flowers Background - More flowers, simpler design */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        {Array.from({ length: 40 }).map((_, i) => (
          <FallingFlower 
            key={`flower-${i}`}
            left={`${Math.random() * 100}%`} 
            delay={Math.random() * 25} 
            duration={15 + Math.random() * 20} 
            size={15 + Math.random() * 20}
            color={i % 3 === 0 ? '#ff4e00' : i % 3 === 1 ? '#fb4c42' : '#ff2414'}
            rotation={Math.random() * 360}
          />
        ))}
      </div>

      {/* Static Background Decor (reduced for mobile) */}
      <div className="hidden md:block fixed top-20 left-10 scale-150 rotate-12">
        <FlowerMotif color="#ff4e00" />
      </div>
      <div className="hidden lg:block fixed top-1/2 -right-10 opacity-20 rotate-45">
        <FlowerMotif color="#fb4c42" />
      </div>
      <div className="hidden md:block fixed bottom-20 left-1/4 opacity-10 -rotate-12">
        <FlowerMotif color="#ff2414" />
      </div>
      <div className="hidden lg:block fixed bottom-10 right-10 scale-125 rotate-180">
        <FlowerMotif color="#f71735" />
      </div>

      <nav className="sticky top-0 z-50 backdrop-blur-xl border-b px-4 md:px-8 py-4 md:py-6 flex items-center justify-between shadow-sm" style={{ background: 'rgba(252, 252, 253, 0.8)', borderColor: 'rgba(255, 78, 0, 0.2)' }}>
        <Link to="/" className="flex items-center gap-2 md:gap-4 group">
          <div className="relative">
            <Heart className="w-5 h-5 md:w-6 md:h-6 group-hover:scale-125 transition-transform duration-500" fill="#ff4e00" style={{ color: '#ff4e00' }} />
            <div className="absolute inset-0 blur-xl rounded-full animate-pulse" style={{ background: 'rgba(255, 78, 0, 0.3)' }}></div>
          </div>
          <div className="flex flex-col -space-y-1">
            <span className="serif-font text-xl md:text-2xl lg:text-3xl font-black tracking-tighter" style={{ color: '#242423' }}>Sanctuary</span>
            <span className="text-[7px] md:text-[8px] uppercase tracking-[0.4em] md:tracking-[0.6em] font-black hidden sm:block" style={{ color: '#fb4c42' }}>Your Digital Library ❤️</span>
          </div>
        </Link>
        
        <div className="flex gap-4 md:gap-8 lg:gap-12 items-center">
          <Link to="/" className={`flex items-center gap-1.5 md:gap-2 transition-all group ${isActive('/') ? '' : ''}`} style={{ color: isActive('/') ? '#ff4e00' : '#333533' }} onMouseEnter={(e) => { if (!isActive('/')) e.currentTarget.style.color = '#242423'; }} onMouseLeave={(e) => { if (!isActive('/')) e.currentTarget.style.color = '#333533'; }}>
            <Home className="w-3.5 h-3.5 md:w-4 md:h-4 group-hover:scale-110 transition-transform" />
            <span className={`text-[9px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.3em] font-black ${isActive('/') ? 'opacity-100' : 'opacity-60'}`}>Home</span>
          </Link>
          <Link to="/library" className={`flex items-center gap-1.5 md:gap-2 transition-all group ${isActive('/library') ? '' : ''}`} style={{ color: isActive('/library') ? '#ff4e00' : '#333533' }} onMouseEnter={(e) => { if (!isActive('/library')) e.currentTarget.style.color = '#242423'; }} onMouseLeave={(e) => { if (!isActive('/library')) e.currentTarget.style.color = '#333533'; }}>
            <Library className="w-3.5 h-3.5 md:w-4 md:h-4 group-hover:scale-110 transition-transform" />
            <span className={`text-[9px] md:text-[10px] uppercase tracking-[0.2em] md:tracking-[0.3em] font-black ${isActive('/library') ? 'opacity-100' : 'opacity-60'}`}>My Space</span>
          </Link>
        </div>
      </nav>

      <main className="flex-grow flex flex-col relative z-10">
        {children}
      </main>

      <footer className="py-12 md:py-20 lg:py-24 border-t backdrop-blur-sm flex flex-col items-center gap-4 md:gap-6 px-4" style={{ background: 'rgba(252, 252, 253, 0.5)', borderColor: 'rgba(255, 78, 0, 0.2)' }}>
        <div className="flex items-center gap-2 md:gap-4">
          <div className="h-[1px] w-6 md:w-12" style={{ background: 'rgba(255, 78, 0, 0.2)' }}></div>
          <div className="flex items-center gap-2 md:gap-3">
            <Heart className="w-3.5 h-3.5 md:w-4 md:h-4" fill="#ff4e00" style={{ color: '#ff4e00' }} />
            <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.3em] md:tracking-[0.5em]" style={{ color: '#242423' }}>Made with Love</span>
            <Heart className="w-3.5 h-3.5 md:w-4 md:h-4" fill="#ff4e00" style={{ color: '#ff4e00' }} />
          </div>
          <div className="h-[1px] w-6 md:w-12" style={{ background: 'rgba(255, 78, 0, 0.2)' }}></div>
        </div>
        <p className="text-xs md:text-sm font-light italic max-w-lg text-center leading-relaxed px-4" style={{ color: '#333533' }}>
          "A book is a heart that only beats when you read it."
        </p>
      </footer>
    </div>
  );
};

export default Layout;
