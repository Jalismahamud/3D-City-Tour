import { useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { X } from 'lucide-react';
import type { ResolvedLandmarkPlace } from '../types/tour';

interface FullPlaceSheetProps {
  isOpen: boolean;
  resolvedPlace: ResolvedLandmarkPlace | null;
  fallbackTitle: string;
  quotaExceeded?: boolean;
  onClose: () => void;
}

/**
 * Right slide-over sheet displaying the full Google Places UI Kit
 * <gmp-place-details> element (photos, opening hours, reviews, popular times).
 */
export function FullPlaceSheet({
  isOpen,
  resolvedPlace,
  fallbackTitle,
  quotaExceeded = false,
  onClose,
}: FullPlaceSheetProps) {
  const placesLibrary = useMapsLibrary('places');
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [hasError, setHasError] = useState(false);

  const placeId = resolvedPlace?.placeId ?? '';
  const resolvedPlaceRef = useRef(resolvedPlace);
  useEffect(() => {
    resolvedPlaceRef.current = resolvedPlace;
  });

  useEffect(() => {
    if (!isOpen || !placesLibrary || !hostRef.current || !placeId || quotaExceeded) return;

    const host = hostRef.current;
    host.innerHTML = '';
    setHasError(false);

    const detailsEl = document.createElement('gmp-place-details');
    detailsEl.style.width = '100%';
    detailsEl.style.height = '100%';
    detailsEl.style.border = 'none';
    detailsEl.style.colorScheme = 'dark';
    detailsEl.style.backgroundColor = 'transparent';

    const requestEl = document.createElement('gmp-place-details-place-request');
    const currentPlace = resolvedPlaceRef.current;
    if (currentPlace?.placeInstance) {
      requestEl.place = currentPlace.placeInstance;
    } else {
      requestEl.setAttribute('place', placeId);
    }

    const contentEl = document.createElement('gmp-place-all-content');
    const attributionEl = document.createElement('gmp-place-attribution');
    attributionEl.setAttribute('light-scheme-color', 'gray');
    attributionEl.setAttribute('dark-scheme-color', 'white');

    detailsEl.append(requestEl, contentEl, attributionEl);

    const handleError = (event: Event) => {
      const detail = String((event as CustomEvent)?.detail ?? '');
      if (/quota|429|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT/i.test(detail)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setHasError(true);
    };

    detailsEl.addEventListener('gmp-error', handleError);
    host.appendChild(detailsEl);

    return () => {
      detailsEl.removeEventListener('gmp-error', handleError);
      host.innerHTML = '';
    };
  }, [isOpen, placesLibrary, placeId, quotaExceeded]);

  if (!isOpen) return null;

  return (
    <aside
      role="dialog"
      aria-label={`Full place details for ${resolvedPlace?.displayName ?? fallbackTitle}`}
      className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-[400px] bg-[#0B0E13]/96 backdrop-blur-2xl border-l border-white/12 shadow-2xl flex flex-col"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 shrink-0">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-white truncate">
            {resolvedPlace?.displayName ?? fallbackTitle}
          </h2>
          {resolvedPlace?.primaryTypeDisplayName && (
            <p className="text-xs text-white/55 truncate mt-0.5">
              {resolvedPlace.primaryTypeDisplayName}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close full place details"
          className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto hud-scroll p-3">
        {quotaExceeded ? (
          <div className="p-4 text-sm text-white/75 leading-relaxed">
            Free API quota reached — full live place details are paused for this session to prevent further requests.
          </div>
        ) : hasError ? (
          <div className="p-4 text-sm text-white/70">
            Full Google Place details could not be loaded right now.
          </div>
        ) : !placeId ? (
          <div className="p-4 text-sm text-white/70">
            Select a resolved landmark to inspect photos, hours, and reviews.
          </div>
        ) : (
          <div ref={hostRef} className="w-full h-full min-h-[420px]" />
        )}
      </div>
    </aside>
  );
}
