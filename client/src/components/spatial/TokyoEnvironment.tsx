import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Country } from '../../types';

interface TokyoEnvironmentProps {
  country: Country;
  onExploreClick: () => void;
}

export const TokyoEnvironment: React.FC<TokyoEnvironmentProps> = ({
  country,
  onExploreClick,
}) => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null!);

  // Mouse move handler for physical parallax tilt effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      // Normalize mouse coordinates from -1 to 1
      const x = (e.clientX / innerWidth - 0.5) * 2;
      const y = (e.clientY / innerHeight - 0.5) * 2;
      setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden bg-[#06070a] select-none cursor-default"
    >
      {/* 1. BACKGROUND LAYER: Twilight Gradient Sky & Mt Fuji Silhouette */}
      <div
        className="absolute inset-0 transition-transform duration-300 ease-out scale-105 pointer-events-none"
        style={{
          transform: `translate3d(${mousePos.x * -12}px, ${mousePos.y * -8}px, 0)`,
        }}
      >
        {/* Background Image: High-res Tokyo night skyline with Mt Fuji */}
        <div
          className="absolute inset-0 bg-cover bg-center filter brightness-[0.75] contrast-[1.15]"
          style={{
            backgroundImage: `url(${country.heroImage})`,
          }}
        />
        {/* Deep Tokyo Twilight Gradient Vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#06070a] via-[#06070a]/40 to-[#0c1322]/60" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#06070a]/80 via-transparent to-[#06070a]/80" />
      </div>

      {/* 2. MIDGROUND LAYER: Tokyo Skyline & Neon Light Pulsing */}
      <div
        className="absolute inset-0 transition-transform duration-200 ease-out pointer-events-none"
        style={{
          transform: `translate3d(${mousePos.x * -24}px, ${mousePos.y * -16}px, 0)`,
        }}
      >
        {/* Subtle glowing light points representing Tokyo city traffic & neon signs */}
        <div className="absolute bottom-1/3 left-1/4 w-32 h-32 bg-sky-500/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/2 right-1/3 w-40 h-40 bg-pink-500/15 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-1/4 right-1/4 w-28 h-28 bg-amber-500/15 rounded-full blur-2xl" />
      </div>

      {/* 3. ATMOSPHERIC PARTICLE LAYER: Sakura & Floating Ambient Glow */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {Array.from({ length: 28 }).map((_, i) => (
          <motion.div
            key={i}
            initial={{
              x: Math.random() * (typeof window !== 'undefined' ? window.innerWidth : 1200),
              y: -20,
              opacity: Math.random() * 0.7 + 0.3,
              rotate: 0,
            }}
            animate={{
              y: typeof window !== 'undefined' ? window.innerHeight + 50 : 900,
              x: `+=${Math.sin(i) * 120}`,
              rotate: 360,
            }}
            transition={{
              duration: Math.random() * 12 + 10,
              repeat: Infinity,
              ease: 'linear',
              delay: Math.random() * 8,
            }}
            className="absolute w-2 h-2 rounded-full bg-pink-300/40 blur-[1px]"
          />
        ))}
      </div>

      {/* 4. FOREGROUND LAYER: Depth-Blurred Japanese Architectural Frame */}
      <div
        className="absolute inset-0 pointer-events-none transition-transform duration-100 ease-out z-20"
        style={{
          transform: `translate3d(${mousePos.x * -42}px, ${mousePos.y * -28}px, 0)`,
        }}
      >
        {/* Silhouette overlay of traditional Japanese Torii Gate / cherry blossom silhouette framing the bottom corners */}
        <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-gradient-to-tr from-[#06070a] via-transparent to-transparent opacity-90 blur-[2px]" />
        <div className="absolute -bottom-10 -right-10 w-96 h-96 bg-gradient-to-tl from-[#06070a] via-transparent to-transparent opacity-90 blur-[2px]" />
      </div>

      {/* 5. MINIMAL SOPHISTICATED EDITORIAL UI OVERLAY */}
      <div className="absolute inset-0 z-30 flex flex-col justify-between p-8 md:p-16 pointer-events-none">
        {/* Top Status Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.3 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="text-xl">🇯🇵</span>
            <span className="text-xs uppercase tracking-[0.3em] text-slate-400 font-semibold">
              Japan Arrival • Tokyo Metropolis
            </span>
          </div>
          <div className="hidden md:flex items-center gap-6 text-xs tracking-widest text-slate-400">
            <span>35.6762° N</span>
            <span>139.6503° E</span>
          </div>
        </motion.div>

        {/* Central Editorial Country Hero */}
        <div className="max-w-3xl my-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.5 }}
          >
            <span className="inline-block text-xs uppercase tracking-[0.4em] text-sky-400/90 font-medium mb-4 glass-pill px-4 py-1.5 rounded-full">
              Destination Entered
            </span>
            <h1 className="text-6xl md:text-8xl lg:text-9xl font-display font-bold tracking-tight text-white mb-6 uppercase drop-shadow-2xl">
              JAPAN
            </h1>
            <p className="text-lg md:text-2xl font-serif text-slate-300 font-normal leading-relaxed mb-10 max-w-2xl">
              {country.tagline}
            </p>

            {/* Action CTA */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onClick={onExploreClick}
              className="pointer-events-auto group glass-panel hover:bg-sky-500/20 text-white px-8 py-4 rounded-full flex items-center gap-4 text-sm font-semibold tracking-widest uppercase transition-all duration-300 border border-sky-400/30 hover:border-sky-400 shadow-xl shadow-sky-950/40"
            >
              <span>Explore Japan</span>
              <span className="text-sky-400 group-hover:translate-x-2 transition-transform duration-300">
                →
              </span>
            </motion.button>
          </motion.div>
        </div>

        {/* Bottom Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1 }}
          className="flex items-center justify-between text-xs tracking-widest text-slate-400 border-t border-white/10 pt-6"
        >
          <span>SWIPE / SCROLL TO DISCOVER PLACES</span>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-ping" />
            <span className="text-slate-300 font-medium">5 Iconic Places Ready</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
