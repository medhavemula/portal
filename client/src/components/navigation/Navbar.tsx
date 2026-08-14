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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCountriesOpen, setMobileCountriesOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null!);
  const mobileMenuRef = useRef<HTMLDivElement>(null!);
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null!);

  // Close dropdown on: click outside, Escape key, or any navigation
  // (viewMode change -- e.g. selecting a destination card, hitting back, etc).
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

  // Close the mobile menu on Escape or a click/tap outside it.
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(target) &&
        mobileMenuButtonRef.current &&
        !mobileMenuButtonRef.current.contains(target)
      ) {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleEscape);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    setCountryDropdownOpen(false);
    setMobileMenuOpen(false);
    setMobileCountriesOpen(false);
  }, [viewMode]);

  // Heading text logic:
  // Initial / HOME / WORLD -> COUNTRY
  // Country selected -> COUNTRY NAME (INDIA, JAPAN, SCOTLAND, ITALY, SWITZERLAND)
  const navCountryLabel = selectedCountry
    ? selectedCountry.name.toUpperCase()
    : 'COUNTRY';

  return (
    <header className="fixed top-0 inset-x-0 z-40 px-4 py-4 md:px-8 md:py-6 flex items-center justify-between pointer-events-none">
      {/* Brand Logo (Resets to neutral World view) */}
      <button
        onClick={onNavigateWorld}
        className="pointer-events-auto flex items-center gap-3 group"
      >
        <span className="w-8 h-8 rounded-full border border-sky-400/40 bg-sky-500/10 flex items-center justify-center text-sky-400 font-mono text-xs font-bold group-hover:border-sky-400 group-hover:scale-105 transition-all">
          P
        </span>
        <span className="text-xl font-display font-extrabold tracking-[0.2em] text-white group-hover:text-sky-300 transition-colors">
          PORTAL
        </span>
      </button>

      {/* Navigation Links: World | Country ▾ | Journey | About */}
      <nav className="pointer-events-auto hidden md:flex items-center gap-1.5 glass-panel px-5 py-2 rounded-full border border-white/10 shadow-2xl">
        {/* WORLD Link */}
        <button
          onClick={onNavigateWorld}
          className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
            viewMode === 'WORLD' && !selectedCountry
              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
              : 'text-slate-300 hover:text-white hover:bg-white/5'
          }`}
        >
          World
        </button>

        {/* COUNTRY ▾ Link (Heading dynamically changes to selected country name) */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all flex items-center gap-2.5 ${
              selectedCountry || viewMode === 'COUNTRY' || viewMode === 'LANDMARK' || viewMode === 'ARRIVAL'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            {selectedCountry && <FlagIcon code={selectedCountry.code} />}
            <span>{navCountryLabel}</span>
            <span className="text-[9px] text-sky-400">▼</span>
          </button>

          {/* Country Dropdown Menu */}
          {countryDropdownOpen && (
            <div className="absolute top-full mt-2 left-0 w-52 glass-panel rounded-2xl p-2 border border-white/15 shadow-2xl space-y-1 z-50 backdrop-blur-xl bg-[#080d1a]/95">
              <div className="px-3 py-1.5 text-[11px] font-sans text-slate-400 border-b border-white/10 mb-1 font-semibold tracking-wide">
                Explore the World
              </div>
              {countries.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    onSelectCountry(c);
                    setCountryDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium tracking-wide flex items-center gap-3 transition-colors ${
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
          className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all ${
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
          className="px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide text-slate-300 hover:text-white hover:bg-white/5 transition-all"
        >
          About
        </button>
      </nav>

      {/* Right User Auth & Menu */}
      <div className="pointer-events-auto flex items-center gap-3">
        <button
          onClick={onOpenAuth}
          className="glass-panel px-4 py-2 rounded-full text-xs font-semibold tracking-wide text-slate-200 hover:text-white border border-white/10 hover:border-sky-400/50 transition-all flex items-center gap-2"
        >
          <span className="w-2 h-2 rounded-full bg-sky-400" />
          <span>{currentUser ? currentUser.name : 'Sign In'}</span>
        </button>

        <button
          ref={mobileMenuButtonRef}
          onClick={() => setMobileMenuOpen((open) => !open)}
          className="glass-panel p-2.5 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-all md:hidden"
          aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
            </svg>
          )}
        </button>
      </div>

      {/* MOBILE NAV MENU (WORLD | COUNTRY | JOURNEY | ABOUT) */}
      {mobileMenuOpen && (
        <div
          ref={mobileMenuRef}
          className="pointer-events-auto md:hidden fixed top-[76px] right-4 left-4 z-40 glass-panel rounded-3xl border border-white/15 shadow-2xl p-3 space-y-1 max-h-[75vh] overflow-y-auto"
        >
          <button
            onClick={() => {
              onNavigateWorld();
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-semibold tracking-wide transition-colors ${
              viewMode === 'WORLD' && !selectedCountry
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            World
          </button>

          {/* COUNTRY (expandable sub-list) */}
          <div>
            <button
              onClick={() => setMobileCountriesOpen((open) => !open)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl text-xs font-semibold tracking-wide transition-colors ${
                selectedCountry || viewMode === 'COUNTRY' || viewMode === 'LANDMARK' || viewMode === 'ARRIVAL'
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
              aria-expanded={mobileCountriesOpen}
            >
              <span className="flex items-center gap-2.5">
                {selectedCountry && <FlagIcon code={selectedCountry.code} />}
                <span>{navCountryLabel}</span>
              </span>
              <span className={`text-[9px] text-sky-400 transition-transform ${mobileCountriesOpen ? 'rotate-180' : ''}`}>▼</span>
            </button>

            {mobileCountriesOpen && (
              <div className="mt-1 pl-2 space-y-1">
                {countries.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      onSelectCountry(c);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-medium tracking-wide flex items-center gap-3 transition-colors ${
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

          <button
            onClick={() => {
              onNavigateJourney();
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-4 py-3 rounded-2xl text-xs font-semibold tracking-wide transition-colors ${
              viewMode === 'JOURNEY'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-400/30'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
            }`}
          >
            Journey
          </button>

          <button
            onClick={() => {
              onOpenAbout();
              setMobileMenuOpen(false);
            }}
            className="w-full text-left px-4 py-3 rounded-2xl text-xs font-semibold tracking-wide text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            About
          </button>

          <div className="pt-1 border-t border-white/10 mt-1">
            <button
              onClick={() => {
                onOpenAuth();
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-4 py-3 rounded-2xl text-xs font-semibold tracking-wide text-slate-300 hover:bg-white/10 hover:text-white transition-colors flex items-center gap-2"
            >
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              <span>{currentUser ? currentUser.name : 'Sign In'}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
