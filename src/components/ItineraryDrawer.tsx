import { useMemo, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import { getTotalDistrictCount, getTotalLandmarkCount } from '../data/tours';
import type { CityId, CityTour, LandmarkStop, ResolvedLandmarkPlace } from '../types/tour';
import { formatAltitude, formatAngle, formatRange } from '../utils/camera';

interface ItineraryDrawerProps {
  isOpen: boolean;
  cities: CityTour[];
  activeCity: CityTour;
  activeStopIndex: number;
  resolvedByCity: Record<string, Record<string, ResolvedLandmarkPlace>>;
  hasTopBanner?: boolean;
  onSelectCity: (cityId: CityId) => void;
  onSelectDistrictStop: (cityId: CityId, stopIndex: number) => void;
  onClose: () => void;
}

interface SearchEntry {
  city: CityTour;
  stop: LandmarkStop;
  stopIndex: number;
}

/**
 * Searchable Bangladesh explorer presenting all 8 divisions, 64 districts,
 * and 84 landmarks. Filtering is 100% client-side (zero API quota usage).
 */
export function ItineraryDrawer({
  isOpen,
  cities,
  activeCity,
  activeStopIndex,
  resolvedByCity,
  hasTopBanner = false,
  onSelectCity,
  onSelectDistrictStop,
  onClose,
}: ItineraryDrawerProps) {
  const [filterText, setFilterText] = useState('');

  const totalDistricts = useMemo(() => getTotalDistrictCount(), []);
  const totalStops = useMemo(() => getTotalLandmarkCount(), []);

  const normalizedFilter = filterText.trim().toLowerCase();

  const searchMatches = useMemo<SearchEntry[]>(() => {
    if (!normalizedFilter) return [];
    const matches: SearchEntry[] = [];
    for (const city of cities) {
      city.stops.forEach((stop, stopIndex) => {
        const haystack =
          `${stop.district} ${city.name} ${stop.title} ${stop.chapterLabel}`.toLowerCase();
        if (haystack.includes(normalizedFilter)) {
          matches.push({ city, stop, stopIndex });
        }
      });
    }
    return matches;
  }, [cities, normalizedFilter]);

  if (!isOpen) return null;

  const activeDistrictCount = new Set(activeCity.stops.map((s) => s.district)).size;

  return (
    <aside
      role="dialog"
      aria-label="Bangladesh 64-district explorer"
      className={`fixed left-0 bottom-0 z-50 w-full max-w-[400px] bg-[#0B0E13]/96 backdrop-blur-2xl border-r border-white/12 shadow-2xl flex flex-col ${
        hasTopBanner ? 'top-10' : 'top-0'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 shrink-0">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">Bangladesh explorer</h2>
          <p className="text-xs text-white/55 mt-0.5">
            {cities.length} divisions · {totalDistricts} districts · {totalStops} landmarks
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close district explorer"
          className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Zero-API instant local filter across all 64 districts */}
      <div className="px-5 pt-3 pb-3 border-b border-white/10 shrink-0">
        <label className="relative flex items-center">
          <Search
            className="w-4 h-4 text-white/40 absolute left-3 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter 64 districts or landmarks..."
            className="w-full h-9 pl-9 pr-8 rounded-lg bg-white/[0.06] border border-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:border-[#E5A93C]/60 focus:bg-white/[0.09] transition-colors"
            aria-label="Filter all 64 districts or landmarks"
          />
          {filterText && (
            <button
              type="button"
              onClick={() => setFilterText('')}
              aria-label="Clear filter"
              className="absolute right-2 p-1 text-white/45 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </label>
        {hasTopBanner && (
          <p className="text-[11px] text-amber-200/85 mt-2 leading-snug">
            Free API quota reached — new Google lookups are stopped; all 64 districts remain browsable offline.
          </p>
        )}
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto hud-scroll px-5 py-4 space-y-5">
        {normalizedFilter ? (
          <section aria-label="Matching districts and landmarks">
            <p className="text-xs font-medium text-white/55 mb-2.5">
              {searchMatches.length} {searchMatches.length === 1 ? 'match' : 'matches'} across Bangladesh
            </p>
            {searchMatches.length === 0 ? (
              <p className="text-xs text-white/50 py-6 text-center">
                No district or landmark matched &ldquo;{filterText.trim()}&rdquo;.
              </p>
            ) : (
              <ol className="space-y-1.5">
                {searchMatches.map(({ city, stop, stopIndex }) => {
                  const isActive = city.id === activeCity.id && stopIndex === activeStopIndex;
                  const livePlace = resolvedByCity[city.id]?.[stop.id];
                  return (
                    <li key={stop.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDistrictStop(city.id, stopIndex);
                          onClose();
                        }}
                        className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 ${
                          isActive
                            ? 'bg-white/12 text-white border border-[#E5A93C]/40'
                            : 'hover:bg-white/[0.06] text-white/85 border border-transparent'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white truncate">
                              {livePlace?.displayName || stop.title}
                            </p>
                            {livePlace && (
                              <span
                                className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#E5A93C] shrink-0"
                                title="Cached live Google data"
                              >
                                <Check className="w-3 h-3" aria-hidden="true" />
                                Cached
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-white/55 mt-0.5 truncate">
                            {stop.district} District · {city.name} Division
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        ) : (
          <>
            {/* Compact 2-column grid of all 8 division aerial cards */}
            <section aria-label="Select division">
              <h3 className="text-xs font-medium text-white/55 mb-2.5">All 8 divisions</h3>
              <div className="grid grid-cols-2 gap-2">
                {cities.map((city) => {
                  const isSelected = city.id === activeCity.id;
                  const districtCount = new Set(city.stops.map((s) => s.district)).size;
                  return (
                    <button
                      key={city.id}
                      type="button"
                      onClick={() => onSelectCity(city.id)}
                      className={`group flex flex-col overflow-hidden rounded-xl text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 border ${
                        isSelected
                          ? 'bg-[#E5A93C]/14 border-[#E5A93C]/60'
                          : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.07]'
                      }`}
                    >
                      <div className="w-full h-14 overflow-hidden bg-white/10">
                        <img
                          src={city.heroImage}
                          alt={`${city.name} aerial view`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="px-2.5 py-2">
                        <p className="text-xs font-semibold text-white truncate">{city.name}</p>
                        <p className="text-[11px] text-white/55 truncate">
                          {districtCount} districts · {city.stops.length} places
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Active division districts & landmarks */}
            <section
              aria-label={`${activeCity.name} division districts and landmarks`}
              className="pt-4 border-t border-white/10"
            >
              <div className="mb-3">
                <h3 className="font-display text-base font-semibold text-white">
                  {activeCity.name} Division
                </h3>
                <p className="text-xs text-white/55 mt-0.5">
                  {activeDistrictCount} districts · {activeCity.stops.length} landmarks
                </p>
                <p className="text-xs text-white/60 mt-1.5 leading-relaxed">{activeCity.tagline}</p>
              </div>

              <ol className="space-y-1.5">
                {activeCity.stops.map((stop, index) => {
                  const isActive = index === activeStopIndex;
                  const livePlace = resolvedByCity[activeCity.id]?.[stop.id];
                  return (
                    <li key={stop.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDistrictStop(activeCity.id, index);
                          onClose();
                        }}
                        className={`w-full flex items-start gap-3 p-3 rounded-xl text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 ${
                          isActive
                            ? 'bg-white/10 text-white'
                            : 'hover:bg-white/[0.06] text-white/80'
                        }`}
                      >
                        <span
                          className={`font-mono tabular-nums text-[11px] font-semibold w-6 h-6 rounded-full inline-flex items-center justify-center shrink-0 mt-0.5 ${
                            isActive
                              ? 'bg-[#E5A93C] text-[#090B0F]'
                              : 'bg-white/10 text-white/75'
                          }`}
                        >
                          {stop.stopNumber}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-semibold text-white truncate">
                              {livePlace?.displayName || stop.title}
                            </p>
                            {livePlace && (
                              <Check
                                className="w-3.5 h-3.5 text-[#E5A93C] shrink-0"
                                aria-label="Cached live Google data"
                              />
                            )}
                          </div>
                          <p className="text-xs text-white/55 mt-0.5 truncate">{stop.chapterLabel}</p>
                          <p className="font-mono tabular-nums text-[11px] text-white/45 mt-1">
                            Alt {formatAltitude(stop.camera.altitude)} · Tilt{' '}
                            {formatAngle(stop.camera.tilt)} · Range {formatRange(stop.camera.range)}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </section>
          </>
        )}
      </div>
    </aside>
  );
}
