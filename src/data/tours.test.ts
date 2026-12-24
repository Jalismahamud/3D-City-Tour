import assert from 'node:assert/strict';
import test from 'node:test';
import { CITY_TOURS, getTotalDistrictCount, getTotalLandmarkCount } from './tours.ts';

test('covers all 8 divisions of Bangladesh', () => {
  assert.equal(CITY_TOURS.length, 8);
  const divisionIds = new Set(CITY_TOURS.map((c) => c.id));
  assert.equal(divisionIds.size, 8);
});

test('covers all 64 unique districts (Zilas) of Bangladesh', () => {
  assert.equal(getTotalDistrictCount(), 64);
  const countsByDivision = Object.fromEntries(
    CITY_TOURS.map((division) => [
      division.id,
      new Set(division.stops.map((s) => s.district)).size,
    ])
  );
  assert.deepEqual(countsByDivision, {
    dhaka: 13,
    chattogram: 11,
    sylhet: 4,
    rajshahi: 8,
    khulna: 10,
    barishal: 6,
    rangpur: 8,
    mymensingh: 4,
  });
});

test('every landmark has a unique id, live searchQuery, and safe preview anchor', () => {
  const ids = new Set<string>();
  for (const division of CITY_TOURS) {
    assert.ok(division.heroImage.startsWith('/src/assets/images/'));
    for (const stop of division.stops) {
      assert.ok(!ids.has(stop.id), `Duplicate stop id: ${stop.id}`);
      ids.add(stop.id);
      assert.ok(stop.district.trim().length > 0);
      assert.ok(stop.searchQuery.trim().length > 5);
      assert.ok(stop.previewAnchor.x >= 14 && stop.previewAnchor.x <= 82);
      assert.ok(stop.previewAnchor.y >= 24 && stop.previewAnchor.y <= 50);
    }
  }
  assert.equal(getTotalLandmarkCount(), ids.size);
  assert.ok(ids.size >= 80, `Expected at least 80 landmarks, got ${ids.size}`);
});
