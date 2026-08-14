import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Country, Destination } from '../../types';

interface DiscoverJapanGridProps {
  country: Country;
  onSelectLandmark: (destination: Destination) => void;
  onPortalJump: (destination: Destination) => void;
}

export const DiscoverJapanGrid: React.FC<DiscoverJapanGridProps> = ({
  country,
  onSelectLandmark,
  onPortalJump,
}) => {
  const [hoveredDestId, setHoveredDestId] = useState<string | null>(null);

  return (
    <section className="relative min-h-screen bg-[#06070a] py-24 px-6 md:px-16 overflow-hidden">
      {/* Background Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-sky-500/10 rounded-full blur-[140px] pointer-events-none" />

      {/* Section Header */}
      <div className="max-w-7xl mx-auto mb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8"
        >
          <div>
            <span className="text-xs uppercase tracking-[0.3em] text-sky-400 font-semibold mb-3 block">
              Discover Japan
            </span>
            <h2 className="text-4xl md:text-6xl font-display font-bold text-white tracking-tight uppercase">
              ICONIC PLACES THAT DEFINE JAPAN
            </h2>
          </div>
          <p className="text-slate-400 max-w-md font-serif text-sm leading-relaxed">
            Select any destination to initiate landmark arrival and explore its spatial world.
          </p>
        </motion.div>
      </div>

      {/* Cinematic Photography Cards Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {country.destinations.map((dest, index) => {
          const isHovered = hoveredDestId === dest.id;

          return (
            <motion.div
              key={dest.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: index * 0.1 }}
              onMouseEnter={() => setHoveredDestId(dest.id)}
              onMouseLeave={() => setHoveredDestId(null)}
              className="group relative h-[480px] rounded-2xl overflow-hidden glass-panel border border-white/10 hover:border-sky-400/50 transition-all duration-500 cursor-pointer flex flex-col justify-between p-8"
              onClick={() => onSelectLandmark(dest)}
            >
              {/* Background High-res Photography with Parallax Scale */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-110 filter brightness-[0.7] group-hover:brightness-[0.85]"
                style={{ backgroundImage: `url(${dest.image})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06070a] via-[#06070a]/40 to-transparent group-hover:opacity-90 transition-opacity duration-300" />

              {/* Top Region Badge */}
              <div className="relative z-10 flex justify-between items-start">
                <span className="glass-pill text-[11px] uppercase tracking-widest text-slate-200 px-3 py-1 rounded-full font-medium">
                  {dest.region}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  0{dest.order} / 0{country.destinations.length}
                </span>
              </div>

              {/* Bottom Content */}
              <div className="relative z-10">
                <h3 className="text-2xl md:text-3xl font-display font-bold text-white mb-2 group-hover:text-sky-200 transition-colors duration-300">
                  {dest.name}
                </h3>
                <p className="text-slate-300 font-serif text-sm leading-relaxed mb-6 line-clamp-2">
                  “{dest.shortDescription}”
                </p>

                {/* Actions: Enter Landmark & Portal Jump */}
                <div className="flex items-center gap-3 pt-4 border-t border-white/10">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectLandmark(dest);
                    }}
                    className="flex-1 bg-white/10 hover:bg-sky-500/80 text-white text-xs font-semibold uppercase tracking-widest py-2.5 px-4 rounded-lg transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <span>Enter Landmark</span>
                    <span>→</span>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPortalJump(dest);
                    }}
                    className="bg-sky-950/80 hover:bg-sky-500 border border-sky-400/40 text-sky-200 hover:text-white text-xs font-semibold uppercase tracking-widest py-2.5 px-3 rounded-lg transition-all duration-300"
                    title="Initiate Portal Jump to this destination"
                  >
                    Jump ⚡
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
