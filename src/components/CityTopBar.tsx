import { Pause, Play } from 'lucide-react';
import type { CityId, CityTour } from '../types/tour';

interface CityTopBarProps {
  cities: CityTour[];
  activeCityId: CityId;
  activeStopIndex: number;
  isAutoPlaying: boolean;
  hasTopBanner?: boolean;
  onSelectCity: (cityId: CityId) => void;
  onSelectStopIndex: (index: number) => void;
  onToggleAutoPlay: () => void;
  onOpenItinerary: () => void;
}

const SHORT_STOP_LABELS: Record<string, string> = {
  'dhaka-parliament': 'Parliament',
  'dhaka-lalbagh': 'Lalbagh Fort',
  'dhaka-ahsan-manzil': 'Ahsan Manzil',
  'dhaka-shaheed-minar': 'Shaheed Minar',
  'dhaka-curzon-hall': 'Curzon Hall',
};

/**
 * Clean 3-zone floating top bar:
 * Zone 1: Single wordmark ("Meridian")
 * Zone 2: When one district is active, displays its landmark stops directly;
 *         when multiple districts are added, displays district switcher links.
 * Zone 3: Single primary action ("Start Tour" / "Pause Tour")
 */
export function CityTopBar({
  cities,
  activeCityId,
  activeStopIndex,
  isAutoPlaying,
  hasTopBanner = false,
  onSelectCity,
  onSelectStopIndex,
  onToggleAutoPlay,
  onOpenItinerary,
}: CityTopBarProps) {
  const activeCity = cities.find((c) => c.id === activeCityId) ?? cities[0];
  const singleDistrictMode = cities.length === 1;

  return (
    <header
      className={`fixed left-0 right-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between gap-8 bg-gradient-to-b from-[#090B0F]/85 via-[#090B0F]/55 to-transparent backdrop-blur-[2px] ${
        hasTopBanner ? 'top-10' : 'top-0'
      }`}
    >
      {/* Zone 1: Brand wordmark only */}
      <button
        type="button"
        onClick={onOpenItinerary}
        className="font-display text-lg font-semibold tracking-tight text-white hover:text-[#F3C46B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 rounded px-1"
        aria-label="Open tour itinerary"
      >
        Meridian
      </button>

      {/* Zone 2: Single-line navigation across all 8 Bangladesh divisions */}
      <nav
        aria-label={singleDistrictMode ? `${activeCity.name} landmarks` : 'Bangladesh division tours'}
        className="hidden lg:flex items-center gap-4 xl:gap-6 min-w-0"
      >
        {singleDistrictMode
          ? activeCity.stops.map((stop, index) => {
              const isActive = index === activeStopIndex;
              const label = SHORT_STOP_LABELS[stop.id] ?? stop.title;
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => onSelectStopIndex(index)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 rounded ${
                    isActive ? 'text-white' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {label}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#E5A93C]"
                    />
                  )}
                </button>
              );
            })
          : cities.map((city) => {
              const isActive = city.id === activeCityId;
              return (
                <button
                  key={city.id}
                  type="button"
                  onClick={() => onSelectCity(city.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 rounded ${
                    isActive ? 'text-white' : 'text-white/65 hover:text-white'
                  }`}
                >
                  {city.name}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] rounded-full bg-[#E5A93C]"
                    />
                  )}
                </button>
              );
            })}
      </nav>

      {/* Compact active division switcher for tablet & mobile */}
      <button
        type="button"
        onClick={onOpenItinerary}
        className="lg:hidden text-xs font-medium text-white/80 hover:text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 rounded px-2 py-1"
      >
        {activeCity.name} <span className="text-white/40 ml-1">({activeCity.stops.length})</span>
      </button>

      {/* Zone 3: Single action button (frosted glass so dock Next stop remains focal anchor) */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onToggleAutoPlay}
          aria-pressed={isAutoPlaying}
          className={`inline-flex items-center gap-2 h-9 px-4 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3C46B] ${
            isAutoPlaying
              ? 'bg-[#E5A93C]/20 text-[#F3C46B] border border-[#E5A93C]/50 hover:bg-[#E5A93C]/28'
              : 'bg-white/12 text-white border border-white/20 hover:bg-white/20'
          }`}
        >
          {isAutoPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pause Tour</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Start Tour</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
