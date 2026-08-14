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
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as any });
    const handleMouseMove = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="relative w-full min-h-screen overflow-y-auto bg-[#06070a] select-none flex flex-col justify-between p-3 sm:p-6 md:p-10 pt-16 sm:pt-20 md:pt-24 pb-4">
      {/* 1. Spatial Photography Backdrop with Parallax */}
      <div
        className="fixed inset-0 transition-transform duration-300 ease-out scale-110 pointer-events-none z-0"
        style={{
          transform: `translate3d(${mousePos.x * -18}px, ${mousePos.y * -12}px, 0)`,
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-center filter brightness-[0.95] contrast-[1.03]"
          style={{ backgroundImage: `url(${imgSrc})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06070a]/95 via-[#06070a]/40 to-[#06070a]/60" />
      </div>

      {/* 2. Top Arrival Bar (Below Fixed PORTAL Navbar with Clear Responsive Clearance) */}
      <div className="relative z-20 flex items-center justify-between gap-2 w-full mb-4 sm:mb-6 pointer-events-none shrink-0">
        <button
          onClick={onBack}
          className="pointer-events-auto glass-panel hover:bg-sky-500/20 text-white px-3.5 py-1.5 sm:px-5 sm:py-2.5 rounded-full flex items-center gap-2 sm:gap-3 text-[10.5px] sm:text-xs font-sans font-semibold uppercase tracking-wide transition-all shadow-xl border border-white/15"
        >
          <span>← Back to Country</span>
        </button>

        <div id="arrival-indicator" className="glass-pill px-3 py-1.5 sm:px-4 sm:py-2 rounded-full text-[10px] sm:text-xs font-mono text-slate-300 shadow-md">
          LANDMARK ARRIVAL • 0{destination.order}
        </div>
      </div>

      {/* 3. Central Editorial Landmark Content Flow */}
      <main className="relative z-20 flex flex-col justify-center max-w-4xl w-full my-auto pointer-events-none py-4">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9 }}
          className="space-y-3 sm:space-y-4"
        >
          {/* Location Badge */}
          <div>
            <span className="inline-flex items-center gap-2 text-[10.5px] sm:text-xs uppercase tracking-wider text-sky-400 font-sans font-semibold glass-pill px-3 py-1 sm:px-4 sm:py-1.5 rounded-full shadow-md">
              {destination.country && <FlagIcon code={destination.country.code} />}
              <span>
                {destination.region}
                {destination.country ? ` · ${destination.country.name}` : ''}
              </span>
            </span>
          </div>

          {/* Landmark Title */}
          <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-semibold text-white tracking-tight text-shadow-subtle leading-tight">
            {destination.name}
          </h1>

          {/* Landmark Description */}
          <p className="text-xs sm:text-base md:text-xl font-sans text-slate-200 font-normal leading-relaxed max-w-2xl">
            “{destination.fullDescription || destination.shortDescription}”
          </p>

          {/* Action CTAs: Add to Journey & Portal Jump */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-4 pt-2 pointer-events-auto">
            <button
              onClick={() => onToggleJourney(destination)}
              className={`px-4 py-2.5 sm:px-7 sm:py-3.5 rounded-full flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-sans font-semibold uppercase tracking-wider transition-all duration-300 border shadow-xl ${
                inJourney
                  ? 'bg-sky-400 text-slate-950 border-sky-400 hover:bg-sky-300'
                  : 'glass-panel hover:bg-sky-500/20 text-white border-white/20 hover:border-sky-400/60'
              }`}
            >
              <span>{inJourney ? '✓ Added to Journey' : '+ Add to Journey'}</span>
            </button>

            <button
              onClick={onJumpToNext}
              className="glass-panel hover:bg-sky-500/20 text-white px-4 py-2.5 sm:px-7 sm:py-3.5 rounded-full flex items-center gap-2 sm:gap-3 text-[11px] sm:text-xs font-sans font-semibold uppercase tracking-wider transition-all duration-300 border border-sky-400/40 hover:border-sky-400 shadow-xl"
            >
              <span>Portal Jump →</span>
            </button>
          </div>
        </motion.div>
      </main>

      {/* 4. Bottom Footer Coordinates Metadata */}
      <footer className="relative z-20 pt-3 sm:pt-4 border-t border-white/10 flex items-center justify-between text-[10px] sm:text-xs font-mono text-slate-400 pointer-events-none shrink-0">
        <span>LAT: {destination.latitude ? destination.latitude.toFixed(4) : '35.6595'}°</span>
        <span>LONG: {destination.longitude ? destination.longitude.toFixed(4) : '139.7004'}°</span>
      </footer>
    </div>
  );
};
