import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyCameraShot,
  clampCameraRig,
  computeFlightDuration,
  computeTourProgress,
  formatAltitude,
  formatHeadingCardinal,
  formatRange,
  formatStopCounter,
  getNextStopIndex,
  haversineDistanceKm,
  normalizeHeading,
} from './camera';

const SAMPLE_CAMERA = {
  altitude: 100,
  tilt: 68,
  heading: 38,
  range: 1000,
  durationMillis: 2400,
  orbitDurationMillis: 32000,
};

test('normalizeHeading wraps negative and >360 angles cleanly', () => {
  assert.equal(normalizeHeading(0), 0);
  assert.equal(normalizeHeading(360), 0);
  assert.equal(normalizeHeading(-45), 315);
  assert.equal(normalizeHeading(725.25), 5.3);
});

test('clampCameraRig enforces safe physical camera limits', () => {
  const clamped = clampCameraRig({
    altitude: -50,
    tilt: 120,
    heading: -10,
    range: 20,
    durationMillis: 50,
    orbitDurationMillis: 1000,
  });
  assert.equal(clamped.altitude, 0);
  assert.equal(clamped.tilt, 85);
  assert.equal(clamped.heading, 350);
  assert.equal(clamped.range, 150);
  assert.equal(clamped.durationMillis, 400);
  assert.equal(clamped.orbitDurationMillis, 8000);
});

test('applyCameraShot adapts altitude, tilt, and range per shot preset', () => {
  const aerial = applyCameraShot(SAMPLE_CAMERA, 'aerial');
  assert.ok(aerial.tilt < SAMPLE_CAMERA.tilt);
  assert.ok(aerial.range > SAMPLE_CAMERA.range);

  const dramatic = applyCameraShot(SAMPLE_CAMERA, 'dramatic');
  assert.ok(dramatic.tilt > SAMPLE_CAMERA.tilt);
  assert.ok(dramatic.altitude < SAMPLE_CAMERA.altitude);

  const closeup = applyCameraShot(SAMPLE_CAMERA, 'closeup');
  assert.ok(closeup.range < SAMPLE_CAMERA.range);
});

test('getNextStopIndex wraps forward and backward around the tour', () => {
  assert.equal(getNextStopIndex(0, 4, 1), 1);
  assert.equal(getNextStopIndex(3, 4, 1), 0);
  assert.equal(getNextStopIndex(0, 4, -1), 3);
  assert.equal(getNextStopIndex(2, 4, -1), 1);
  assert.equal(getNextStopIndex(0, 0, 1), 0);
});

test('computeTourProgress returns clean integer percentages', () => {
  assert.equal(computeTourProgress(0, 4), 25);
  assert.equal(computeTourProgress(1, 4), 50);
  assert.equal(computeTourProgress(3, 4), 100);
  assert.equal(computeTourProgress(0, 0), 0);
});

test('formatting helpers display readable camera metrics', () => {
  assert.equal(formatAltitude(1234.6), '1,235 m');
  assert.equal(formatRange(850), '850 m');
  assert.equal(formatRange(1350), '1.35 km');
  assert.equal(formatHeadingCardinal(0), '0° N');
  assert.equal(formatHeadingCardinal(90), '90° E');
  assert.equal(formatHeadingCardinal(225), '225° SW');
  assert.equal(formatStopCounter(0, 4), '01 / 04');
  assert.equal(formatStopCounter(3, 4), '04 / 04');
});

test('haversineDistanceKm and computeFlightDuration scale with distance', () => {
  const zeroDist = haversineDistanceKm({ lat: 0, lng: 0 }, { lat: 0, lng: 0 });
  assert.equal(zeroDist, 0);

  const nearbyDuration = computeFlightDuration({ lat: 0, lng: 0 }, { lat: 0.001, lng: 0.001 }, 2500);
  assert.equal(nearbyDuration, 1400);

  const crossCityDuration = computeFlightDuration({ lat: 0, lng: 0 }, { lat: 0.03, lng: 0.03 }, 2400);
  assert.equal(crossCityDuration, 2400);

  const intercontinentalDuration = computeFlightDuration({ lat: 10, lng: 10 }, { lat: 50, lng: 120 }, 2400);
  assert.equal(intercontinentalDuration, 5200);
});
