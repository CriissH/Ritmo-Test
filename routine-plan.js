const ROUTINE_WARMUP_MINUTES = 15;
const ROUTINE_MISSED_GRACE_MINUTES = 30;
const TIME_PATTERN = /^(?:[01]\d|2[0-3]):[0-5]\d$/;

export function getRoutineScheduleState(scheduledTime, now = new Date()) {
  if (typeof scheduledTime !== 'string' || !TIME_PATTERN.test(scheduledTime)) return 'planned';

  const [hours, minutes] = scheduledTime.split(':').map(Number);
  const scheduledAt = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes,
  );
  const minutesUntilWorkout = (scheduledAt.getTime() - now.getTime()) / 60_000;

  if (minutesUntilWorkout > ROUTINE_WARMUP_MINUTES) return 'planned';
  if (minutesUntilWorkout <= -ROUTINE_MISSED_GRACE_MINUTES) return 'impatient';
  return 'warmup';
}
