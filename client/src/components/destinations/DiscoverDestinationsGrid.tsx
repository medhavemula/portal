import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { Country, Destination } from '../../types';
import { useReliableImageUrl } from '../../utils/imageUtils';

interface DiscoverDestinationsGridProps {
  country: Country;
  destinations: Destination[];
  onSelectDestination: (dest: Destination) => void;
  onAddToJourney: (dest: Destination) => void;
  journeyDestinationIds: string[];
}

// Single destination card. Image resolution is self-healing: it test-loads
// the real photo in the browser and swaps to a working fallback (down to a
// zero-network embedded SVG) if it errors, so this card can never render blank.
const DestinationCard: React.FC<{
  dest: Destination;
  idx: number;
  country: Country;
  inJourney: boolean;
  onSelectDestination: (dest: Destination) => void;
  onAddToJourney: (dest: Destination) => void;
}> = ({ dest, idx, country, inJourney, onSelectDestination, onAddToJourney }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  // Lazy-loaded: the photo only starts downloading once this card is
  // about to scroll into view, so a country's whole destination set
  // doesn't fetch every photo up front.
  const bgImageUrl = useReliableImageUrl(dest.image, dest.slug, cardRef);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.1, duration: 0.6 }}
      onClick={() => onSelectDestination(dest)}
      className="flex-none w-[280px] md:w-[320px] h-[460px] rounded-3xl overflow-hidden glass-panel border border-white/10 relative group cursor-pointer snap-start flex flex-col justify-end p-6 hover:border-sky-400/40 transition-all duration-500 shadow-2xl"
    >
      {/* Card Photography */}
      <div
        className="absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-700 ease-out"
        style={{ backgroundImage: `url(${bgImageUrl})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

      {/* Top Journey Badge */}
      <div className="absolute top-4 right-4 z-20">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onAddToJourney(dest);
          }}
          className={`w-9 h-9 rounded-full border text-xs font-mono font-bold flex items-center justify-center backdrop-blur-md transition-all ${
            inJourney
              ? 'bg-sky-400 text-slate-950 border-sky-400'
              : 'bg-black/40 text-white border-white/30 hover:border-sky-400 hover:scale-110'
          }`}
          title={inJourney ? 'Remove from Journey' : 'Add to Journey'}
        >
          {inJourney ? '✓' : '+'}
        </button>
      </div>

      {/* Bottom Editorial Content */}
      <div className="relative z-10 space-y-2">
        <span className="text-[10px] font-mono text-sky-400 uppercase tracking-widest block">
          0{idx + 1} / {dest.region || country.name}
        </span>
        <h3 className="text-2xl font-display font-bold text-white uppercase tracking-tight leading-none group-hover:text-sky-300 transition-colors">
          {dest.name}
        </h3>
        <p className="text-xs font-sans text-slate-300 line-clamp-2 leading-relaxed">
          {dest.shortDescription}
        </p>
        <div className="pt-3 flex items-center gap-2 text-[11px] font-mono text-sky-400 group-hover:translate-x-1 transition-transform">
          <span>EXPLORE DESTINATION</span>
          <span>→</span>
        </div>
      </div>
    </motion.div>
  );
};

export const DiscoverDestinationsGrid: React.FC<DiscoverDestinationsGridProps> = ({
  country,
  destinations,
  onSelectDestination,
  onAddToJourney,
  journeyDestinationIds,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -340, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 340, behavior: 'smooth' });
    }
  };

  return (
    <section id="discover-grid" className="w-full py-20 px-8 max-w-7xl mx-auto">
      {/* Header matching reference image: DISCOVER [COUNTRY] */}
      <div className="flex items-end justify-between mb-12 border-b border-white/10 pb-6">
        <div>
          <span className="text-xs font-mono text-sky-400 tracking-[0.3em] uppercase block mb-2">
            CURATED EXPLORATION
          </span>
          <h2 className="text-4xl md:text-5xl font-display font-extrabold text-white uppercase tracking-tight">
            DISCOVER {country.name}
          </h2>
          <p className="text-sm font-sans text-slate-400 mt-2 max-w-xl">
            Iconic places that define {country.name}.
          </p>
        </div>

        {/* Carousel Arrow Navigation */}
        <div className="hidden md:flex items-center gap-3">
          <button
            onClick={scrollLeft}
            className="w-11 h-11 rounded-full glass-panel border border-white/15 text-slate-300 hover:text-white hover:border-sky-400/50 flex items-center justify-center transition-all"
            aria-label="Previous"
          >
            ←
          </button>
          <button
            onClick={scrollRight}
            className="w-11 h-11 rounded-full glass-panel border border-white/15 text-slate-300 hover:text-white hover:border-sky-400/50 flex items-center justify-center transition-all"
            aria-label="Next"
          >
            →
          </button>
        </div>
      </div>

      {/* Editorial Horizontal Destination Cards Matching Reference Image */}
      <div
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto pb-8 scrollbar-none snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none' }}
      >
        {destinations.map((dest, idx) => (
          <DestinationCard
            key={dest.id}
            dest={dest}
            idx={idx}
            country={country}
            inJourney={journeyDestinationIds.includes(dest.id)}
            onSelectDestination={onSelectDestination}
            onAddToJourney={onAddToJourney}
          />
        ))}
      </div>
    </section>
  );
};

