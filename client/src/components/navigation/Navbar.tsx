import React, { useState, useRef, useEffect } from 'react';
import { Country, ViewMode } from '../../types';

interface NavbarProps {
  viewMode: ViewMode;
  countries: Country[];
  selectedCountry: Country | null;
  onSelectCountry: (country: Country) => void;
  onNavigateWorld: () => void;
  onNavigateExplore: () => void;
  onNavigateJourney: () => void;
  onOpenAbout: () => void;
  currentUser: { name: string; email: string } | null;
  onOpenAuth: () => void;
}

// Crisp Vector SVG Flag Icon Renderer
export const FlagIcon: React.FC<{ code: string; className?: string }> = ({ code, className = 'w-4 h-3' }) => {
  switch (code) {
    case 'JP':
      return (
        <svg className={`${className} rounded-sm shadow-sm border border-white/20`} viewBox="0 0 900 600">
          <rect width="900" height="600" fill="#ffffff" />
          <circle cx="450" cy="300" r="180" fill="#bc002d" />
        </svg>
      );
    case 'GB-SCT':
      return (
        <svg className={`${className} rounded-sm shadow-sm border border-white/20`} viewBox="0 0 600 360">
          <rect width="600" height="360" fill="#0065bd" />
          <path d="M0 0 L600 360 M600 0 L0 360" stroke="#ffffff" strokeWidth="60" />
        </svg>
      );
    case 'IT':
      return (
        <svg className={`${className} rounded-sm shadow-sm border border-white/20`} viewBox="0 0 1500 1000">
          <rect width="500" height="1000" fill="#009246" />
          <rect x="500" width="500" height="1000" fill="#ffffff" />
          <rect x="1000" width="500" height="1000" fill="#ce2b37" />
        </svg>
      );
    case 'CH':
      return (
        <svg className={`${className} rounded-sm shadow-sm border border-white/20`} viewBox="0 0 32 32">
          <rect width="32" height="32" fill="#da291c" />
          <path d="M13 6 h6 v7 h7 v6 h-7 v7 h-6 v-7 h-7 v-6 h7 z" fill="#ffffff" />
        </svg>
      );
    case 'IN':
      return (
        <svg className={`${className} rounded-sm shadow-sm border border-white/20`} viewBox="0 0 900 600">
          <rect width="900" height="200" fill="#ff9933" />
          <rect y="200" width="900" height="200" fill="#ffffff" />
          <rect y="400" width="900" height="200" fill="#138808" />
          <circle cx="450" cy="300" r="80" fill="none" stroke="#000080" strokeWidth="12" />
        </svg>
      );
    default:
      return <span className="text-xs">🌐</span>;
  }
};

export const Navbar: React.FC<NavbarProps> = ({
  viewMode,
  countries,
  selectedCountry,
  onSelectCountry,
  onNavigateWorld,
  onNavigateExplore,
  onNavigateJourney,
  onOpenAbout,
  currentUser,
  onOpenAuth,
}) => {
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null!);

  // Close dropdown on click outside or Escape key
  useEffect(() => {
    if (!countryDropdownOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setCountryDropdownOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCountryDropdownOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [countryDropdownOpen]);

  useEffect(() => {
    setCountryDropdownOpen(false);
  }, [viewMode]);

  const navCountryLabel = selectedCountry
    ? selectedCountry.name
    : 'Country';

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-2 py-2.5 sm:px-6 sm:py-4 md:px-8 md:py-6 flex items-center justify-between pointer-events-none gap-1 sm:gap-2">
      {/* Brand Logo */}
      <button
        onClick={onNavigateWorld}
        className="pointer-events-auto flex items-center gap-1.5 sm:gap-3 group shrink-0"
      >
        <span className="w-6 h-6 sm:w-8 sm:h-8 rounded-full border border-sky-400/40 bg-sky-500/10 flex items-center justify-center text-sky-400 font-mono text-[10px] sm:text-xs font-bold group-hover:border-sky-400 group-hover:scale-105 transition-all">
          P
        </span>
        <span className="text-xs sm:text-lg md:text-xl font-display font-extrabold tracking-wider text-white group-hover:text-sky-300 transition-colors">
          PORTAL
        </span>
      </button>

      {/* Unified Responsive Pill Navigation: World | Country ▾ | Journey | About */}
      <nav className="pointer-events-auto flex items-center gap-0.5 sm:gap-1.5 glass-panel px-1.5 py-0.5 sm:px-5 sm:py-2 rounded-full border border-white/10 shadow-2xl">
        {/* WORLD Link */}
        <button
          onClick={onNavigateWorld}
          className={`px-1.5 py-0.5 sm:px-4 sm:py-1.5 rounded-full text-[9.5px] xs:text-[10.5px] sm:text-xs font-semibold tracking-wide transition-all ${
            viewMode === 'WORLD' && !selectedCountry
              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          World
        </button>

        {/* COUNTRY ▾ Link */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
            className={`px-1.5 py-0.5 sm:px-4 sm:py-1.5 rounded-full text-[9.5px] xs:text-[10.5px] sm:text-xs font-semibold tracking-wide transition-all flex items-center gap-1 sm:gap-2.5 ${
              selectedCountry || viewMode === 'COUNTRY' || viewMode === 'LANDMARK' || viewMode === 'ARRIVAL'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            {selectedCountry && <FlagIcon code={selectedCountry.code} className="w-3.5 h-2.5 sm:w-4 sm:h-3" />}
            <span className="truncate max-w-[50px] xs:max-w-[70px] sm:max-w-none">{navCountryLabel}</span>
            <span className="text-[7.5px] sm:text-[9px] text-sky-400">▼</span>
          </button>

          {/* Country Dropdown Menu */}
          {countryDropdownOpen && (
            <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0 w-48 sm:w-52 glass-panel rounded-2xl p-2 border border-white/15 shadow-2xl space-y-1 z-50 backdrop-blur-xl bg-[#080d1a]/95">
              <div className="px-3 py-1.5 text-[10px] sm:text-[11px] font-sans text-slate-400 border-b border-white/10 mb-1 font-semibold tracking-wide">
                Explore the World
              </div>
              {countries.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    onSelectCountry(c);
                    setCountryDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium tracking-wide flex items-center gap-2.5 transition-colors ${
                    selectedCountry?.id === c.id
                      ? 'bg-sky-500/30 text-white border border-sky-400/30 font-semibold'
                      : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <FlagIcon code={c.code} />
                  <span>{c.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* JOURNEY Link */}
        <button
          onClick={onNavigateJourney}
          className={`px-1.5 py-0.5 sm:px-4 sm:py-1.5 rounded-full text-[9.5px] xs:text-[10.5px] sm:text-xs font-semibold tracking-wide transition-all ${
            viewMode === 'JOURNEY'
              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          Journey
        </button>

        {/* ABOUT Link */}
        <button
          onClick={onOpenAbout}
          className="px-1.5 py-0.5 sm:px-4 sm:py-1.5 rounded-full text-[9.5px] xs:text-[10.5px] sm:text-xs font-semibold tracking-wide text-slate-300 hover:text-white hover:bg-white/5 transition-all"
        >
          About
        </button>
      </nav>

      {/* Right User Auth */}
      <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          onClick={onOpenAuth}
          className="glass-panel px-2 py-1 sm:px-4 sm:py-2 rounded-full text-[9.5px] xs:text-[10.5px] sm:text-xs font-semibold tracking-wide text-slate-200 hover:text-white border border-white/10 hover:border-sky-400/50 transition-all flex items-center gap-1 sm:gap-2"
        >
          <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-sky-400" />
          <span className="truncate max-w-[50px] xs:max-w-[70px] sm:max-w-none">{currentUser ? currentUser.name : 'Sign In'}</span>
        </button>
      </div>
    </header>
  );
};
