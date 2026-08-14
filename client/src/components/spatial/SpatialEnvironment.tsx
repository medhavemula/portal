import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Country } from '../../types';
import { FlagIcon } from '../navigation/Navbar';

interface SpatialEnvironmentProps {
  country: Country;
  countries: Country[];
  onSelectCountry: (country: Country) => void;
  onExploreClick: () => void;
}

export const SpatialEnvironment: React.FC<SpatialEnvironmentProps> = ({
  country,
  countries,
  onSelectCountry,
  onExploreClick,
}) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [countryPickerOpen, setCountryPickerOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null!);
  const pickerRef = useRef<HTMLDivElement>(null!);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Close dropdown on click outside or Escape key
  useEffect(() => {
    if (!countryPickerOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setCountryPickerOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCountryPickerOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [countryPickerOpen]);

  // Country-specific copy for top status badge
  const getAtmosphereConfig = () => {
    switch (country.slug) {
      case 'scotland':
        return { code: 'GB-SCT', badgeText: 'Scotland • Highlands Region' };
      case 'italy':
        return { code: 'IT', badgeText: 'Italy • Mediterranean Coast' };
      case 'switzerland':
        return { code: 'CH', badgeText: 'Switzerland • Alpine Oberland' };
      case 'india':
        return { code: 'IN', badgeText: 'India • Regal Heritage' };
      case 'japan':
      default:
        return { code: 'JP', badgeText: 'Japan • Honshu Region' };
    }
  };

  const config = getAtmosphereConfig();

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen h-[100dvh] overflow-hidden bg-[#06070a] select-none cursor-default"
    >
      {/* 1. BACKGROUND LAYER: High-Res Spatial Photo Backdrop */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out scale-105 pointer-events-none"
        style={{
          transform: `translate3d(${mousePos.x * -14}px, ${mousePos.y * -9}px, 0)`,
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center filter brightness-[0.97] contrast-[1.03]"
          style={{ backgroundImage: `url(${country.heroImage})` }}
        />
        {/* Dark gradient overlay for visual depth and text legibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#06070a] via-[#06070a]/40 to-[#06070a]/60" />
      </div>

      {/* 2. MINIMAL EDITORIAL UI OVERLAY */}
      {/* Top padding pt-24 md:pt-28 ensures complete clearance below fixed Navbar header */}
      <div className="absolute inset-0 z-30 flex flex-col justify-between p-5 pt-24 md:p-16 md:pt-28 pointer-events-none">
        {/* Top Status Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <FlagIcon code={config.code} className="w-5 h-3.5" />
            <span className="text-[11px] md:text-xs tracking-wide text-slate-300 font-semibold">
              {config.badgeText}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-xs tracking-wider text-slate-400 font-mono">
            <span>LAT: {country.latitude.toFixed(4)}°</span>
            <span>LONG: {country.longitude.toFixed(4)}°</span>
          </div>
        </motion.div>

        {/* Central Editorial Country Hero */}
        <div className="max-w-3xl my-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.5 }}
          >
            {/* Tappable WORLD ENTERED ▾ Country Selector Dropdown Pill */}
            <div className="relative inline-block mb-3 pointer-events-auto" ref={pickerRef}>
              <button
                onClick={() => setCountryPickerOpen(!countryPickerOpen)}
                className="glass-panel hover:bg-sky-500/20 text-sky-300 hover:text-white px-4 py-2 rounded-full text-[11px] md:text-xs font-semibold tracking-wide border border-sky-400/40 hover:border-sky-400 transition-all flex items-center gap-2 shadow-xl backdrop-blur-md"
                aria-expanded={countryPickerOpen}
                aria-label="Switch Country"
              >
                <span>World Entered</span>
                <span className={`text-[9px] text-sky-400 transition-transform ${countryPickerOpen ? 'rotate-180' : ''}`}>
                  ▼
                </span>
              </button>

              {/* Futuristic Glass Country Switcher Dropdown */}
              {countryPickerOpen && (
                <div className="absolute left-0 mt-2 w-64 glass-panel rounded-2xl p-2.5 border border-white/20 shadow-2xl z-50 space-y-1 backdrop-blur-xl bg-[#080d1a]/95">
                  <div className="px-3 py-1.5 text-xs font-sans text-slate-400 border-b border-white/10 mb-1 font-semibold tracking-wide">
                    Explore the World
                  </div>
                  {countries.map((c) => {
                    const isSelected = c.id === country.id;
                    return (
                      <button
                        key={c.id}
                        onClick={() => {
                          onSelectCountry(c);
                          setCountryPickerOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-medium tracking-wide flex items-center justify-between transition-all ${
                          isSelected
                            ? 'bg-sky-500/30 text-white border border-sky-400/40 font-semibold shadow-sm'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <FlagIcon code={c.code} />
                          <span>{c.name}</span>
                        </span>
                        {isSelected && <span className="text-sky-400 font-bold text-xs">✓</span>}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <h1 className="text-[42px] sm:text-5xl md:text-6xl lg:text-7xl font-serif font-semibold tracking-tight text-white mb-3 text-shadow-subtle leading-tight">
              {country.name}
            </h1>
            <p className="text-base sm:text-lg md:text-xl font-sans text-slate-200 font-normal leading-relaxed mb-6 max-w-2xl">
              {country.tagline}
            </p>

            {/* Action CTA */}
            <motion.button
              id="explore-country-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={onExploreClick}
              className="pointer-events-auto group glass-panel hover:bg-sky-500/20 text-white px-6 py-3.5 md:px-8 md:py-4 rounded-full flex items-center gap-4 text-xs md:text-sm font-semibold tracking-widest uppercase transition-all duration-300 border border-sky-400/30 hover:border-sky-400 shadow-xl shadow-sky-950/40"
            >
              <span>Explore {country.name}</span>
              <span className="text-sky-400 group-hover:translate-x-2 transition-transform duration-300">
                →
              </span>
            </motion.button>
          </motion.div>
        </div>

        {/* Bottom Status */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="flex items-center justify-between text-[11px] md:text-xs tracking-widest text-slate-400 border-t border-white/10 pt-4 md:pt-6"
        >
          <span>EXPLORE 5 ICONIC LANDMARKS BELOW</span>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
            <span className="text-slate-300 font-medium">Continuous Spatial Navigation</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
