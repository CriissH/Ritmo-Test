import assert from 'node:assert/strict';
import test from 'node:test';
import {
  calculateActivityDistanceTotalKm,
  calculateAverageSleepMinutes,
  calculateCardioAutoSplits,
  calculateCardioBlocksRpe,
  calculateBearingDegreesBetweenPoints,
  calculateDistanceMetersBetweenPoints,
  calculateGpsSegment,
  calculateHydrationDisplay,
  calculateHydrationTotalMl,
  calculateRouteDistanceKm,
  calculateRouteProgressKm,
  calculateServingCount,
  calculateSleepDurationMinutes,
  calculateStreetRouteInstructions,
  calculateTimeInBedMinutes,
  calculateTimedExerciseResult,
  decodePolyline6,
  estimateActivityCalories,
  formatDistanceToTurn,
  formatMeasurementValue,
  formatPace,
  formatSpeed,
  getDistanceActivityMet,
  getCardioFoxActivity,
  getHydrationVisualState,
  getLatestWeightKg,
  getSleepVisualState,
  isSleepDurationBelowThreshold,
  metersToKilometers,
  parseClockTimeMinutes,
  scaleNutrientValue,
  splitSleepDurationMinutes,
  sliceCardioRouteByDistance,
  smoothHeadingDegrees,
} from '../physical-calculations.js';

test('converts and formats activity distance, pace, speed, and turn distances', () => {
  assert.equal(metersToKilometers(1250), 1.25);
  assert.equal(formatPace(5, 1500), '5:00 min/km');
  assert.equal(formatSpeed(5, 1500), '12 km/h');
  assert.equal(formatMeasurementValue(12.5, 'reps'), '12,5 reps');
  assert.equal(formatDistanceToTurn(10), 'Ahora');
  assert.equal(formatDistanceToTurn(1000), 'en 1,0 km');
});

test('measures route lengths with Haversine distance and rejects distant progress fixes', () => {
  const oneDegreeLongitude = calculateDistanceMetersBetweenPoints([0, 0], [0, 1]);
  assert.ok(Math.abs(oneDegreeLongitude - 111194.93) < 0.1);
  assert.equal(calculateRouteDistanceKm([[0, 0], [0, 1]]), oneDegreeLongitude / 1000);
  assert.equal(calculateRouteProgressKm({ points: [[0, 0], [0, 1]] }, [0, 0]), 0);
  assert.equal(calculateRouteProgressKm({ points: [[0, 0], [0, 1]] }, [1, 0]), null);
});

test('uses GPS bearings and smooths direction through north without a full-circle jump', () => {
  assert.equal(calculateBearingDegreesBetweenPoints([0, 0], [1, 0]), 0);
  assert.equal(calculateBearingDegreesBetweenPoints([0, 0], [0, 1]), 90);
  assert.equal(calculateBearingDegreesBetweenPoints([0, 0], [-1, 0]), 180);
  assert.equal(calculateBearingDegreesBetweenPoints([0, 0], [0, -1]), 270);
  assert.equal(calculateBearingDegreesBetweenPoints([0, 0], [0, 0]), null);
  assert.equal(smoothHeadingDegrees(359, 1, 0.5), 0);
});

test('decodes route coordinates and attaches a kilometer offset to its maneuvers', () => {
  assert.deepEqual(decodePolyline6('??'), [[0, 0]]);
  assert.deepEqual(calculateStreetRouteInstructions([{
    shape: '??',
    maneuvers: [{ begin_shape_index: 0, instruction: 'Inicio' }],
  }]), [{ instruction: 'Inicio', routeDistanceKm: 0 }]);
});

test('filters GPS jitter and implausible jumps before adding measured distance', () => {
  const previous = { latitude: 0, longitude: 0, accuracy: 5, timestamp: 1000 };
  const accepted = calculateGpsSegment(previous, {
    latitude: 0,
    longitude: 0.0001,
    accuracy: 5,
    timestamp: 2000,
  });
  const noise = calculateGpsSegment(previous, {
    latitude: 0,
    longitude: 0.00001,
    accuracy: 5,
    timestamp: 2000,
  });
  const jump = calculateGpsSegment(previous, {
    latitude: 0,
    longitude: 0.001,
    accuracy: 5,
    timestamp: 2000,
  });

  assert.equal(accepted.accepted, true);
  assert.ok(Math.abs(accepted.speedKmh - 40.03) < 0.1);
  assert.equal(noise.accepted, false);
  assert.equal(jump.discardedForSpeed, true);
});

test('uses activity MET buckets and reports an approximate active-calorie estimate', () => {
  assert.equal(getDistanceActivityMet('walking', 4), 3);
  assert.equal(getDistanceActivityMet('running', 6.4), 6.5);
  assert.equal(getDistanceActivityMet('cycling', 16.1), 6.8);
  assert.equal(estimateActivityCalories({
    type: 'walking',
    distanceKm: 4,
    durationSeconds: 3600,
    weightKg: 70,
  }), 147);
  assert.equal(estimateActivityCalories({
    type: 'walking',
    distanceKm: 4,
    durationSeconds: 3600,
    weightKg: null,
  }), null);
});

test('selects only the latest valid, non-deleted body-mass measurement', () => {
  assert.equal(getLatestWeightKg([
    { date: '2026-01-02', value: 70 },
    { date: '2026-01-03', value: 71 },
    { date: '2026-01-04', value: 800 },
    { date: '2026-01-05', value: 72, deletedAt: '2026-01-06T00:00:00Z' },
  ]), 71);
  assert.equal(getLatestWeightKg([]), null);
});

test('converts and summarizes sleep durations without making health judgments', () => {
  assert.equal(parseClockTimeMinutes('22:30'), 1350);
  assert.equal(parseClockTimeMinutes('24:00'), null);
  assert.equal(calculateSleepDurationMinutes(7, 15), 435);
  assert.equal(calculateTimeInBedMinutes(1350, 390), 480);
  assert.equal(calculateTimeInBedMinutes(500, 500), null);
  assert.equal(calculateAverageSleepMinutes([330, 390]), 360);
  assert.equal(calculateAverageSleepMinutes([]), null);
  assert.deepEqual(splitSleepDurationMinutes(435), { hours: 7, minutes: 15 });
  assert.equal(getSleepVisualState(299).key, 'exhausted');
  assert.equal(getSleepVisualState(300).key, 'sleepy');
  assert.equal(getSleepVisualState(420).key, 'rested');
  assert.equal(isSleepDurationBelowThreshold(359, 360), true);
  assert.equal(isSleepDurationBelowThreshold(360, 360), false);
  assert.equal(isSleepDurationBelowThreshold(null, 360), false);
});

test('scales declared nutrition values and converts timed-exercise results', () => {
  assert.equal(scaleNutrientValue(12, 50, 100), 6);
  assert.equal(calculateServingCount(300, 150), 2);
  assert.equal(calculateTimedExerciseResult(30, 'seconds', 29.6), 30);
  assert.equal(calculateTimedExerciseResult(2, 'minutes', 90), 1.5);
  assert.equal(calculateTimedExerciseResult(2, 'minutes', 200), 2);
});

test('builds GPS splits with automatic activity-specific distances and weighted manual RPE', () => {
  const samples = [
    { point: [-34, -59], distanceMeters: 0, elapsedSeconds: 0 },
    { point: [-34, -58.99], distanceMeters: 600, elapsedSeconds: 60 },
    { point: [-34, -58.98], distanceMeters: 1200, elapsedSeconds: 120 },
    { point: [-34, -58.97], distanceMeters: 1800, elapsedSeconds: 180 },
    { point: [-34, -58.96], distanceMeters: 2400, elapsedSeconds: 240 },
  ];
  const walkingSplits = calculateCardioAutoSplits(samples, 'walking', 260);
  const cyclingSplits = calculateCardioAutoSplits([
    { point: [-34, -59], distanceMeters: 0, elapsedSeconds: 0 },
    { point: [-34, -58.8], distanceMeters: 12400, elapsedSeconds: 1200 },
  ], 'cycling');
  const customSplits = calculateCardioAutoSplits(samples, 'running', undefined, 0.5);

  assert.deepEqual(walkingSplits.map(({ distanceKm, durationSeconds }) => [distanceKm, durationSeconds]), [
    [1, 100],
    [1, 100],
    [0.4, 60],
  ]);
  assert.equal(walkingSplits[0].routeParts[0].length, 3);
  assert.deepEqual(cyclingSplits.map(({ distanceKm }) => distanceKm), [5, 5, 2.4]);
  assert.deepEqual(customSplits.map(({ distanceKm, durationSeconds }) => [distanceKm, durationSeconds]), [
    [0.5, 50],
    [0.5, 50],
    [0.5, 50],
    [0.5, 50],
    [0.4, 40],
  ]);
  assert.equal(customSplits[0].label, 'Bloque 1 · 0–0,5 km');
  assert.equal(sliceCardioRouteByDistance(samples, 1000, 2000)[0].length, 4);
  assert.equal(calculateCardioBlocksRpe([
    { rpe: 10, isWarmup: true },
    { rpe: 4, isWarmup: false },
    { rpe: 8, isWarmup: false },
  ]).value, 7);
  assert.equal(calculateCardioBlocksRpe([{ rpe: 10, isWarmup: true }]).value, null);
});

test('maps cardio RPE bands onto official Fox Engine activity names', () => {
  assert.equal(getCardioFoxActivity('cycling', 7), 'cycling');
  assert.equal(getCardioFoxActivity('cycling', 8), 'cycling_tired_ride');
  assert.equal(getCardioFoxActivity('cycling', 9), 'cycling_effort_hard');
  assert.equal(getCardioFoxActivity('cycling', 10), 'cycling_effort_wiped');
  assert.equal(getCardioFoxActivity('running', 9), 'effort_hard');
  assert.equal(getCardioFoxActivity('running', 10), 'effort_wiped');
  assert.equal(getCardioFoxActivity('walking', 6), 'effort_fresh');
});

test('sums only the supplied hydration and activity entries', () => {
  assert.equal(calculateHydrationTotalMl([{ amountMl: 250 }, { amountMl: 500 }]), 750);
  assert.equal(calculateActivityDistanceTotalKm([{ distanceKm: 1.5 }, { distanceKm: 2 }]), 3.5);
});

test('calculates hydration display values without capping the recorded total', () => {
  const display = calculateHydrationDisplay(750, 500);
  assert.equal(display.safeMl, 750);
  assert.equal(display.bottleCount, 2);
  assert.deepEqual(display.bottles.map(({ fillHeight }) => fillHeight), [38, 19]);
  assert.equal(display.breakdownText, '0,8 L acumulados · 1 botellita de 500 ml + 250 ml');
  assert.equal(calculateHydrationDisplay(4500, 500).visibleBottleCount, 6);
  assert.equal(calculateHydrationDisplay(-1, 0).safeBottleSize, 500);
  assert.deepEqual(getHydrationVisualState(999), { low: true, high: false });
  assert.deepEqual(getHydrationVisualState(2000), { low: false, high: true });
});
