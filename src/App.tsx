import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import { CITY_TOURS, DEFAULT_CITY_ID, getCityTour } from './data/tours';
import type {
  CameraRig,
  CameraShotId,
  CityId,
  CustomDestination,
  LiveCameraReadout,
  Map3DMode,
  ResolvedLandmarkPlace,
} from './types/tour';
import { applyCameraShot, clampCameraRig, getNextStopIndex } from './utils/camera';
import { detectWebGL2Support } from './utils/webgl';
import { CityTopBar } from './components/CityTopBar';
import { MapControlRail } from './components/MapControlRail';
import { Map3DStage } from './components/Map3DStage';
import { TourDock } from './components/TourDock';
import { ItineraryDrawer } from './components/ItineraryDrawer';
import { PlaceSearchOverlay } from './components/PlaceSearchOverlay';
import { FullPlaceSheet } from './components/FullPlaceSheet';

const MAPS_API_KEY = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? '';
const MAP_MODES: Map3DMode[] = ['SATELLITE', 'HYBRID', 'ROADMAP'];

/**
 * Inner app orchestrator rendered inside <APIProvider> so useMapsLibrary('places')
 * can resolve real Google Place IDs and coordinates once per city per session.
 */
function CityTourExperience({
  hasApiKey,
  quotaExceeded,
}: {
  hasApiKey: boolean;
  quotaExceeded: boolean;
}) {
  const placesLibrary = useMapsLibrary('places');

  const [webglSupported] = useState<boolean>(() => detectWebGL2Support());
  const [activeCityId, setActiveCityId] = useState<CityId>(DEFAULT_CITY_ID);
  const [activeStopIndex, setActiveStopIndex] = useState<number>(0);
  const [mapMode, setMapMode] = useState<Map3DMode>('SATELLITE');
  const [activeShot, setActiveShot] = useState<CameraShotId>('hero');
  const [customDestination, setCustomDestination] = useState<CustomDestination | null>(null);
  const [cameraTrigger, setCameraTrigger] = useState<number>(0);
  const [isOrbiting, setIsOrbiting] = useState<boolean>(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(false);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isItineraryOpen, setIsItineraryOpen] = useState<boolean>(false);
  const [isFullPlaceOpen, setIsFullPlaceOpen] = useState<boolean>(false);
  const [isDockExpanded, setIsDockExpanded] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [liveCamera, setLiveCamera] = useState<LiveCameraReadout | null>(null);

  const activeCity = useMemo(() => getCityTour(activeCityId), [activeCityId]);
  const activeStop = activeCity.stops[activeStopIndex] ?? activeCity.stops[0];
  const nextStopIndex = getNextStopIndex(activeStopIndex, activeCity.stops.length, 1);
  const nextStop = activeCity.stops[nextStopIndex] ?? activeCity.stops[0];

  const [targetCamera, setTargetCamera] = useState<CameraRig>(activeStop.camera);

  // Session-only cache of live Places API (New) resolutions keyed by cityId -> stopId
  const [resolvedByCity, setResolvedByCity] = useState<
    Record<string, Record<string, ResolvedLandmarkPlace>>
  >({});
  const [resolvingStopId, setResolvingStopId] = useState<string | null>(null);
  const [stopLookupErrors, setStopLookupErrors] = useState<Record<string, boolean>>({});
  const lastFetchedStopRef = useRef<Record<string, boolean>>({});
  const inFlightStopRef = useRef<Record<string, Promise<void> | null>>({});

  // Resolve the active landmark's Place ID & coordinates lazily via Place.searchByText
  // (once per stop per session) to avoid bursting 429 rate limits and conserve quota.
  useEffect(() => {
    if (!hasApiKey || !placesLibrary || !activeCityId || !activeStop) return;
    if (quotaExceeded) return;
    const stopId = activeStop.id;
    if (lastFetchedStopRef.current[stopId] || inFlightStopRef.current[stopId]) return;

    const cityId = activeCityId;
    const stop = activeStop;
    setResolvingStopId(stopId);

    const runLookup = async () => {
      let hadError = false;
      try {
        const { places } = await placesLibrary.Place.searchByText({
          textQuery: stop.searchQuery,
          fields: ['id', 'displayName', 'location', 'formattedAddress', 'primaryTypeDisplayName'],
          maxResultCount: 1,
        });
        const match = places?.[0];
        if (match?.id && match.location) {
          const lat =
            typeof match.location.lat === 'function'
              ? match.location.lat()
              : Number(match.location.lat);
          const lng =
            typeof match.location.lng === 'function'
              ? match.location.lng()
              : Number(match.location.lng);
          const resolved: ResolvedLandmarkPlace = {
            stopId,
            placeId: match.id,
            displayName: match.displayName ?? stop.title,
            location: { lat, lng },
            formattedAddress: match.formattedAddress ?? undefined,
            primaryTypeDisplayName: match.primaryTypeDisplayName ?? undefined,
            placeInstance: match,
          };
          setResolvedByCity((prev) => ({
            ...prev,
            [cityId]: {
              ...(prev[cityId] ?? {}),
              [stopId]: resolved,
            },
          }));
        }
      } catch (error) {
        hadError = true;
        const msg = String(error);
        if (/quota|429|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT/i.test(msg)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }

      lastFetchedStopRef.current[stopId] = true;
      inFlightStopRef.current[stopId] = null;
      if (hadError) {
        setStopLookupErrors((prev) => ({ ...prev, [stopId]: true }));
      }
      setResolvingStopId((current) => (current === stopId ? null : current));
    };

    const promise = runLookup();
    inFlightStopRef.current[stopId] = promise;
  }, [hasApiKey, placesLibrary, activeCityId, activeStop, quotaExceeded]);

  const resolvedCityPlaces = resolvedByCity[activeCityId] ?? {};
  const activeResolvedPlace = resolvedCityPlaces[activeStop.id] ?? null;

  const flyToStop = useCallback(
    (cityId: CityId, index: number) => {
      const city = getCityTour(cityId);
      const stop = city.stops[index] ?? city.stops[0];
      setCustomDestination(null);
      setActiveStopIndex(index);
      setActiveShot('hero');
      setTargetCamera(clampCameraRig(stop.camera));
      setLiveCamera(null);
      setIsOrbiting(false);
      setCameraTrigger((n) => n + 1);
    },
    []
  );

  const handleSelectCity = useCallback(
    (cityId: CityId) => {
      setActiveCityId(cityId);
      setIsAutoPlaying(false);
      setIsFullPlaceOpen(false);
      flyToStop(cityId, 0);
    },
    [flyToStop]
  );

  const handleSelectStopIndex = useCallback(
    (index: number) => {
      setIsAutoPlaying(false);
      flyToStop(activeCityId, index);
    },
    [activeCityId, flyToStop]
  );

  const handleSelectDistrictStop = useCallback(
    (cityId: CityId, index: number) => {
      setActiveCityId(cityId);
      setIsAutoPlaying(false);
      setIsFullPlaceOpen(false);
      flyToStop(cityId, index);
    },
    [flyToStop]
  );

  const handleNextStop = useCallback(() => {
    const nextIdx = getNextStopIndex(activeStopIndex, activeCity.stops.length, 1);
    flyToStop(activeCityId, nextIdx);
  }, [activeCityId, activeStopIndex, activeCity.stops.length, flyToStop]);

  const handlePrevStop = useCallback(() => {
    const prevIdx = getNextStopIndex(activeStopIndex, activeCity.stops.length, -1);
    flyToStop(activeCityId, prevIdx);
  }, [activeCityId, activeStopIndex, activeCity.stops.length, flyToStop]);

  const handleSelectShot = useCallback(
    (shotId: CameraShotId) => {
      const base = customDestination?.camera ?? activeStop.camera;
      const nextCam = applyCameraShot(base, shotId);
      setActiveShot(shotId);
      setTargetCamera(nextCam);
      setLiveCamera(null);
      setIsOrbiting(false);
      setCameraTrigger((n) => n + 1);
    },
    [activeStop.camera, customDestination]
  );

  const handleUpdateCameraField = useCallback(
    (field: 'altitude' | 'tilt' | 'heading' | 'range', value: number) => {
      setIsOrbiting(false);
      setTargetCamera((prev) => clampCameraRig({ ...prev, [field]: value, durationMillis: 600 }));
      setLiveCamera(null);
      setCameraTrigger((n) => n + 1);
    },
    []
  );

  const handleFlyToCurrent = useCallback(() => {
    setIsOrbiting(false);
    setCameraTrigger((n) => n + 1);
  }, []);

  const handleResetCamera = useCallback(() => {
    const base = customDestination?.camera ?? activeStop.camera;
    setActiveShot('hero');
    setTargetCamera(clampCameraRig(base));
    setLiveCamera(null);
    setIsOrbiting(false);
    setCameraTrigger((n) => n + 1);
  }, [activeStop.camera, customDestination]);

  const handleCycleMapMode = useCallback(() => {
    setMapMode((prev) => MAP_MODES[(MAP_MODES.indexOf(prev) + 1) % MAP_MODES.length]);
  }, []);

  const handleSelectCustomPlace = useCallback((destination: CustomDestination) => {
    setIsAutoPlaying(false);
    setCustomDestination(destination);
    setTargetCamera(clampCameraRig(destination.camera));
    setActiveShot('hero');
    setLiveCamera(null);
    setIsOrbiting(false);
    setIsDockExpanded(true);
    setCameraTrigger((n) => n + 1);
  }, []);

  // Auto-tour advance timer when guided playback is active (stops immediately on quota limit)
  useEffect(() => {
    if (!isAutoPlaying || quotaExceeded) return;
    const timer = window.setInterval(() => {
      setActiveStopIndex((prev) => {
        const nextIdx = getNextStopIndex(prev, activeCity.stops.length, 1);
        const stop = activeCity.stops[nextIdx];
        setCustomDestination(null);
        setActiveShot('hero');
        setTargetCamera(clampCameraRig(stop.camera));
        setLiveCamera(null);
        setIsOrbiting(true);
        setCameraTrigger((n) => n + 1);
        return nextIdx;
      });
    }, 9500);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying, activeCity, quotaExceeded]);

  // Immediately stop auto-tour & orbit when free API quota is exhausted
  useEffect(() => {
    if (!quotaExceeded) return;
    setIsAutoPlaying(false);
    setIsOrbiting(false);
  }, [quotaExceeded]);

  // Keyboard shortcuts for fast stop navigation (ignore when typing inside inputs)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && /INPUT|TEXTAREA|SELECT/.test(target.tagName)) return;
      if (event.key === 'ArrowRight') {
        handleNextStop();
      } else if (event.key === 'ArrowLeft') {
        handlePrevStop();
      } else if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setIsItineraryOpen(false);
        setIsFullPlaceOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNextStop, handlePrevStop]);

  const effectiveFullPlace: ResolvedLandmarkPlace | null = customDestination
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
    : activeResolvedPlace;

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#090B0F]">
      {/* Required sticky demo quota banner (Case A) */}
      {quotaExceeded && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center fixed top-0 left-0 right-0 z-[60] shadow-sm"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      {/* Full-viewport 3D Photorealistic Map / graceful aerial fallback */}
      <Map3DStage
        city={activeCity}
        activeStop={activeStop}
        activeStopIndex={activeStopIndex}
        resolvedPlaces={resolvedCityPlaces}
        customDestination={customDestination}
        targetCamera={targetCamera}
        cameraTrigger={cameraTrigger}
        mapMode={mapMode}
        isOrbiting={isOrbiting}
        webglSupported={webglSupported}
        hasApiKey={hasApiKey}
        hasTopBanner={quotaExceeded}
        onSelectStopIndex={handleSelectStopIndex}
        onCameraReadoutChange={setLiveCamera}
        onOrbitStopped={() => setIsOrbiting(false)}
      />

      {/* Clean 3-zone floating top navigation bar */}
      <CityTopBar
        cities={CITY_TOURS}
        activeCityId={activeCityId}
        activeStopIndex={activeStopIndex}
        isAutoPlaying={isAutoPlaying}
        hasTopBanner={quotaExceeded}
        onSelectCity={handleSelectCity}
        onSelectStopIndex={handleSelectStopIndex}
        onToggleAutoPlay={() => {
          if (quotaExceeded) return;
          setIsAutoPlaying((prev) => {
            const next = !prev;
            setIsOrbiting(next);
            return next;
          });
        }}
        onOpenItinerary={() => {
          setIsSearchOpen(false);
          setIsItineraryOpen(true);
        }}
      />

      {/* Slim right-edge utility rail */}
      <MapControlRail
        mapMode={mapMode}
        isOrbiting={isOrbiting}
        isSearchOpen={isSearchOpen}
        isItineraryOpen={isItineraryOpen}
        hasTopBanner={quotaExceeded}
        onToggleSearch={() => {
          setIsItineraryOpen(false);
          setIsSearchOpen((prev) => !prev);
        }}
        onToggleItinerary={() => {
          setIsSearchOpen(false);
          setIsItineraryOpen((prev) => !prev);
        }}
        onToggleOrbit={() => setIsOrbiting((prev) => !prev)}
        onCycleMapMode={handleCycleMapMode}
        onResetCamera={handleResetCamera}
      />

      {/* Worldwide Places UI Kit autocomplete search dialog */}
      <PlaceSearchOverlay
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectPlace={handleSelectCustomPlace}
        hasApiKey={hasApiKey}
        quotaExceeded={quotaExceeded}
      />

      {/* Searchable 8-division, 64-district Bangladesh explorer drawer */}
      <ItineraryDrawer
        isOpen={isItineraryOpen}
        cities={CITY_TOURS}
        activeCity={activeCity}
        activeStopIndex={activeStopIndex}
        resolvedByCity={resolvedByCity}
        hasTopBanner={quotaExceeded}
        onSelectCity={handleSelectCity}
        onSelectDistrictStop={handleSelectDistrictStop}
        onClose={() => setIsItineraryOpen(false)}
      />

      {/* Collapsible bottom dock combining live place details, highlights & camera rig */}
      <TourDock
        city={activeCity}
        activeStop={activeStop}
        activeStopIndex={activeStopIndex}
        nextStop={nextStop}
        resolvedPlace={activeResolvedPlace}
        customDestination={customDestination}
        isResolvingCity={resolvingStopId === activeStop.id}
        hasLookupError={Boolean(stopLookupErrors[activeStop.id])}
        hasApiKey={hasApiKey}
        quotaExceeded={quotaExceeded}
        targetCamera={targetCamera}
        liveCamera={liveCamera}
        activeShot={activeShot}
        isExpanded={isDockExpanded}
        isAutoPlaying={isAutoPlaying}
        isOrbiting={isOrbiting}
        onToggleExpanded={() => setIsDockExpanded((prev) => !prev)}
        onPrevStop={handlePrevStop}
        onNextStop={handleNextStop}
        onToggleAutoPlay={() => {
          if (quotaExceeded) return;
          setIsAutoPlaying((prev) => {
            const next = !prev;
            setIsOrbiting(next);
            return next;
          });
        }}
        onToggleOrbit={() => setIsOrbiting((prev) => !prev)}
        onSelectShot={handleSelectShot}
        onUpdateCameraField={handleUpdateCameraField}
        onFlyToCurrent={handleFlyToCurrent}
        onOpenFullDetails={() => setIsFullPlaceOpen(true)}
        onClearCustomDestination={() => flyToStop(activeCityId, activeStopIndex)}
      />

      {/* Full Places UI Kit slide-over sheet */}
      <FullPlaceSheet
        isOpen={isFullPlaceOpen}
        resolvedPlace={effectiveFullPlace}
        fallbackTitle={customDestination?.displayName ?? activeStop.title}
        quotaExceeded={quotaExceeded}
        onClose={() => setIsFullPlaceOpen(false)}
      />
    </main>
  );
}

export default function App() {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const handleQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', handleQuota);
  }, []);

  const hasApiKey = MAPS_API_KEY.length > 0 && MAPS_API_KEY !== 'MY_GOOGLE_MAPS_API_KEY';

  if (!hasApiKey) {
    return <CityTourExperience hasApiKey={false} quotaExceeded={quotaExceeded} />;
  }

  return (
    <APIProvider
      apiKey={MAPS_API_KEY}
      version="beta"
      libraries={['maps3d', 'places', 'marker']}
      language="en"
      region="BD"
    >
      <CityTourExperience hasApiKey quotaExceeded={quotaExceeded} />
    </APIProvider>
  );
}
