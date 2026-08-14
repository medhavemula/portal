import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Destination } from '../../types';
import { useReliableImageUrl } from '../../utils/imageUtils';
import { FlagIcon } from '../navigation/Navbar';

import { getApiUrl } from '../../utils/api';

interface VisualJourneyBuilderProps {
  journeyDestinations: Destination[];
  onRemoveDestination: (id: string) => void;
  onReorderDestinations: (destinations: Destination[]) => void;
  onClearJourney: () => void;
  onSelectDestination: (dest: Destination) => void;
  onLoadJourney: () => Promise<{ ok: boolean; message: string }>;
}

// Single journey route card. Uses the self-healing image hook so a stale
// photo URL never leaves the card blank.
const JourneyCard: React.FC<{
  dest: Destination;
  idx: number;
  total: number;
  onSelectDestination: (dest: Destination) => void;
  onRemoveDestination: (id: string) => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
}> = ({ dest, idx, total, onSelectDestination, onRemoveDestination, onMoveLeft, onMoveRight }) => {
  const bgImageUrl = useReliableImageUrl(dest.image, dest.slug);

  return (
    <React.Fragment>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className="relative flex flex-col items-center group"
      >
        {/* Number Node Badge Above Thumbnail */}
        <div className="w-8 h-8 rounded-full bg-rose-500 text-white font-mono text-xs font-bold flex items-center justify-center shadow-lg border-2 border-slate-950 mb-4 group-hover:scale-110 transition-transform">
          {idx + 1}
        </div>

        {/* Thumbnail Card */}
        <div
          onClick={() => onSelectDestination(dest)}
          className="w-44 h-56 rounded-2xl glass-panel border border-white/15 overflow-hidden relative p-4 flex flex-col justify-between cursor-pointer group-hover:border-sky-400/60 transition-all shadow-2xl"
        >
          <div
            className="absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-500"
            style={{ backgroundImage: `url(${bgImageUrl})` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

          {/* Flag & Remove Button */}
          <div className="relative z-10 flex items-center justify-between">
            {dest.country && <FlagIcon code={dest.country.code} />}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemoveDestination(dest.id);
              }}
              className="w-6 h-6 rounded-full bg-black/60 text-slate-300 hover:text-white text-xs flex items-center justify-center transition-colors"
              title="Remove"
            >
              ✕
            </button>
          </div>

          {/* Destination Name */}
          <div className="relative z-10">
            <h4 className="text-sm font-display font-bold text-white uppercase tracking-tight">
              {dest.name}
            </h4>
            <p className="text-[10px] font-mono text-slate-300">
              {dest.country?.name}
            </p>
          </div>
        </div>

        {/* Reorder Controls */}
        <div className="flex items-center gap-2 mt-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMoveLeft();
            }}
            disabled={idx === 0}
            className="w-7 h-7 rounded-full glass-pill flex items-center justify-center text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-xs"
            title="Move earlier in route"
            aria-label="Move earlier in route"
          >
            ←
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onMoveRight();
            }}
            disabled={idx === total - 1}
            className="w-7 h-7 rounded-full glass-pill flex items-center justify-center text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-xs"
            title="Move later in route"
            aria-label="Move later in route"
          >
            →
          </button>
        </div>
      </motion.div>

      {/* Light Connecting Path Arrow between Nodes */}
      {idx < total - 1 && (
        <div className="flex items-center justify-center w-8">
          <div className="h-0.5 w-full bg-gradient-to-r from-rose-500 via-sky-400 to-sky-500 opacity-60" />
        </div>
      )}
    </React.Fragment>
  );
};

export const VisualJourneyBuilder: React.FC<VisualJourneyBuilderProps> = ({
  journeyDestinations,
  onRemoveDestination,
  onReorderDestinations,
  onClearJourney,
  onSelectDestination,
  onLoadJourney,
}) => {
  const [journeyTitle, setJourneyTitle] = useState('EXPLORER ITINERARY');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; tone: 'success' | 'error' | 'info' } | null>(null);

  const flashStatus = (text: string, tone: 'success' | 'error' | 'info') => {
    setStatusMsg({ text, tone });
    setTimeout(() => setStatusMsg(null), 4500);
  };

  const handleSaveJourney = async () => {
    if (journeyDestinations.length === 0) return;
    setSaving(true);
    setStatusMsg(null);

    try {
      const destinationIds = journeyDestinations.map((d) => d.id);
      const res = await fetch(getApiUrl('/api/journeys'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: journeyTitle,
          destinationIds,
        }),
      });

      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.savedLocally) {
          flashStatus('⚠ Database unavailable -- journey kept in this browser only.', 'info');
        } else {
          flashStatus('✓ Journey route saved to database!', 'success');
        }
      } else {
        flashStatus('Could not save journey -- server returned an error.', 'error');
      }
    } catch (err) {
      flashStatus('Could not reach the server. Your journey is still safe in this browser.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLoadJourney = async () => {
    setLoading(true);
    setStatusMsg(null);
    const result = await onLoadJourney();
    flashStatus(result.message, result.ok ? 'success' : 'error');
    setLoading(false);
  };

  const moveDestination = (idx: number, direction: -1 | 1) => {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= journeyDestinations.length) return;
    const next = [...journeyDestinations];
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    onReorderDestinations(next);
  };

  return (
    <section className="w-full min-h-screen py-24 px-8 max-w-7xl mx-auto flex flex-col justify-center">
      {/* Section Title matching reference image */}
      <div className="text-center mb-16 space-y-3">
        <span className="text-xs font-mono text-sky-400 uppercase tracking-[0.3em] block">
          PORTAL ITINERARY BUILDER
        </span>
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-semibold text-white tracking-tight">
          Your Visual Journey
        </h2>
        <p className="text-sm md:text-base font-sans text-slate-300 mt-2 max-w-xl mx-auto">
          Custom route connecting your chosen destinations across the globe.
        </p>

        {journeyDestinations.length > 0 && (
          <div className="inline-block mt-4 glass-panel px-4 py-2 rounded-full border border-sky-400/30 text-xs font-sans font-medium text-sky-300">
            {journeyDestinations.length} DESTINATION{journeyDestinations.length > 1 ? 'S' : ''} CONNECTED
          </div>
        )}
      </div>

      {journeyDestinations.length === 0 ? (
        <div className="text-center p-12 glass-panel rounded-3xl border border-white/10 max-w-xl mx-auto space-y-6">
          <div className="w-16 h-16 rounded-full bg-sky-500/10 border border-sky-400/30 flex items-center justify-center text-sky-300 text-2xl mx-auto">
            🗺️
          </div>
          <h3 className="text-2xl font-serif font-semibold text-white">
            Your Journey is Empty
          </h3>
          <p className="text-xs text-slate-400">
            Explore countries and click the '+' icon on destinations to craft your personal route.
          </p>
          <button
            onClick={handleLoadJourney}
            disabled={loading}
            className="px-6 py-2.5 rounded-full glass-panel hover:bg-sky-500/20 text-sky-300 text-xs font-semibold uppercase tracking-widest border border-sky-400/30 transition-all"
          >
            {loading ? 'LOADING...' : 'LOAD SAVED JOURNEY'}
          </button>
        </div>
      ) : (
        <div className="space-y-12">
          {/* Journey Title Editable Input */}
          <div className="flex items-center justify-center gap-4">
            <input
              type="text"
              value={journeyTitle}
              onChange={(e) => setJourneyTitle(e.target.value)}
              className="bg-transparent border-b border-white/20 text-center font-display font-bold text-xl md:text-2xl text-sky-300 uppercase tracking-widest focus:outline-none focus:border-sky-400 py-1"
            />
          </div>

          {/* Connected Route Path Grid Matching Reference Image */}
          <div className="relative overflow-x-auto py-8 scrollbar-none">
            <div className="flex items-center justify-start md:justify-center gap-6 min-w-max px-4">
              <AnimatePresence>
                {journeyDestinations.map((dest, idx) => (
                  <JourneyCard
                    key={dest.id}
                    dest={dest}
                    idx={idx}
                    total={journeyDestinations.length}
                    onSelectDestination={onSelectDestination}
                    onRemoveDestination={onRemoveDestination}
                    onMoveLeft={() => moveDestination(idx, -1)}
                    onMoveRight={() => moveDestination(idx, 1)}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Save & Clear Controls */}
          <div className="flex items-center justify-center gap-4 pt-6 flex-wrap">
            <button
              onClick={handleSaveJourney}
              disabled={saving}
              className="px-8 py-3.5 rounded-full bg-sky-500/20 hover:bg-sky-500/40 text-sky-300 font-semibold text-xs uppercase tracking-widest border border-sky-400/40 shadow-xl shadow-sky-950/50 transition-all flex items-center gap-2"
            >
              <span>{saving ? 'SAVING...' : 'SAVE JOURNEY'}</span>
              <span>→</span>
            </button>

            <button
              onClick={handleLoadJourney}
              disabled={loading}
              className="px-6 py-3.5 rounded-full glass-panel hover:bg-white/10 text-slate-300 hover:text-white text-xs font-semibold uppercase tracking-widest border border-white/10 transition-all"
            >
              {loading ? 'LOADING...' : 'LOAD SAVED'}
            </button>

            <button
              onClick={onClearJourney}
              className="px-6 py-3.5 rounded-full glass-panel hover:bg-white/10 text-slate-400 hover:text-white text-xs font-semibold uppercase tracking-widest border border-white/10 transition-all"
            >
              CLEAR ALL
            </button>
          </div>
        </div>
      )}

      {statusMsg && (
        <div
          className={`text-center text-xs font-mono mt-6 animate-fade-in ${
            statusMsg.tone === 'success'
              ? 'text-emerald-400'
              : statusMsg.tone === 'error'
              ? 'text-rose-400'
              : 'text-amber-300'
          }`}
        >
          {statusMsg.text}
        </div>
      )}
    </section>
  );
};
