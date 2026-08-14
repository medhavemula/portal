import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel max-w-2xl w-full p-8 md:p-12 rounded-3xl border border-white/10 relative shadow-2xl"
          >
            <button
              onClick={onClose}
              className="absolute top-6 right-6 w-10 h-10 rounded-full glass-pill flex items-center justify-center text-slate-400 hover:text-white transition-colors"
            >
              ✕
            </button>

            <span className="text-xs uppercase tracking-[0.3em] text-sky-400 font-semibold block mb-2">
              PORTAL Manifest
            </span>
            <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-6 uppercase">
              BEYOND MAPS
            </h2>

            <div className="space-y-4 text-slate-300 font-serif text-base leading-relaxed mb-8">
              <p>
                PORTAL is an immersive 3D spatial travel experience designed to make digital world exploration feel physically real.
              </p>
              <p>
                Instead of flat pages and traditional cards, PORTAL seamlessly guides you from orbit into real atmospheric landscapes, allowing you to enter destinations and feel like you are standing there.
              </p>
            </div>

            <div className="border-t border-white/10 pt-6 flex flex-wrap justify-between items-center text-xs font-mono text-slate-400 gap-4">
              <span>ENGINE: REACT 19 + R3F + GSAP</span>
              <span>EST. 2026</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
