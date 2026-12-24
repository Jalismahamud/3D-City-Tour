import { useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { Search, X } from 'lucide-react';
import type { CustomDestination } from '../types/tour';

interface PlaceSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectPlace: (destination: CustomDestination) => void;
  hasApiKey: boolean;
  quotaExceeded?: boolean;
}

/**
 * Imperative React wrapper around <gmp-place-autocomplete> (Places UI Kit).
 * Lets travelers jump the 3D camera to any real landmark or address worldwide.
 */
export function PlaceSearchOverlay({
  isOpen,
  onClose,
  onSelectPlace,
  hasApiKey,
  quotaExceeded = false,
}: PlaceSearchOverlayProps) {
  const placesLibrary = useMapsLibrary('places');
  const hostRef = useRef<HTMLDivElement | null>(null);
  const onSelectRef = useRef(onSelectPlace);
  const onCloseRef = useRef(onClose);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    onSelectRef.current = onSelectPlace;
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen || !placesLibrary || !hostRef.current || quotaExceeded) return;

    const host = hostRef.current;
    host.innerHTML = '';
    setStatusMessage(null);

    const autocomplete = document.createElement('gmp-place-autocomplete') as HTMLElement & {
      includedRegionCodes?: string[];
    };
    autocomplete.setAttribute('placeholder', 'Search any landmark in Bangladesh...');
    autocomplete.includedRegionCodes = ['bd'];
    autocomplete.style.width = '100%';
    autocomplete.style.colorScheme = 'dark';

    const handleSelect = async (event: Event) => {
      try {
        const prediction = (
          event as Event & {
            placePrediction?: { toPlace: () => google.maps.places.Place };
          }
        ).placePrediction;
        if (!prediction) return;

        const place = prediction.toPlace();
        setStatusMessage('Flying to selected place...');
        await place.fetchFields({
          fields: ['id', 'displayName', 'location', 'formattedAddress'],
        });

        const loc = place.location;
        if (!loc) {
          setStatusMessage('Could not determine coordinates for that place.');
          return;
        }

        const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
        const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);

        onSelectRef.current({
          placeId: place.id ?? '',
          displayName: place.displayName ?? 'Selected Place',
          location: { lat, lng },
          formattedAddress: place.formattedAddress ?? undefined,
          placeInstance: place,
          camera: {
            altitude: 85,
            tilt: 67,
            heading: 24,
            range: 780,
            durationMillis: 2600,
            orbitDurationMillis: 32000,
          },
        });
        setStatusMessage(null);
        onCloseRef.current();
      } catch (error) {
        const msg = String(error);
        if (/quota|429|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT/i.test(msg)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setStatusMessage('Unable to load that place right now. Try another search.');
      }
    };

    const handleError = (event: Event) => {
      const detail = String((event as CustomEvent)?.detail ?? '');
      if (/quota|429|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT/i.test(detail)) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
      setStatusMessage('Place autocomplete is temporarily unavailable.');
    };

    autocomplete.addEventListener('gmp-select', handleSelect);
    autocomplete.addEventListener('gmp-error', handleError);
    host.appendChild(autocomplete);

    return () => {
      autocomplete.removeEventListener('gmp-select', handleSelect);
      autocomplete.removeEventListener('gmp-error', handleError);
      host.innerHTML = '';
    };
  }, [isOpen, placesLibrary, quotaExceeded]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-label="Search any destination"
      className="fixed top-20 right-4 sm:right-6 z-40 w-[calc(100vw-2rem)] max-w-md rounded-2xl bg-[#0C0F14]/92 backdrop-blur-xl border border-white/14 shadow-2xl p-4"
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Search className="w-4 h-4 text-[#E5A93C]" aria-hidden="true" />
          <span>Explore anywhere</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close place search"
          className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-white/65 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E5A93C]/60"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {!hasApiKey ? (
        <p className="text-xs text-white/65 py-2">
          Configure VITE_GOOGLE_MAPS_API_KEY to enable worldwide Places Autocomplete search.
        </p>
      ) : quotaExceeded ? (
        <p className="text-xs text-amber-200/90 py-2 leading-relaxed">
          Free API quota reached — live place search is paused for this session. Use the curated 64-district list in the itinerary drawer instead.
        </p>
      ) : (
        <div ref={hostRef} className="w-full min-h-[48px]" />
      )}

      {statusMessage && (
        <p className="text-xs text-[#E5A93C] mt-2.5" role="status">
          {statusMessage}
        </p>
      )}

      <p className="text-[11px] text-white/45 mt-3">
        Pick a result to fly the 3D camera directly to that location.
      </p>
    </div>
  );
}
