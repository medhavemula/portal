import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUserLogin: (user: { name: string; email: string }) => void;
  currentUser: { name: string; email: string } | null;
  onLogout: () => void;
}

interface SavedJourneySummary {
  id: string;
  title: string;
  createdAt?: string;
  journeyDestinations?: { destination?: { name?: string } }[];
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onUserLogin,
  currentUser,
  onLogout,
}) => {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [savedJourneys, setSavedJourneys] = useState<SavedJourneySummary[]>([]);
  const [journeysLoading, setJourneysLoading] = useState(false);

  // Kept minimal on purpose: this is a small list, not a full dashboard.
  // Since journeys created via "Save Journey" aren't currently tied to a
  // signed-in userId, this shows the most recent journeys saved on this
  // server as a lightweight preview -- it degrades silently if the
  // backend/DB isn't reachable.
  useEffect(() => {
    if (!isOpen || !currentUser) return;
    setJourneysLoading(true);
    fetch('/api/journeys')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setSavedJourneys(Array.isArray(data) ? data.slice(0, 3) : []))
      .catch(() => setSavedJourneys([]))
      .finally(() => setJourneysLoading(false));
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();
      if (res.ok && data) {
        onUserLogin({ name: data.name || email.split('@')[0], email: data.email || email });
        onClose();
      } else {
        setErrorMsg(data.error || 'Authentication failed');
      }
    } catch (err) {
      // Fallback client session
      onUserLogin({ name: name || email.split('@')[0], email });
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="w-full max-w-md glass-panel rounded-3xl p-8 border border-white/15 shadow-2xl relative"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-6 right-6 text-slate-400 hover:text-white text-lg transition-colors"
          >
            ✕
          </button>

          {currentUser ? (
            <div className="text-center space-y-6">
              <div className="w-16 h-16 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 font-mono text-xl font-bold flex items-center justify-center mx-auto">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="text-2xl font-display font-bold text-white uppercase mb-1">
                  {currentUser.name}
                </h3>
                <p className="text-xs font-mono text-slate-400">{currentUser.email}</p>
              </div>

              {/* Saved Journeys -- minimal preview list, not a dashboard */}
              <div className="text-left">
                <span className="text-[11px] uppercase tracking-widest text-slate-400 font-semibold block mb-2">
                  Saved Journeys
                </span>
                {journeysLoading ? (
                  <p className="text-xs font-mono text-slate-500">Loading...</p>
                ) : savedJourneys.length === 0 ? (
                  <p className="text-xs font-mono text-slate-500">No saved journeys yet.</p>
                ) : (
                  <ul className="space-y-2">
                    {savedJourneys.map((j) => (
                      <li
                        key={j.id}
                        className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-slate-300 flex items-center justify-between"
                      >
                        <span className="font-semibold truncate">{j.title}</span>
                        <span className="text-slate-500 font-mono ml-2 shrink-0">
                          {j.journeyDestinations?.length || 0} stops
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                onClick={onLogout}
                className="w-full py-3 rounded-full bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold uppercase tracking-widest border border-rose-400/30 transition-all"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div>
              <div className="text-center mb-8">
                <span className="text-xs font-mono text-sky-400 uppercase tracking-widest block mb-2">
                  PORTAL EXPERIENCE
                </span>
                <h3 className="text-3xl font-display font-bold text-white uppercase">
                  {isRegister ? 'CREATE ACCOUNT' : 'WELCOME BACK'}
                </h3>
              </div>

              {errorMsg && (
                <div className="mb-6 p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-300 text-xs font-mono">
                  ⚠️ {errorMsg}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {isRegister && (
                  <div>
                    <label className="text-[11px] uppercase tracking-widest text-slate-300 block mb-1 font-semibold">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition-colors"
                    />
                  </div>
                )}

                <div>
                  <label className="text-[11px] uppercase tracking-widest text-slate-300 block mb-1 font-semibold">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="alex@portal.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-widest text-slate-300 block mb-1 font-semibold">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400/60 transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-full bg-sky-500/20 hover:bg-sky-500/40 text-sky-300 font-semibold text-xs uppercase tracking-widest border border-sky-400/40 shadow-lg shadow-sky-950/40 transition-all mt-4"
                >
                  {loading ? 'Processing...' : isRegister ? 'Sign Up' : 'Sign In'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <button
                  onClick={() => setIsRegister(!isRegister)}
                  className="text-xs font-mono text-slate-400 hover:text-white transition-colors"
                >
                  {isRegister
                    ? 'Already have an account? Sign In'
                    : "Don't have an account? Sign Up"}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
