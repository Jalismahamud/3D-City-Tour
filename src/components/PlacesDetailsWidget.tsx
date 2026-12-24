import { useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import type { ResolvedLandmarkPlace } from '../types/tour';

interface PlacesDetailsWidgetProps {
  /** Live Place object or Place ID returned by Places API (New). */
  resolvedPlace: ResolvedLandmarkPlace | null;
  /** Editorial landmark title displayed while live Places UI Kit resolves. */
  fallbackTitle: string;
  /** Whether a search lookup is currently in flight. */
  isResolving: boolean;
  /** Whether live Places lookup returned an error (e.g. offline/quota). */
  hasLookupError: boolean;
  /** Whether Google Maps API key is configured. */
  hasApiKey: boolean;
  /** Whether the free API quota limit has been reached (halts new calls). */
  quotaExceeded?: boolean;
  /** Opens the full <gmp-place-details> side sheet. */
  onOpenFullDetails: () => void;
}

/**
 * Wraps the Google Maps Platform Places UI Kit <gmp-place-details-compact>
 * web component imperatively so complex Place objects pass cleanly (CF8).
 */
export function PlacesDetailsWidget({
  resolvedPlace,
  fallbackTitle,
  isResolving,
  hasLookupError,
  hasApiKey,
  quotaExceeded = false,
  onOpenFullDetails,
}: PlacesDetailsWidgetProps) {
  const placesLibrary = useMapsLibrary('places');
  const hostRef = useRef<HTMLDivElement | null>(null);
  const detailsElRef = useRef<HTMLElement | null>(null);
  const requestElRef = useRef<HTMLElement | null>(null);
  const [widgetState, setWidgetState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');

  const placeKey = resolvedPlace?.placeId ?? '';
  const resolvedPlaceRef = useRef(resolvedPlace);
  useEffect(() => {
    resolvedPlaceRef.current = resolvedPlace;
  });

  // Imperatively build <gmp-place-details-compact> only once a live placeKey is ready
  // so <gmp-place-details-place-request> never emits an empty-place warning on boot.
  useEffect(() => {
    const host = hostRef.current;
    if (!placesLibrary || !host || !placeKey || quotaExceeded) {
      if (host) host.innerHTML = '';
      detailsElRef.current = null;
      requestElRef.current = null;
      setWidgetState('idle');
      return;
    }

    const detailsEl = document.createElement('gmp-place-details-compact');
    detailsEl.setAttribute('orientation', 'horizontal');
    detailsEl.setAttribute('truncation-preferred', '');
    detailsEl.style.width = '100%';
    detailsEl.style.maxWidth = '100%';
    detailsEl.style.margin = '0';
    detailsEl.style.padding = '0';
    detailsEl.style.border = 'none';
    detailsEl.style.borderRadius = '0.75rem';
    detailsEl.style.backgroundColor = 'transparent';
    detailsEl.style.colorScheme = 'dark';

    const requestEl = document.createElement('gmp-place-details-place-request');
    const currentPlace = resolvedPlaceRef.current;
    if (currentPlace?.placeInstance) {
      requestEl.place = currentPlace.placeInstance;
    } else {
      requestEl.setAttribute('place', placeKey);
    }

    const mediaEl = document.createElement('gmp-place-media');
    mediaEl.setAttribute('lightbox-preferred', '');
    const nameEl = document.createElement('gmp-place-name');
    const ratingEl = document.createElement('gmp-place-rating');
    const typeEl = document.createElement('gmp-place-type');
    const openNowEl = document.createElement('gmp-place-open-now-status');
    const accessEl = document.createElement('gmp-place-accessible-entrance-icon');
    const attributionEl = document.createElement('gmp-place-attribution');
    attributionEl.setAttribute('light-scheme-color', 'gray');
    attributionEl.setAttribute('dark-scheme-color', 'white');

    detailsEl.append(
      requestEl,
      mediaEl,
      nameEl,
      ratingEl,
      typeEl,
      openNowEl,
      accessEl,
      attributionEl
    );

    const handleLoad = () => setWidgetState('ready');
    const handleError = (event: Event) => {
      const detail = String((event as CustomEvent)?.detail ?? '');
      if (/quota|429|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT/i.test(detail)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setWidgetState('error');
    };

    detailsEl.addEventListener('gmp-load', handleLoad);
    detailsEl.addEventListener('gmp-error', handleError);

    setWidgetState('loading');
    host.innerHTML = '';
    host.appendChild(detailsEl);
    detailsElRef.current = detailsEl;
    requestElRef.current = requestEl;

    return () => {
      detailsEl.removeEventListener('gmp-load', handleLoad);
      detailsEl.removeEventListener('gmp-error', handleError);
      detailsElRef.current = null;
      requestElRef.current = null;
    };
  }, [placesLibrary, placeKey, quotaExceeded]);

  const showFallback =
    !hasApiKey ||
    quotaExceeded ||
    hasLookupError ||
    widgetState === 'error' ||
    (!resolvedPlace && !isResolving);

  return (
    <div className="flex flex-col gap-2.5 min-w-0 h-full">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-white/60 whitespace-nowrap">
          Live place details
        </span>
        {resolvedPlace && hasApiKey && !quotaExceeded && widgetState !== 'error' && (
          <button
            type="button"
            onClick={onOpenFullDetails}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E5A93C] hover:text-[#F3C46B] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60 rounded px-1 py-0.5"
          >
            <span>Full details</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Live Places UI Kit container */}
      <div
        ref={hostRef}
        className={`w-full rounded-xl overflow-hidden bg-[#12161D]/90 border border-white/10 transition-opacity duration-200 ${
          showFallback ? 'hidden' : 'block'
        }`}
        aria-label="Google Maps live place details"
      />

      {/* Live Google formatted address & quick coordinates readout below the compact card */}
      {!showFallback && resolvedPlace?.formattedAddress && (
        <div className="flex items-start gap-2 px-1 pt-0.5 text-[11px] text-white/55 leading-snug">
          <MapPin className="w-3.5 h-3.5 text-[#E5A93C]/80 shrink-0 mt-0.5" aria-hidden="true" />
          <span className="line-clamp-2">{resolvedPlace.formattedAddress}</span>
        </div>
      )}

      {/* Loading accessibility announcement */}
      {!showFallback && (isResolving || widgetState === 'loading') && widgetState !== 'ready' && (
        <div className="sr-only" role="status">
          Loading live place details for {fallbackTitle}
        </div>
      )}

      {/* Honest fallback when API key missing or lookup unavailable (no fabricated place data) */}
      {showFallback && (
        <div className="flex flex-col justify-between gap-2 min-h-[104px] rounded-xl bg-white/[0.04] border border-white/10 p-3.5">
          <div className="flex items-start gap-2.5 min-w-0">
            <MapPin className="w-4 h-4 text-[#E5A93C] shrink-0 mt-0.5" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{fallbackTitle}</p>
              <p className="text-xs text-white/60 mt-1 leading-relaxed">
                {!hasApiKey
                  ? 'Add a Google Maps API key to load live photos, hours, and ratings from Places UI Kit.'
                  : quotaExceeded
                    ? 'Free API quota reached — new Google lookups are stopped for this session. Curated tour notes and cached landmarks remain available.'
                    : hasLookupError || widgetState === 'error'
                      ? 'Live place card is temporarily unavailable. Curated tour notes and camera controls remain active.'
                      : 'Resolving landmark details from Google Maps Platform.'}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-white/45">
            Powered by Google Places UI Kit
          </p>
        </div>
      )}
    </div>
  );
}
