import { Compass, Layers, List, Orbit, RotateCcw, Search } from 'lucide-react';
import type { Map3DMode } from '../types/tour';

interface MapControlRailProps {
  mapMode: Map3DMode;
  isOrbiting: boolean;
  isSearchOpen: boolean;
  isItineraryOpen: boolean;
  hasTopBanner?: boolean;
  onToggleSearch: () => void;
  onToggleItinerary: () => void;
  onToggleOrbit: () => void;
  onCycleMapMode: () => void;
  onResetCamera: () => void;
}

const MODE_LABELS: Record<Map3DMode, string> = {
  SATELLITE: 'Satellite',
  HYBRID: 'Hybrid',
  ROADMAP: 'Roadmap',
};

/**
 * Slim floating right-edge control rail for map utilities.
 * Keeps the top navigation bar uncluttered while giving one-tap access to
 * Places search, itinerary overview, 360° orbit, map mode, and camera reset.
 */
export function MapControlRail({
  mapMode,
  isOrbiting,
  isSearchOpen,
  isItineraryOpen,
  hasTopBanner = false,
  onToggleSearch,
  onToggleItinerary,
  onToggleOrbit,
  onCycleMapMode,
  onResetCamera,
}: MapControlRailProps) {
  return (
    <aside
      aria-label="Map controls"
      className={`fixed right-4 sm:right-6 z-30 flex flex-col gap-1.5 p-1.5 rounded-xl bg-[#0C0F14]/78 backdrop-blur-xl border border-white/12 shadow-xl ${
        hasTopBanner ? 'top-28' : 'top-20'
      }`}
    >
      <button
        type="button"
        onClick={onToggleSearch}
        aria-label="Search destinations"
        aria-pressed={isSearchOpen}
        title="Search places"
        className={`w-9 h-9 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 ${
          isSearchOpen
            ? 'bg-[#E5A93C] text-[#090B0F]'
            : 'text-white/80 hover:text-white hover:bg-white/10'
        }`}
      >
        <Search className="w-4 h-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onToggleItinerary}
        aria-label="Open city itinerary"
        aria-pressed={isItineraryOpen}
        title="Cities & stops"
        className={`w-9 h-9 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 ${
          isItineraryOpen
            ? 'bg-[#E5A93C] text-[#090B0F]'
            : 'text-white/80 hover:text-white hover:bg-white/10'
        }`}
      >
        <List className="w-4 h-4" aria-hidden="true" />
      </button>

      <div className="h-px bg-white/10 my-0.5" aria-hidden="true" />

      <button
        type="button"
        onClick={onToggleOrbit}
        aria-label={isOrbiting ? 'Stop 360 degree orbit' : 'Start 360 degree orbit'}
        aria-pressed={isOrbiting}
        title={isOrbiting ? 'Stop orbit' : 'Orbit landmark'}
        className={`w-9 h-9 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 ${
          isOrbiting
            ? 'bg-[#E5A93C] text-[#090B0F]'
            : 'text-white/80 hover:text-white hover:bg-white/10'
        }`}
      >
        <Orbit className="w-4 h-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onCycleMapMode}
        aria-label={`Map mode: ${MODE_LABELS[mapMode]}. Click to switch`}
        title={`Mode: ${MODE_LABELS[mapMode]}`}
        className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60"
      >
        <Layers className="w-4 h-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onResetCamera}
        aria-label="Reset camera to curated landmark shot"
        title="Reset camera angle"
        className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60"
      >
        <RotateCcw className="w-4 h-4" aria-hidden="true" />
      </button>

      <div
        className="pt-1 border-t border-white/10 flex flex-col items-center justify-center"
        title={`Current basemap: ${MODE_LABELS[mapMode]}`}
      >
        <Compass className="w-3.5 h-3.5 text-[#E5A93C]" aria-hidden="true" />
        <span className="text-[9px] font-mono text-white/55 mt-0.5 leading-none">
          {MODE_LABELS[mapMode].slice(0, 3).toUpperCase()}
        </span>
      </div>
    </aside>
  );
}
