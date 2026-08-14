import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Navbar, FlagIcon } from './components/navigation/Navbar';
import { EarthGlobe } from './components/3d/EarthGlobe';
import { SpatialEnvironment } from './components/spatial/SpatialEnvironment';
import { DiscoverDestinationsGrid } from './components/destinations/DiscoverDestinationsGrid';
import { LandmarkExperience } from './components/destinations/LandmarkExperience';
import { PortalJump } from './components/transitions/PortalJump';
import { VisualJourneyBuilder } from './components/journey/VisualJourneyBuilder';
import { AboutModal } from './components/about/AboutModal';
import { AuthModal } from './components/auth/AuthModal';
import { PORTAL_COUNTRIES } from './data/portalData';
import { Country, Destination, ArrivalStage, ViewMode } from './types';
import { attachCountryRefs, flattenDestinations } from './utils/normalizeCountries';
import { getApiUrl } from './utils/api';

const JOURNEY_STORAGE_KEY = 'portal:journey:v1';

export const App: React.FC = () => {
  const [countries, setCountries] = useState<Country[]>(() => attachCountryRefs(PORTAL_COUNTRIES));
  // Homepage MUST start neutral with NO selected country
  const [selectedCountry, setSelectedCountry] = useState<Country | null>(null);
  const [hoveredCountry, setHoveredCountry] = useState<Country | null>(null);
  const [arrivalStage, setArrivalStage] = useState<ArrivalStage>('SPACE');
  const [viewMode, setViewMode] = useState<ViewMode>('WORLD');
  const [selectedLandmark, setSelectedLandmark] = useState<Destination | null>(null);
  const [portalJumpTarget, setPortalJumpTarget] = useState<Destination | null>(null);
  const [journeyDestinations, setJourneyDestinations] = useState<Destination[]>(() => {
    try {
      const raw = window.localStorage.getItem(JOURNEY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Destination[]) : [];
    } catch {
      return [];
    }
  });
  const [aboutOpen, setAboutOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<{ name: string; email: string } | null>(null);

  // 1. Fetch countries & destinations from REST API backend
  useEffect(() => {
    fetch(getApiUrl('/api/countries'))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && Array.isArray(data) && data.length > 0) {
          setCountries(attachCountryRefs(data));
        }
      })
      .catch(() => {
        console.log('Preloaded PORTAL country data active.');
      });
  }, []);

  // 2. Automatically restore latest saved journey from backend API on page load
  useEffect(() => {
    async function restoreBackendJourney() {
      try {
        const res = await fetch(getApiUrl('/api/journeys/latest'));
        if (res.ok) {
          const data = await res.json();
          const lookup = flattenDestinations(countries);

          if (data) {
            let restored: Destination[] = [];
            if (Array.isArray(data.journeyDestinations) && data.journeyDestinations.length > 0) {
              restored = data.journeyDestinations
                .map((jd: any) =>
                  lookup.get(jd.destinationId) ||
                  lookup.get(jd.destination?.slug) ||
                  lookup.get(jd.destination?.id) ||
                  jd.destination
                )
                .filter(Boolean);
            } else if (Array.isArray(data.destinations) && data.destinations.length > 0) {
              restored = data.destinations.map((d: any) => lookup.get(d.id) || lookup.get(d.slug) || d);
            } else if (Array.isArray(data.destinationIds) && data.destinationIds.length > 0) {
              restored = data.destinationIds
                .map((id: string) => lookup.get(id))
                .filter(Boolean) as Destination[];
            }

            if (restored.length > 0) {
              console.log('[PORTAL RESTORE] Restored saved journey from backend:', restored.length, 'items');
              setJourneyDestinations(restored);
            }
          }
        }
      } catch (err) {
        console.log('[PORTAL RESTORE] Active session journey loaded.');
      }
    }

    restoreBackendJourney();
  }, [countries]);

  // Keep in-progress journey mirrored to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(journeyDestinations));
    } catch {}
  }, [journeyDestinations]);

  const destinationLookup = flattenDestinations(countries);

  // Load journey from backend API on demand
  const handleLoadJourney = async (): Promise<{ ok: boolean; message: string }> => {
    try {
      const res = await fetch(getApiUrl('/api/journeys/latest'));
      if (!res.ok) {
        return { ok: false, message: 'No saved journey found on the server yet.' };
      }
      const data = await res.json();
      const lookup = destinationLookup;

      let restored: Destination[] = [];
      if (Array.isArray(data.journeyDestinations) && data.journeyDestinations.length > 0) {
        restored = data.journeyDestinations
          .sort((a: any, b: any) => (a.order || 0) - (b.order || 0))
          .map((jd: any) =>
            lookup.get(jd.destinationId) ||
            lookup.get(jd.destination?.slug) ||
            lookup.get(jd.destination?.id) ||
            jd.destination
          )
          .filter(Boolean);
      } else if (Array.isArray(data.destinations) && data.destinations.length > 0) {
        restored = data.destinations.map((d: any) => lookup.get(d.id) || lookup.get(d.slug) || d);
      } else if (Array.isArray(data.destinationIds) && data.destinationIds.length > 0) {
        restored = data.destinationIds.map((id: string) => lookup.get(id)).filter(Boolean) as Destination[];
      }

      if (restored.length === 0) {
        return { ok: false, message: 'Saved journey referenced destinations that could not be found.' };
      }
      setJourneyDestinations(restored);
      return { ok: true, message: `Loaded "${data.title || 'Journey'}" from the database.` };
    } catch {
      return { ok: false, message: 'Could not reach the server to load a saved journey.' };
    }
  };

  // Explicitly select a country (Globe Pin, Navbar COUNTRY dropdown, or Hero Pill)
  const handleSelectCountry = (country: Country) => {
    setSelectedCountry(country);
    setViewMode('ARRIVAL');
    setArrivalStage('APPROACH');
  };

  // Earth rotate -> center -> zoom sequence transition into country view
  useEffect(() => {
    if (viewMode === 'ARRIVAL' && arrivalStage === 'ARRIVED') {
      setViewMode('COUNTRY');
    }
  }, [viewMode, arrivalStage]);

  // Reset homepage state to neutral World state
  const handleResetToWorld = () => {
    setSelectedCountry(null);
    setViewMode('WORLD');
    setArrivalStage('SPACE');
    setSelectedLandmark(null);
  };

  // Select Landmark for detailed arrival
  const handleSelectLandmark = (dest: Destination) => {
    setSelectedLandmark(dest);
    setViewMode('LANDMARK');
  };

  // Trigger Portal Jump
  const handleTriggerPortalJump = (dest: Destination) => {
    setPortalJumpTarget(dest);
  };

  const handleCompletePortalJump = () => {
    if (portalJumpTarget) {
      setSelectedLandmark(portalJumpTarget);
      setPortalJumpTarget(null);
      setViewMode('LANDMARK');
    }
  };

  // Add/Remove destination in Visual Journey Builder
  const handleToggleJourney = (dest: Destination) => {
    if (journeyDestinations.some((item) => item.id === dest.id)) {
      setJourneyDestinations(journeyDestinations.filter((item) => item.id !== dest.id));
    } else {
      setJourneyDestinations([...journeyDestinations, dest]);
    }
  };

  const handleRemoveFromJourney = (destId: string) => {
    setJourneyDestinations(journeyDestinations.filter((item) => item.id !== destId));
  };

  const isGlobeVisible = viewMode === 'WORLD' || viewMode === 'ARRIVAL';
  const journeyDestinationIds = journeyDestinations.map((d) => d.id);

  return (
    <div className="min-h-screen bg-[#06070a] text-slate-100 relative font-sans overflow-x-hidden">
      {/* Universal Navigation Header Matching Reference Image */}
      <Navbar
        viewMode={viewMode}
        countries={countries}
        selectedCountry={selectedCountry}
        onSelectCountry={handleSelectCountry}
        onNavigateWorld={handleResetToWorld}
        onNavigateExplore={() => {
          if (selectedCountry) {
            setViewMode('COUNTRY');
            setArrivalStage('ARRIVED');
          }
        }}
        onNavigateJourney={() => {
          setViewMode('JOURNEY');
        }}
        onOpenAbout={() => setAboutOpen(true)}
        currentUser={currentUser}
        onOpenAuth={() => setAuthOpen(true)}
      />

      {/* SINGLE PERSISTENT REALISTIC 3D EARTH CANVAS */}
      <div
        className={`fixed inset-0 transition-opacity duration-700 pointer-events-auto ${
          isGlobeVisible ? 'opacity-100 z-10' : 'opacity-0 pointer-events-none -z-10'
        }`}
      >
        <EarthGlobe
          countries={countries}
          selectedCountry={selectedCountry}
          hoveredCountry={hoveredCountry}
          onHoverCountry={setHoveredCountry}
          onSelectCountry={handleSelectCountry}
          arrivalStage={arrivalStage}
          onStageChange={setArrivalStage}
          viewMode={viewMode}
        />
      </div>

      {/* VIEWMODE 1: WORLD (Unified Responsive Home Page UI Structure) */}
      {viewMode === 'WORLD' && (
        <div className="relative w-full h-screen overflow-hidden z-20 pointer-events-none flex flex-col justify-between p-3 pt-12 pb-3 sm:p-8 sm:pt-24 md:p-16">
          {/* Middle-Left Editorial Hero Container */}
          <div className="max-w-[280px] xs:max-w-xs sm:max-w-md my-auto pointer-events-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="space-y-2 sm:space-y-4"
            >
              <span className="text-[10px] sm:text-[11px] font-sans uppercase tracking-wider text-sky-400 font-semibold block">
                Interactive 3D Spatial Experience
              </span>
              <h1 className="text-[28px] xs:text-3xl sm:text-4xl md:text-5xl font-serif text-white tracking-tight font-semibold leading-[1.15] text-shadow-subtle">
                Explore the World.<br />
                <span className="text-sky-300 font-normal italic">Beyond Maps.</span>
              </h1>
              <p className="text-slate-300 font-sans text-xs sm:text-sm leading-relaxed max-w-xs">
                Choose a place. Enter its world. Explore iconic destinations.
              </p>

              {/* EXPLORE NOW Button */}
              <div className="pt-1 sm:pt-2">
                <button
                  onClick={() => handleSelectCountry(countries[0])}
                  className="px-4 py-2 sm:px-6 sm:py-3 rounded-full bg-white/10 hover:bg-sky-500/20 text-white font-semibold text-[11px] sm:text-xs font-sans tracking-wide border border-white/20 hover:border-sky-400/60 shadow-2xl transition-all flex items-center gap-2.5 group"
                >
                  <span>Explore Now</span>
                  <span className="group-hover:translate-x-1 transition-transform">→</span>
                </button>
              </div>
            </motion.div>
          </div>

          {/* Bottom Country Quick Selector Pills & Metadata Bar */}
          <div className="pointer-events-auto border-t border-white/10 pt-2.5 sm:pt-6 flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-3">
              {countries.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleSelectCountry(c)}
                  className="glass-panel hover:bg-sky-500/20 text-slate-200 hover:text-white px-2.5 py-1 sm:px-4 sm:py-2 rounded-full flex items-center gap-1.5 text-[11px] sm:text-xs font-medium tracking-wide transition-all border border-white/10 hover:border-sky-400"
                >
                  <FlagIcon code={c.code} />
                  <span>{c.name}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                </button>
              ))}
            </div>

            <span className="text-[9.5px] sm:text-[11px] font-mono text-slate-400 tracking-wider text-center sm:text-right">
              5 COUNTRIES • 25 REAL DESTINATIONS
            </span>
          </div>
        </div>
      )}

      {/* VIEWMODE 3: COUNTRY (Photorealistic Landing & Showcase Grid Matching Reference Image) */}
      {viewMode === 'COUNTRY' && selectedCountry && (
        <div className="relative w-full z-20">
          <SpatialEnvironment
            country={selectedCountry}
            countries={countries}
            onSelectCountry={handleSelectCountry}
            onExploreClick={() => {
              const isDesktop = window.innerWidth >= 768;
              const targetId = isDesktop
                ? 'discover-grid'
                : (document.getElementById('discover-cards-carousel') ? 'discover-cards-carousel' : 'discover-grid');
              const targetEl = document.getElementById(targetId) || document.getElementById('discover-grid');
              if (targetEl) targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }}
          />

          <DiscoverDestinationsGrid
            country={selectedCountry}
            destinations={selectedCountry.destinations}
            onSelectDestination={handleSelectLandmark}
            onAddToJourney={handleToggleJourney}
            journeyDestinationIds={journeyDestinationIds}
          />
        </div>
      )}

      {/* VIEWMODE 4: LANDMARK EXPERIENCE (Full-Screen Detail Matching Reference Image) */}
      {viewMode === 'LANDMARK' && selectedLandmark && (
        <div className="relative w-full z-20">
          <LandmarkExperience
            destination={selectedLandmark}
            onBack={() => setViewMode('COUNTRY')}
            onJumpToNext={() => {
              if (!selectedCountry) return;
              const currentIdx = selectedCountry.destinations.findIndex(
                (d) => d.id === selectedLandmark.id
              );
              const nextIdx = (currentIdx + 1) % selectedCountry.destinations.length;
              handleTriggerPortalJump(selectedCountry.destinations[nextIdx]);
            }}
            onToggleJourney={handleToggleJourney}
            inJourney={journeyDestinationIds.includes(selectedLandmark.id)}
          />
        </div>
      )}

      {/* VIEWMODE 5: VISUAL JOURNEY BUILDER (Matching Bottom-Right Reference Image) */}
      {viewMode === 'JOURNEY' && (
        <div className="relative w-full z-20">
          <VisualJourneyBuilder
            journeyDestinations={journeyDestinations}
            onRemoveDestination={handleRemoveFromJourney}
            onReorderDestinations={setJourneyDestinations}
            onClearJourney={() => setJourneyDestinations([])}
            onSelectDestination={handleSelectLandmark}
            onLoadJourney={handleLoadJourney}
          />
        </div>
      )}

      {/* PORTAL JUMP TRANSITION */}
      {portalJumpTarget && (
        <PortalJump
          targetDestination={portalJumpTarget}
          onJumpComplete={handleCompletePortalJump}
        />
      )}

      {/* ABOUT MODAL */}
      <AboutModal isOpen={aboutOpen} onClose={() => setAboutOpen(false)} />

      {/* AUTHENTICATION MODAL */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        currentUser={currentUser}
        onUserLogin={setCurrentUser}
        onLogout={() => setCurrentUser(null)}
      />
    </div>
  );
};
