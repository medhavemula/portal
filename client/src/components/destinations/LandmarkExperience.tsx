import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Destination } from '../../types';
import { useReliableImageUrl } from '../../utils/imageUtils';
import { FlagIcon } from '../navigation/Navbar';

interface LandmarkExperienceProps {
  destination: Destination;
  onBack: () => void;
  onJumpToNext: () => void;
  onToggleJourney: (dest: Destination) => void;
  inJourney: boolean;
}

export const LandmarkExperience: React.FC<LandmarkExperienceProps> = ({
  destination,
  onBack,
  onJumpToNext,
  onToggleJourney,
  inJourney,
}) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const imgSrc = useReliableImageUrl(destination.image, destination.slug);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#06070a] select-none">
      {/* 1. Spatial Photography Backdrop with Parallax */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out scale-110 pointer-events-none"
        style={{
          transform: `translate3d(${mousePos.x * -18}px, ${mousePos.y * -12}px, 0)`,
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center filter brightness-[0.95] contrast-[1.03]"
          style={{ backgroundImage: `url(${imgSrc})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06070a]/90 via-[#06070a]/30 to-transparent" />
      </div>

      {/* 2. Top Header Navigation */}
      <header className="absolute top-0 inset-x-0 z-30 p-4 md:p-8 flex items-center justify-between pointer-events-none">
        <button
          onClick={onBack}
          className="pointer-events-auto glass-panel hover:bg-white/10 text-white px-5 py-2.5 rounded-full flex items-center gap-3 text-xs font-sans font-semibold uppercase tracking-wider transition-all duration-300"
        >
          <span>← Back to Country</span>
        </button>

        <div className="glass-pill px-4 py-1.5 rounded-full text-xs font-mono text-slate-300">
          LANDMARK ARRIVAL • 0{destination.order}
        </div>
      </header>

      {/* 3. Central Minimal Editorial Content */}
      <main className="absolute inset-0 z-20 flex flex-col justify-center px-6 md:px-24 max-w-4xl pointer-events-none">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <span className="inline-flex items-center gap-2 text-xs uppercase tracking-wider text-sky-400 font-sans font-semibold mb-4 glass-pill px-4 py-1.5 rounded-full">
            {destination.country && <FlagIcon code={destination.country.code} />}
            <span>
              {destination.region}
              {destination.country ? ` · ${destination.country.name}` : ''}
            </span>
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-semibold text-white tracking-tight mb-4 text-shadow-subtle">
            {destination.name}
          </h1>

          <p className="text-base sm:text-lg md:text-xl font-sans text-slate-200 font-normal leading-relaxed mb-8 max-w-2xl">
            “{destination.fullDescription || destination.shortDescription}”
          </p>

          <div className="flex flex-wrap items-center gap-4 pointer-events-auto">
            <button
              onClick={() => onToggleJourney(destination)}
              className={`px-7 py-3.5 rounded-full flex items-center gap-3 text-xs font-sans font-semibold uppercase tracking-wider transition-all duration-300 border shadow-xl ${
                inJourney
                  ? 'bg-sky-400 text-slate-950 border-sky-400 hover:bg-sky-300'
                  : 'glass-panel hover:bg-sky-500/20 text-white border-white/20 hover:border-sky-400/60'
              }`}
            >
              <span>{inJourney ? '✓ Added to Journey' : '+ Add to Journey'}</span>
            </button>

            <button
              onClick={onJumpToNext}
              className="glass-panel hover:bg-sky-500/20 text-white px-7 py-3.5 rounded-full flex items-center gap-3 text-xs font-sans font-semibold uppercase tracking-wider transition-all duration-300 border border-sky-400/40 hover:border-sky-400 shadow-xl"
            >
              <span>Portal Jump →</span>
            </button>
          </div>
        </motion.div>
      </main>

      {/* 4. Bottom Footer Metadata */}
      <footer className="absolute bottom-0 inset-x-0 z-20 p-6 md:p-8 flex items-center justify-between text-xs font-mono text-slate-400 border-t border-white/10 pointer-events-none">
        <span>LAT: {destination.latitude ? destination.latitude.toFixed(4) : '35.6595'}°</span>
        <span>LONG: {destination.longitude ? destination.longitude.toFixed(4) : '139.7004'}°</span>
      </footer>
    </div>
  );
};
