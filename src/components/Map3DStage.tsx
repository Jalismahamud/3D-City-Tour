import { useEffect, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import type {
  CameraRig,
  CityTour,
  CustomDestination,
  LandmarkStop,
  LiveCameraReadout,
  Map3DMode,
  ResolvedLandmarkPlace,
} from '../types/tour';
import { computeFlightDuration, normalizeHeading } from '../utils/camera';

interface Map3DStageProps {
  city: CityTour;
  activeStop: LandmarkStop;
  activeStopIndex: number;
  resolvedPlaces: Record<string, ResolvedLandmarkPlace>;
  customDestination: CustomDestination | null;
  targetCamera: CameraRig;
  /** Incrementing trigger forces a fresh flyCameraTo transition. */
  cameraTrigger: number;
  mapMode: Map3DMode;
  isOrbiting: boolean;
  webglSupported: boolean;
  hasApiKey: boolean;
  hasTopBanner?: boolean;
  onSelectStopIndex: (index: number) => void;
  onCameraReadoutChange: (readout: LiveCameraReadout) => void;
  onOrbitStopped: () => void;
}

const ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

/**
 * Full-viewport Photorealistic 3D Map stage built on Google Maps Platform
 * <gmp-map-3d>, <gmp-marker-3d-interactive>, <PinElement>, and <gmp-popover>.
 * Gracefully degrades to an interactive aerial panorama when WebGL2 is unavailable.
 */
export function Map3DStage({
  city,
  activeStop,
  activeStopIndex,
  resolvedPlaces,
  customDestination,
  targetCamera,
  cameraTrigger,
  mapMode,
  isOrbiting,
  webglSupported,
  hasApiKey,
  hasTopBanner = false,
  onSelectStopIndex,
  onCameraReadoutChange,
  onOrbitStopped,
}: Map3DStageProps) {
  const maps3dLibrary = useMapsLibrary('maps3d');
  const markerLibrary = useMapsLibrary('marker');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapElRef = useRef<google.maps.maps3d.Map3DElement | null>(null);
  const markersRef = useRef<HTMLElement[]>([]);
  const popoversRef = useRef<HTMLElement[]>([]);
  const lastCenterRef = useRef<{ lat: number; lng: number } | null>(null);
  const hasMountedCameraRef = useRef(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapFailed, setMapFailed] = useState(false);
  const [fallbackImageError, setFallbackImageError] = useState(false);

  const onSelectStopRef = useRef(onSelectStopIndex);
  const onCameraReadoutRef = useRef(onCameraReadoutChange);
  const onOrbitStoppedRef = useRef(onOrbitStopped);

  useEffect(() => {
    onSelectStopRef.current = onSelectStopIndex;
    onCameraReadoutRef.current = onCameraReadoutChange;
    onOrbitStoppedRef.current = onOrbitStopped;
  });

  useEffect(() => {
    setFallbackImageError(false);
  }, [city.id]);

  const activePlace = resolvedPlaces[activeStop.id] ?? null;
  const activeTargetLocation = customDestination?.location ?? activePlace?.location ?? null;
  const activeTargetLat = activeTargetLocation?.lat ?? null;
  const activeTargetLng = activeTargetLocation?.lng ?? null;

  const canRender3D = webglSupported && hasApiKey && !mapFailed;

  // Create <gmp-map-3d> once we have the maps3d library and a real live target coordinate
  useEffect(() => {
    if (!canRender3D || !maps3dLibrary || !containerRef.current || mapElRef.current) return;
    if (activeTargetLat === null || activeTargetLng === null) return;

    try {
      const { Map3DElement } = maps3dLibrary;
      const mapEl = new Map3DElement({
        center: {
          lat: activeTargetLat,
          lng: activeTargetLng,
          altitude: targetCamera.altitude,
        },
        range: targetCamera.range,
        tilt: targetCamera.tilt,
        heading: targetCamera.heading,
        mode: mapMode,
        defaultUIHidden: true,
        internalUsageAttributionIds: [ATTRIBUTION_ID],
      });

      mapEl.style.width = '100%';
      mapEl.style.height = '100%';
      mapEl.style.display = 'block';

      let rafPending = false;
      const emitCameraReadout = () => {
        if (rafPending) return;
        rafPending = true;
        requestAnimationFrame(() => {
          rafPending = false;
          const centerObj = mapEl.center as unknown as {
            lat?: number;
            lng?: number;
            altitude?: number;
            toJSON?: () => { lat: number; lng: number; altitude: number };
          } | null;
          const json = centerObj?.toJSON ? centerObj.toJSON() : centerObj;
          const lat = typeof json?.lat === 'number' ? json.lat : null;
          const lng = typeof json?.lng === 'number' ? json.lng : null;
          if (lat !== null && lng !== null) {
            lastCenterRef.current = { lat, lng };
          }
          onCameraReadoutRef.current({
            altitude: Math.round(Number(json?.altitude ?? targetCamera.altitude)),
            tilt: Math.round(Number(mapEl.tilt ?? targetCamera.tilt)),
            heading: normalizeHeading(Number(mapEl.heading ?? targetCamera.heading)),
            range: Math.round(Number(mapEl.range ?? targetCamera.range)),
            lat,
            lng,
          });
        });
      };

      const onUserStop = () => {
        onOrbitStoppedRef.current();
      };

      const cameraEvents = [
        'gmp-centerchange',
        'gmp-rangechange',
        'gmp-headingchange',
        'gmp-tiltchange',
      ];
      cameraEvents.forEach((evt) => mapEl.addEventListener(evt, emitCameraReadout));
      mapEl.addEventListener('gmp-click', onUserStop);

      containerRef.current.innerHTML = '';
      containerRef.current.appendChild(mapEl);
      mapElRef.current = mapEl;
      lastCenterRef.current = { lat: activeTargetLat, lng: activeTargetLng };
      hasMountedCameraRef.current = true;
      setMapReady(true);

      return () => {
        cameraEvents.forEach((evt) => mapEl.removeEventListener(evt, emitCameraReadout));
        mapEl.removeEventListener('gmp-click', onUserStop);
        mapEl.remove();
        mapElRef.current = null;
        setMapReady(false);
      };
    } catch {
      setMapFailed(true);
    }
  }, [canRender3D, maps3dLibrary, activeTargetLat, activeTargetLng]);

  // Sync map rendering mode (SATELLITE | HYBRID | ROADMAP)
  useEffect(() => {
    const mapEl = mapElRef.current;
    if (!mapEl) return;
    mapEl.mode = mapMode;
  }, [mapMode]);

  // Execute smooth flyCameraTo transitions whenever stop, preset, or manual rig trigger updates
  useEffect(() => {
    const mapEl = mapElRef.current;
    if (!mapEl || !mapReady || activeTargetLat === null || activeTargetLng === null) return;

    // Avoid duplicate immediate fly-to on very first mount frame
    if (cameraTrigger === 0 && hasMountedCameraRef.current) {
      hasMountedCameraRef.current = false;
      return;
    }

    const durationMillis = computeFlightDuration(
      lastCenterRef.current,
      { lat: activeTargetLat, lng: activeTargetLng },
      targetCamera.durationMillis
    );

    try {
      mapEl.stopCameraAnimation();
      mapEl.flyCameraTo({
        endCamera: {
          center: {
            lat: activeTargetLat,
            lng: activeTargetLng,
            altitude: targetCamera.altitude,
          },
          range: targetCamera.range,
          tilt: targetCamera.tilt,
          heading: targetCamera.heading,
        },
        durationMillis,
      });
      lastCenterRef.current = { lat: activeTargetLat, lng: activeTargetLng };
    } catch {
      // Non-fatal camera transition fallback
    }
  }, [
    mapReady,
    cameraTrigger,
    activeTargetLat,
    activeTargetLng,
    targetCamera.altitude,
    targetCamera.range,
    targetCamera.tilt,
    targetCamera.heading,
    targetCamera.durationMillis,
  ]);

  // Handle 360-degree flyCameraAround orbit animation
  useEffect(() => {
    const mapEl = mapElRef.current;
    if (!mapEl || !mapReady || activeTargetLat === null || activeTargetLng === null) return;

    if (!isOrbiting) {
      return;
    }

    let active = true;
    const startOrbit = () => {
      if (!active || !mapElRef.current) return;
      try {
        mapElRef.current.flyCameraAround({
          camera: {
            center: {
              lat: activeTargetLat,
              lng: activeTargetLng,
              altitude: targetCamera.altitude,
            },
            range: targetCamera.range,
            tilt: targetCamera.tilt,
            heading: targetCamera.heading,
          },
          durationMillis: targetCamera.orbitDurationMillis,
          repeatCount: 2,
        });
      } catch {
        onOrbitStoppedRef.current();
      }
    };

    const timer = window.setTimeout(startOrbit, 220);

    return () => {
      active = false;
      window.clearTimeout(timer);
      try {
        mapEl.stopCameraAnimation();
      } catch {
        // ignore if already stopped
      }
    };
  }, [
    isOrbiting,
    mapReady,
    activeTargetLat,
    activeTargetLng,
    targetCamera.altitude,
    targetCamera.range,
    targetCamera.tilt,
    targetCamera.heading,
    targetCamera.orbitDurationMillis,
  ]);

  // Render smart 3D landmark markers (<gmp-marker-3d-interactive> + PinElement + PopoverElement)
  const resolvedCount = Object.keys(resolvedPlaces).length;
  useEffect(() => {
    const mapEl = mapElRef.current;
    if (!mapEl || !mapReady || !maps3dLibrary || !markerLibrary) return;

    // Clear previous markers and popovers
    markersRef.current.forEach((el) => el.remove());
    popoversRef.current.forEach((el) => el.remove());
    markersRef.current = [];
    popoversRef.current = [];

    const { Marker3DInteractiveElement, PopoverElement, AltitudeMode } = maps3dLibrary;
    const { PinElement } = markerLibrary;

    city.stops.forEach((stop, index) => {
      const resolved = resolvedPlaces[stop.id];
      if (!resolved) return;

      const isActive = !customDestination && index === activeStopIndex;

      const marker = new Marker3DInteractiveElement({
        position: {
          lat: resolved.location.lat,
          lng: resolved.location.lng,
          altitude: isActive ? 48 : 32,
        },
        altitudeMode: AltitudeMode.RELATIVE_TO_GROUND,
        extruded: true,
        drawsWhenOccluded: true,
        sizePreserved: true,
        zIndex: isActive ? 10 : 1,
        label: isActive ? undefined : stop.title,
      });

      const pin = new PinElement({
        background: isActive ? '#E5A93C' : '#141923',
        borderColor: isActive ? '#FFF6E0' : 'rgba(255,255,255,0.6)',
        glyphColor: isActive ? '#090B0F' : '#F4F5F7',
        glyphText: String(stop.stopNumber),
        scale: isActive ? 1.25 : 0.95,
      });
      marker.append(pin);

      const popover = new PopoverElement({
        open: isActive,
        positionAnchor: marker,
      });
      const header = document.createElement('div');
      header.slot = 'header';
      header.style.fontWeight = '600';
      header.style.fontSize = '13px';
      header.style.color = '#F4F5F7';
      header.textContent = resolved.displayName || stop.title;

      const body = document.createElement('div');
      body.style.fontSize = '11px';
      body.style.color = '#A6B0BF';
      body.textContent = `${stop.chapterLabel} · ${stop.camera.range >= 1000 ? `${(stop.camera.range / 1000).toFixed(1)} km` : `${stop.camera.range} m`} range`;

      popover.append(header, body);

      marker.addEventListener('gmp-click', () => {
        onSelectStopRef.current(index);
      });

      mapEl.append(marker, popover);
      markersRef.current.push(marker);
      popoversRef.current.push(popover);
    });

    // Optional pin for a searched custom destination
    if (customDestination) {
      const marker = new Marker3DInteractiveElement({
        position: {
          lat: customDestination.location.lat,
          lng: customDestination.location.lng,
          altitude: 42,
        },
        altitudeMode: AltitudeMode.RELATIVE_TO_GROUND,
        extruded: true,
        drawsWhenOccluded: true,
        sizePreserved: true,
        zIndex: 12,
      });
      const pin = new PinElement({
        background: '#E5A93C',
        borderColor: '#FFF6E0',
        glyphColor: '#090B0F',
        scale: 1.25,
      });
      marker.append(pin);

      const popover = new PopoverElement({
        open: true,
        positionAnchor: marker,
      });
      const header = document.createElement('div');
      header.slot = 'header';
      header.style.fontWeight = '600';
      header.style.fontSize = '13px';
      header.style.color = '#F4F5F7';
      header.textContent = customDestination.displayName;
      popover.append(header);

      mapEl.append(marker, popover);
      markersRef.current.push(marker);
      popoversRef.current.push(popover);
    }

    return () => {
      markersRef.current.forEach((el) => el.remove());
      popoversRef.current.forEach((el) => el.remove());
      markersRef.current = [];
      popoversRef.current = [];
    };
  }, [
    mapReady,
    maps3dLibrary,
    markerLibrary,
    city.id,
    city.stops,
    resolvedCount,
    resolvedPlaces,
    activeStopIndex,
    customDestination,
  ]);

  // Subtle dynamic framing transform for the photographic panorama fallback
  const panOffsetX = ((targetCamera.heading - 180) / 180) * 3.5;
  const panOffsetY = ((targetCamera.tilt - 55) / 30) * 2.5;
  const scaleFactor = 1.06 + Math.max(0, Math.min(0.14, (1600 - targetCamera.range) / 12000));

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#090B0F]"
      data-testid="map-3d-stage"
      data-render-mode={canRender3D && mapReady ? 'live-3d' : 'aerial-preview'}
    >
      {/* Atmospheric aerial backdrop shown during initial 3D boot or when WebGL2 is unavailable */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden={canRender3D && mapReady}>
        {!fallbackImageError ? (
          <img
            src={city.heroImage}
            alt={`Aerial view of ${city.name}`}
            referrerPolicy="no-referrer"
            onError={() => setFallbackImageError(true)}
            className={`w-full h-full object-cover transition-transform duration-700 ease-out ${
              isOrbiting ? 'animate-orbit-pan' : ''
            }`}
            style={
              isOrbiting
                ? undefined
                : {
                    transform: `scale(${scaleFactor.toFixed(3)}) translate3d(${panOffsetX.toFixed(2)}%, ${panOffsetY.toFixed(2)}%, 0)`,
                  }
            }
          />
        ) : (
          <div className="w-full h-full bg-[radial-gradient(ellipse_at_top,#1f2937,#090b0f_70%)]" />
        )}

        {/* Measured readability scrims top and bottom */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#090B0F]/70 via-transparent to-[#090B0F]/85" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090B0F]/45 via-transparent to-[#090B0F]/45" />
      </div>

      {/* Live interactive Photorealistic 3D Map container */}
      {canRender3D && (
        <div
          ref={containerRef}
          className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${
            mapReady ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
        />
      )}

      {/* Interactive landmark markers layered on the aerial panorama fallback */}
      {(!canRender3D || !mapReady) && (
        <div className="absolute inset-0 z-10 pointer-events-none">
          {(() => {
            const maxVisible = 6;
            const visibleEntries = city.stops
              .map((stop, index) => ({ stop, index }))
              .slice(0, maxVisible);
            const hasActive = visibleEntries.some((entry) => entry.index === activeStopIndex);
            if (!hasActive && city.stops[activeStopIndex]) {
              visibleEntries[maxVisible - 1] = {
                stop: city.stops[activeStopIndex],
                index: activeStopIndex,
              };
            }
            return visibleEntries.map(({ stop, index }) => {
              const isActive = !customDestination && index === activeStopIndex;
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => onSelectStopIndex(index)}
                  aria-label={`Select stop ${stop.stopNumber}: ${stop.title}`}
                  aria-pressed={isActive}
                  style={{
                    left: `${stop.previewAnchor.x}%`,
                    top: `${stop.previewAnchor.y}%`,
                  }}
                  className="pointer-events-auto group absolute -translate-x-1/2 -translate-y-full flex flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-none"
                >
                  <span
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap backdrop-blur-md transition-all duration-200 ${
                      isActive
                        ? 'bg-[#0C0F14]/90 text-white border border-[#E5A93C]/70 shadow-lg opacity-100 translate-y-0'
                        : 'hidden sm:inline bg-[#0C0F14]/75 text-white/85 border border-white/15 opacity-85 group-hover:opacity-100 group-hover:border-white/40'
                    }`}
                  >
                    {stop.title}
                  </span>
                  <span
                    className={`flex items-center justify-center rounded-full font-mono text-xs font-semibold transition-all duration-200 shadow-xl ${
                      isActive
                        ? 'w-8 h-8 bg-[#E5A93C] text-[#090B0F] ring-2 ring-[#FFF6E0]/80 scale-110'
                        : 'w-7 h-7 bg-[#12161D]/90 text-white border border-white/50 group-hover:scale-105'
                    }`}
                  >
                    {stop.stopNumber}
                  </span>
                  <span
                    className={`w-px transition-all duration-200 ${
                      isActive ? 'h-8 bg-[#E5A93C]' : 'h-5 bg-white/50'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            });
          })()}
        </div>
      )}

      {/* Quiet contextual caption when running in photographic fallback mode */}
      {(!webglSupported || mapFailed) && (
        <div
          className={`fixed left-4 sm:left-6 z-20 rounded-lg bg-[#0C0F14]/65 backdrop-blur-md border border-white/10 px-3 py-1.5 pointer-events-none ${
            hasTopBanner ? 'top-28' : 'top-20'
          }`}
        >
          <p className="text-[11px] text-white/75 whitespace-nowrap">
            Aerial preview <span className="text-white/40 mx-1">·</span> Live 3D map requires WebGL2
          </p>
        </div>
      )}
    </div>
  );
}
