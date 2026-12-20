import assert from 'node:assert/strict';
import test from 'node:test';
import { getRoutineScheduleState } from '../routine-plan.js';

test('switches from planned to warmup 15 minutes before the schedule', () => {
  const scheduledAt = new Date(2026, 5, 15, 18, 0);

  assert.equal(getRoutineScheduleState('18:00', new Date(2026, 5, 15, 17, 44)), 'planned');
  assert.equal(getRoutineScheduleState('18:00', new Date(2026, 5, 15, 17, 45)), 'warmup');
  assert.equal(getRoutineScheduleState('18:00', scheduledAt), 'warmup');
});

test('marks a planned routine impatient after the 30-minute grace period', () => {
  assert.equal(getRoutineScheduleState('18:00', new Date(2026, 5, 15, 18, 29)), 'warmup');
  assert.equal(getRoutineScheduleState('18:00', new Date(2026, 5, 15, 18, 30)), 'impatient');
});

test('keeps unscheduled and invalid times in the planned state', () => {
  const now = new Date(2026, 5, 15, 23, 59);

  assert.equal(getRoutineScheduleState('', now), 'planned');
  assert.equal(getRoutineScheduleState('25:00', now), 'planned');
});
