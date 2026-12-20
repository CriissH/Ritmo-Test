import assert from 'node:assert/strict';
import test from 'node:test';
import { calculateRoutineRpe, routineRpeActivity } from '../physical-calculations.js';

test('weights the peak RPE and excludes warmup sets', () => {
  const summary = calculateRoutineRpe([
    { rpe: 1, category: 'warmup' },
    { rpe: 4, category: 'effective' },
    { rpe: 8, category: 'effective' },
  ]);

  assert.equal(summary.value, 7);
  assert.equal(summary.effectiveSetCount, 2);
  assert.equal(summary.scoredSetCount, 2);
});

test('applies volume bonuses at 16, 24, and 25 effective sets', () => {
  const entries = (count) => Array.from({ length: count }, (_, index) => ({
    rpe: index % 2 ? 6 : 5,
    category: 'effective',
  }));
  const volume15 = calculateRoutineRpe(entries(15));
  const volume16 = calculateRoutineRpe(entries(16));
  const volume24 = calculateRoutineRpe(entries(24));
  const volume25 = calculateRoutineRpe(entries(25));

  assert.equal(volume15.volumeBonus, 0);
  assert.equal(volume16.volumeBonus, 0.5);
  assert.equal(volume24.volumeBonus, 0.5);
  assert.equal(volume25.volumeBonus, 1);
  assert.equal(volume25.value, 7);
  assert.equal(calculateRoutineRpe([
    ...entries(15),
    { rpe: 10, category: 'warmup' },
  ]).volumeBonus, 0);
});

test('clamps the score and reports no calculated value without effective RPEs', () => {
  assert.equal(calculateRoutineRpe([{ rpe: 1, category: 'effective' }]).value, 1);
  assert.equal(calculateRoutineRpe([{ rpe: 10, category: 'effective' }]).value, 10);
  assert.equal(calculateRoutineRpe([{ rpe: 10, category: 'warmup' }]).value, null);
});

test('maps each final RPE band to its Fox Engine activity', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(routineRpeActivity), [
    'effort_recovery',
    'effort_recovery',
    'effort_fresh',
    'effort_fresh',
    'effort_solid',
    'effort_solid',
    'effort_tempo',
    'effort_hard',
    'effort_hard',
    'effort_wiped',
  ]);
});
