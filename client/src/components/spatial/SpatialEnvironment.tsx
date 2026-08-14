import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Country } from '../../types';

interface SpatialEnvironmentProps {
  country: Country;
  onExploreClick: () => void;
}

export const SpatialEnvironment: React.FC<SpatialEnvironmentProps> = ({
  country,
  onExploreClick,
}) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null!);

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

  // Country-specific copy only -- no decorative particle/glow config.
  // The photograph is the visual; text stays out of its way.
  const getAtmosphereConfig = () => {
    switch (country.slug) {
      case 'scotland':
        return { flag: '🏴', badgeText: 'Scotland • Highlands Region' };
      case 'italy':
        return { flag: '🇮🇹', badgeText: 'Italy • Mediterranean Coast' };
      case 'switzerland':
        return { flag: '🇨🇭', badgeText: 'Switzerland • Alpine Oberland' };
      case 'india':
        return { flag: '🇮🇳', badgeText: 'India • Regal Heritage' };
      case 'japan':
      default:
        return { flag: '🇯🇵', badgeText: 'Japan • Honshu Region' };
    }
  };

  const config = getAtmosphereConfig();

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-[#06070a] select-none cursor-default"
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
        {/* Minimal bottom-only gradient -- just enough for text legibility.
            No decorative particles, no heavy darkening: the photograph
            stays the dominant visual element per spec. */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#06070a]/70 via-transparent to-transparent" />
      </div>

      {/* 2. MINIMAL EDITORIAL UI OVERLAY */}
      <div className="absolute inset-0 z-30 flex flex-col justify-between p-8 md:p-16 pointer-events-none">
        {/* Top Status Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="text-2xl">{config.flag}</span>
            <span className="text-xs uppercase tracking-[0.3em] text-slate-400 font-semibold">
              {config.badgeText}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-xs tracking-widest text-slate-400 font-mono">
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
            <span className="inline-block text-xs uppercase tracking-[0.4em] text-sky-400 font-medium mb-3 glass-pill px-4 py-1.5 rounded-full">
              World Entered
            </span>
            <h1 className="text-2xl md:text-3xl lg:text-4xl font-display font-bold tracking-tight text-white mb-4 uppercase drop-shadow-sm">
              {country.name}
            </h1>
            <p className="text-base md:text-lg font-serif text-slate-200 font-normal leading-relaxed mb-8 max-w-2xl">
              {country.tagline}
            </p>

            {/* Action CTA */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={onExploreClick}
              className="pointer-events-auto group glass-panel hover:bg-sky-500/20 text-white px-8 py-4 rounded-full flex items-center gap-4 text-sm font-semibold tracking-widest uppercase transition-all duration-300 border border-sky-400/30 hover:border-sky-400 shadow-xl shadow-sky-950/40"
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
          className="flex items-center justify-between text-xs tracking-widest text-slate-400 border-t border-white/10 pt-6"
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
