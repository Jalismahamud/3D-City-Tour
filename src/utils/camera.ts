import type { CameraRig, CameraShotId } from '../types/tour';

export const CAMERA_LIMITS = {
  minAltitude: 0,
  maxAltitude: 5000,
  minTilt: 0,
  maxTilt: 85,
  minRange: 150,
  maxRange: 25000,
} as const;

export const CAMERA_SHOTS: Array<{
  id: CameraShotId;
  label: string;
  description: string;
}> = [
  { id: 'hero', label: 'Hero', description: 'Curated signature landmark framing' },
  { id: 'aerial', label: 'Aerial', description: 'High top-down urban context' },
  { id: 'dramatic', label: 'Dramatic', description: 'Low horizon-grazing perspective' },
  { id: 'closeup', label: 'Close-Up', description: 'Tight architectural detail view' },
];

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function normalizeHeading(heading: number): number {
  if (!Number.isFinite(heading)) return 0;
  const normalized = ((heading % 360) + 360) % 360;
  return Math.round(normalized * 10) / 10;
}

export function clampCameraRig(camera: CameraRig): CameraRig {
  return {
    altitude: Math.round(clampNumber(camera.altitude, CAMERA_LIMITS.minAltitude, CAMERA_LIMITS.maxAltitude)),
    tilt: Math.round(clampNumber(camera.tilt, CAMERA_LIMITS.minTilt, CAMERA_LIMITS.maxTilt)),
    heading: normalizeHeading(camera.heading),
    range: Math.round(clampNumber(camera.range, CAMERA_LIMITS.minRange, CAMERA_LIMITS.maxRange)),
    durationMillis: Math.round(clampNumber(camera.durationMillis, 400, 12000)),
    orbitDurationMillis: Math.round(clampNumber(camera.orbitDurationMillis, 8000, 90000)),
  };
}

export function applyCameraShot(base: CameraRig, shotId: CameraShotId): CameraRig {
  switch (shotId) {
    case 'hero':
      return clampCameraRig(base);
    case 'aerial':
      return clampCameraRig({
        ...base,
        altitude: Math.max(base.altitude * 1.4, 180),
        tilt: 28,
        range: Math.min(base.range * 2.2, 4200),
        durationMillis: 2200,
      });
    case 'dramatic':
      return clampCameraRig({
        ...base,
        altitude: Math.max(base.altitude * 0.55, 22),
        tilt: 81,
        heading: base.heading + 24,
        range: Math.max(base.range * 0.88, 280),
        durationMillis: 2200,
      });
    case 'closeup':
      return clampCameraRig({
        ...base,
        altitude: Math.max(base.altitude * 0.72, 24),
        tilt: Math.min(base.tilt + 4, 76),
        range: Math.max(base.range * 0.45, 200),
        durationMillis: 1900,
      });
  }
}

export function getNextStopIndex(currentIndex: number, totalStops: number, direction: 1 | -1): number {
  if (totalStops <= 0) return 0;
  return (((currentIndex + direction) % totalStops) + totalStops) % totalStops;
}

export function computeTourProgress(activeIndex: number, totalStops: number): number {
  if (totalStops <= 0) return 0;
  const clampedIndex = clampNumber(activeIndex, 0, totalStops - 1);
  return Math.round(((clampedIndex + 1) / totalStops) * 100);
}

export function formatAltitude(meters: number): string {
  return `${Math.round(clampNumber(meters, 0, 100000)).toLocaleString()} m`;
}

export function formatRange(meters: number): string {
  const safe = clampNumber(meters, 0, 100000);
  if (safe >= 1000) {
    return `${(safe / 1000).toFixed(2)} km`;
  }
  return `${Math.round(safe)} m`;
}

export function formatAngle(degrees: number): string {
  return `${Math.round(degrees)}°`;
}

export function formatHeadingCardinal(degrees: number): string {
  const h = normalizeHeading(degrees);
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const idx = Math.round(h / 45) % 8;
  return `${Math.round(h)}° ${dirs[idx]}`;
}

/** Calculates great-circle distance (km) using the Haversine formula. */
export function haversineDistanceKm(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(to.lat - from.lat);
  const dLng = toRad(to.lng - from.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(from.lat)) *
      Math.cos(toRad(to.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/** Adjusts fly-to duration smoothly based on travel distance while respecting bounds. */
export function computeFlightDuration(
  from: { lat: number; lng: number } | null,
  to: { lat: number; lng: number },
  baseDurationMillis: number
): number {
  if (!from) return Math.round(clampNumber(baseDurationMillis, 800, 6000));
  const distKm = haversineDistanceKm(from, to);
  if (distKm < 0.4) return 1400;
  if (distKm < 8) return Math.round(clampNumber(baseDurationMillis, 1800, 3200));
  if (distKm < 100) return 3600;
  return 5200;
}

export function formatStopCounter(index: number, total: number): string {
  const current = String(clampNumber(index + 1, 1, Math.max(total, 1))).padStart(2, '0');
  const max = String(Math.max(total, 1)).padStart(2, '0');
  return `${current} / ${max}`;
}
