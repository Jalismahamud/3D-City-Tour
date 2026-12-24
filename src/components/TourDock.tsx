import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Navigation,
  Orbit,
  Pause,
  Play,
  SlidersHorizontal,
} from 'lucide-react';
import type {
  CameraRig,
  CameraShotId,
  CityTour,
  CustomDestination,
  LandmarkStop,
  LiveCameraReadout,
  ResolvedLandmarkPlace,
} from '../types/tour';
import {
  CAMERA_LIMITS,
  CAMERA_SHOTS,
  computeTourProgress,
  formatAltitude,
  formatAngle,
  formatHeadingCardinal,
  formatRange,
  formatStopCounter,
} from '../utils/camera';
import { PlacesDetailsWidget } from './PlacesDetailsWidget';

interface TourDockProps {
  city: CityTour;
  activeStop: LandmarkStop;
  activeStopIndex: number;
  nextStop: LandmarkStop;
  resolvedPlace: ResolvedLandmarkPlace | null;
  customDestination: CustomDestination | null;
  isResolvingCity: boolean;
  hasLookupError: boolean;
  hasApiKey: boolean;
  quotaExceeded?: boolean;
  targetCamera: CameraRig;
  liveCamera: LiveCameraReadout | null;
  activeShot: CameraShotId;
  isExpanded: boolean;
  isAutoPlaying: boolean;
  isOrbiting: boolean;
  onToggleExpanded: () => void;
  onPrevStop: () => void;
  onNextStop: () => void;
  onToggleAutoPlay: () => void;
  onToggleOrbit: () => void;
  onSelectShot: (shotId: CameraShotId) => void;
  onUpdateCameraField: (field: 'altitude' | 'tilt' | 'heading' | 'range', value: number) => void;
  onFlyToCurrent: () => void;
  onOpenFullDetails: () => void;
  onClearCustomDestination: () => void;
}

type DockTab = 'place' | 'highlights' | 'camera';

/**
 * Collapsible obsidian frosted bottom dock combining:
 * - Compact playback/navigation bar (always visible)
 * - Live Places UI Kit (<gmp-place-details-compact>)
 * - Editorial landmark highlights & light tips
 * - Interactive 3D camera rig controls (altitude, tilt, heading, range) & next-stop preview
 */
export function TourDock({
  city,
  activeStop,
  activeStopIndex,
  nextStop,
  resolvedPlace,
  customDestination,
  isResolvingCity,
  hasLookupError,
  hasApiKey,
  quotaExceeded = false,
  targetCamera,
  liveCamera,
  activeShot,
  isExpanded,
  isAutoPlaying,
  isOrbiting,
  onToggleExpanded,
  onPrevStop,
  onNextStop,
  onToggleAutoPlay,
  onToggleOrbit,
  onSelectShot,
  onUpdateCameraField,
  onFlyToCurrent,
  onOpenFullDetails,
  onClearCustomDestination,
}: TourDockProps) {
  const [mobileTab, setMobileTab] = useState<DockTab>('place');

  const displayTitle =
    customDestination?.displayName ?? resolvedPlace?.displayName ?? activeStop.title;
  const progressPct = computeTourProgress(activeStopIndex, city.stops.length);
  const shownAltitude = liveCamera?.altitude ?? targetCamera.altitude;
  const shownTilt = liveCamera?.tilt ?? targetCamera.tilt;
  const shownHeading = liveCamera?.heading ?? targetCamera.heading;
  const shownRange = liveCamera?.range ?? targetCamera.range;

  const effectivePlace: ResolvedLandmarkPlace | null = customDestination
    ? customDestination.placeId && customDestination.placeInstance
      ? {
          stopId: 'custom',
          placeId: customDestination.placeId,
          displayName: customDestination.displayName,
          location: customDestination.location,
          formattedAddress: customDestination.formattedAddress,
          placeInstance: customDestination.placeInstance,
        }
      : null
    : resolvedPlace;

  return (
    <section
      aria-label="Landmark tour dock"
      className="fixed bottom-0 left-0 right-0 z-30 pointer-events-none px-3 sm:px-6 pb-3 sm:pb-5"
    >
      <div className="pointer-events-auto mx-auto max-w-[1360px] rounded-2xl bg-[#0B0E13]/88 backdrop-blur-2xl border border-white/12 shadow-[0_24px_64px_rgba(0,0,0,0.6)] overflow-hidden">
        {/* Hairline tour progress bar */}
        <div className="h-[2px] w-full bg-white/10" aria-hidden="true">
          <div
            className="h-full bg-[#E5A93C] transition-[width] duration-500 ease-out"
            style={{ width: `${customDestination ? 100 : progressPct}%` }}
          />
        </div>

        {/* Always-visible compact tour bar */}
        <div className="flex items-center justify-between gap-4 px-4 sm:px-5 py-3">
          {/* Active stop summary */}
          <div className="flex items-center gap-3.5 min-w-0 flex-1">
            <span className="font-mono tabular-nums text-xs font-medium text-[#E5A93C] shrink-0">
              {customDestination ? 'FREE' : formatStopCounter(activeStopIndex, city.stops.length)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 min-w-0">
                <h1 className="font-display text-base sm:text-lg font-semibold text-white truncate">
                  {displayTitle}
                </h1>
                {customDestination && (
                  <button
                    type="button"
                    onClick={onClearCustomDestination}
                    className="text-xs font-medium text-[#E5A93C] hover:text-[#F3C46B] underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Return to tour
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-white/55 truncate mt-0.5">
                <span className="truncate">
                  {customDestination ? 'Custom destination' : city.name}
                </span>
                <span aria-hidden="true" className="hidden sm:inline">·</span>
                <span className="hidden sm:inline truncate">
                  {customDestination ? customDestination.formattedAddress || 'Searched place' : activeStop.chapterLabel}
                </span>
                <span aria-hidden="true" className="hidden md:inline">
                  ·
                </span>
                <span className="hidden md:inline font-mono tabular-nums whitespace-nowrap">
                  {formatRange(shownRange)} / {formatAngle(shownTilt)} tilt
                </span>
              </div>
            </div>
          </div>

          {/* Tour navigation controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={onPrevStop}
              aria-label="Previous landmark stop"
              className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleAutoPlay}
              aria-label={isAutoPlaying ? 'Pause guided tour' : 'Play guided tour'}
              aria-pressed={isAutoPlaying}
              className="hidden sm:inline-flex w-9 h-9 rounded-lg items-center justify-center bg-white/10 text-white hover:bg-white/18 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60"
            >
              {isAutoPlaying ? (
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onNextStop}
              aria-label="Next landmark stop"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#E5A93C] text-[#090B0F] hover:bg-[#F3C46B] text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F3C46B]"
            >
              <span className="hidden sm:inline">Next stop</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleExpanded}
              aria-expanded={isExpanded}
              aria-label={isExpanded ? 'Collapse tour dock' : 'Expand tour dock'}
              className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" aria-hidden="true" />
              ) : (
                <ChevronUp className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Collapsible expanded details drawer */}
        {isExpanded && (
          <div className="border-t border-white/10">
            {/* Mobile segmented tabs */}
            <div
              role="tablist"
              aria-label="Dock panels"
              className="flex lg:hidden items-center gap-1 px-4 pt-3 pb-1"
            >
              {(['place', 'highlights', 'camera'] as DockTab[]).map((tab) => {
                const isSelected = mobileTab === tab;
                const label =
                  tab === 'place' ? 'Place' : tab === 'highlights' ? 'Highlights' : 'Camera';
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setMobileTab(tab)}
                    className={`flex-1 h-8 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      isSelected
                        ? 'bg-white/14 text-white'
                        : 'text-white/55 hover:text-white hover:bg-white/[0.06]'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {/* 3-column desktop layout / single active tab on mobile */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-0 px-4 sm:px-5 py-4 max-h-[340px] overflow-y-auto hud-scroll">
              {/* Column 1: Live Google Places UI Kit details */}
              <div
                className={`lg:col-span-4 lg:pr-6 ${
                  mobileTab === 'place' ? 'block' : 'hidden lg:block'
                }`}
              >
                <PlacesDetailsWidget
                  resolvedPlace={effectivePlace}
                  fallbackTitle={displayTitle}
                  isResolving={isResolvingCity}
                  hasLookupError={hasLookupError}
                  hasApiKey={hasApiKey}
                  quotaExceeded={quotaExceeded}
                  onOpenFullDetails={onOpenFullDetails}
                />
              </div>

              {/* Column 2: Editorial tour highlights & best light */}
              <div
                className={`lg:col-span-4 lg:px-6 lg:border-l lg:border-white/10 min-w-0 ${
                  mobileTab === 'highlights' ? 'block' : 'hidden lg:block'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-medium text-white/60">Highlights</span>
                  {!customDestination && (
                    <span className="text-xs text-white/45 truncate">
                      {activeStop.chapterLabel}
                    </span>
                  )}
                </div>

                {customDestination ? (
                  <p className="text-xs sm:text-sm text-white/75 leading-relaxed">
                    Exploring a custom destination outside the curated {city.name} itinerary. Adjust the camera rig to frame your shot, or return to the tour to resume guided stops.
                  </p>
                ) : (
                  <>
                    <p className="text-xs sm:text-[13px] text-white/80 leading-relaxed mb-2.5">
                      {activeStop.summary}
                    </p>
                    <ul className="space-y-1.5 text-xs text-white/65 leading-snug">
                      {activeStop.highlights.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span
                            aria-hidden="true"
                            className="mt-1.5 w-1 h-1 rounded-full bg-[#E5A93C] shrink-0"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-[11px] text-[#E5A93C]/90 mt-3 leading-snug">
                      Best light: {activeStop.bestTimeNote}
                    </p>
                  </>
                )}
              </div>

              {/* Column 3: Custom camera rig & next stop preview */}
              <div
                className={`lg:col-span-4 lg:pl-6 lg:border-l lg:border-white/10 flex flex-col gap-3 min-w-0 ${
                  mobileTab === 'camera' ? 'block' : 'hidden lg:block'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-white/60">
                    <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Camera rig</span>
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={onFlyToCurrent}
                      className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md bg-white/[0.08] hover:bg-white/[0.16] text-[11px] font-medium text-white transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60"
                    >
                      <Navigation className="w-3 h-3" aria-hidden="true" />
                      <span>Fly to</span>
                    </button>
                    <button
                      type="button"
                      onClick={onToggleOrbit}
                      aria-pressed={isOrbiting}
                      className={`inline-flex items-center gap-1 h-7 px-2.5 rounded-md text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 ${
                        isOrbiting
                          ? 'bg-[#E5A93C] text-[#090B0F]'
                          : 'bg-white/[0.08] hover:bg-white/[0.16] text-white'
                      }`}
                    >
                      <Orbit className="w-3 h-3" aria-hidden="true" />
                      <span>Orbit</span>
                    </button>
                  </div>
                </div>

                {/* Camera shot presets */}
                <div className="grid grid-cols-4 gap-1 p-0.5 rounded-lg bg-white/[0.05]">
                  {CAMERA_SHOTS.map((shot) => {
                    const isSelected = activeShot === shot.id;
                    return (
                      <button
                        key={shot.id}
                        type="button"
                        onClick={() => onSelectShot(shot.id)}
                        title={shot.description}
                        aria-pressed={isSelected}
                        className={`h-7 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 ${
                          isSelected
                            ? 'bg-white/16 text-white'
                            : 'text-white/55 hover:text-white'
                        }`}
                      >
                        {shot.label}
                      </button>
                    );
                  })}
                </div>

                {/* Sliders for Altitude, Tilt, Heading, Range */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5">
                  <label className="block">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-white/55">Altitude</span>
                      <span className="font-mono tabular-nums text-white/90">
                        {formatAltitude(shownAltitude)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={CAMERA_LIMITS.minAltitude}
                      max={600}
                      step={5}
                      value={Math.min(600, targetCamera.altitude)}
                      onChange={(e) => onUpdateCameraField('altitude', Number(e.target.value))}
                      className="camera-slider"
                      aria-label="Camera altitude in meters"
                    />
                  </label>

                  <label className="block">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-white/55">Tilt</span>
                      <span className="font-mono tabular-nums text-white/90">
                        {formatAngle(shownTilt)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={CAMERA_LIMITS.minTilt}
                      max={CAMERA_LIMITS.maxTilt}
                      step={1}
                      value={targetCamera.tilt}
                      onChange={(e) => onUpdateCameraField('tilt', Number(e.target.value))}
                      className="camera-slider"
                      aria-label="Camera tilt in degrees"
                    />
                  </label>

                  <label className="block">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-white/55">Heading</span>
                      <span className="font-mono tabular-nums text-white/90">
                        {formatHeadingCardinal(shownHeading)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={359}
                      step={1}
                      value={Math.round(targetCamera.heading)}
                      onChange={(e) => onUpdateCameraField('heading', Number(e.target.value))}
                      className="camera-slider"
                      aria-label="Camera heading in degrees"
                    />
                  </label>

                  <label className="block">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="text-white/55">Range</span>
                      <span className="font-mono tabular-nums text-white/90">
                        {formatRange(shownRange)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={CAMERA_LIMITS.minRange}
                      max={4000}
                      step={20}
                      value={Math.min(4000, targetCamera.range)}
                      onChange={(e) => onUpdateCameraField('range', Number(e.target.value))}
                      className="camera-slider"
                      aria-label="Camera range distance in meters"
                    />
                  </label>
                </div>

                {/* Next-stop jump cue */}
                <button
                  type="button"
                  onClick={onNextStop}
                  className="mt-1 w-full flex items-center justify-between gap-2 pt-2.5 border-t border-white/10 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 rounded"
                >
                  <div className="min-w-0">
                    <span className="block text-[11px] text-white/45">Up next</span>
                    <span className="block text-xs font-semibold text-white group-hover:text-[#F3C46B] transition-colors truncate">
                      {nextStop.title} · {nextStop.chapterLabel}
                    </span>
                  </div>
                  <ArrowRight
                    className="w-3.5 h-3.5 text-white/45 group-hover:text-[#E5A93C] group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
