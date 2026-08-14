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

const DestinationCard: React.FC<{
  dest: Destination;
  idx: number;
  country: Country;
  inJourney: boolean;
  onSelectDestination: (dest: Destination) => void;
  onAddToJourney: (dest: Destination) => void;
}> = ({ dest, idx, country, inJourney, onSelectDestination, onAddToJourney }) => {
  const cardRef = useRef<HTMLDivElement>(null);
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
        <span className="text-[11px] font-mono text-sky-400 uppercase tracking-wider block font-medium">
          0{idx + 1} / {dest.region || country.name}
        </span>
        <h3 className="text-2xl md:text-3xl font-serif font-semibold text-white tracking-tight leading-tight group-hover:text-sky-300 transition-colors">
          {dest.name}
        </h3>
        <p className="text-xs font-sans text-slate-300 line-clamp-2 leading-relaxed">
          {dest.shortDescription}
        </p>
        <div className="pt-2 flex items-center gap-2 text-xs font-sans font-semibold tracking-wider text-sky-400 group-hover:translate-x-1 transition-transform">
          <span>Explore Destination</span>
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
    <section id="discover-grid" className="w-full pt-3 sm:pt-6 md:pt-8 pb-6 sm:pb-8 md:pb-12 px-4 md:px-8 max-w-7xl mx-auto scroll-mt-14 sm:scroll-mt-18 md:scroll-mt-28 lg:scroll-mt-32">
      {/* Header matching reference image: DISCOVER [COUNTRY] */}
      <div className="flex items-end justify-between mb-4 sm:mb-6 border-b border-white/10 pb-3 sm:pb-4">
        <div>
          <span className="text-[11px] sm:text-xs font-sans font-semibold text-sky-400 tracking-wider uppercase block mb-1">
            Curated Exploration
          </span>
          <h2 className="text-2xl sm:text-4xl md:text-5xl font-serif font-semibold text-white tracking-tight">
            Discover {country.name}
          </h2>
          <p className="text-xs sm:text-sm md:text-base font-sans text-slate-300 mt-1 max-w-xl">
            Iconic landmarks and historic places defining {country.name}.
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

      {/* Editorial Horizontal Destination Cards */}
      <div
        id="discover-cards-carousel"
        ref={scrollRef}
        className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 sm:pb-6 scrollbar-none snap-x snap-mandatory scroll-mt-16 sm:scroll-mt-20 md:scroll-mt-24"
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
