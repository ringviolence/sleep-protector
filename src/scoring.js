// Converts HH:MM time string to minutes since midnight
function toMinutes(timeStr) {
  if (!timeStr) return null;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

// Bedtime score: accelerating cost past target
// Target = +5, +30min = +3, +60 = -1, +90 = -6, +120+ = -12
function bedtimeScore(bedtime, targetStr) {
  const bed = toMinutes(bedtime);
  const target = toMinutes(targetStr);
  if (bed === null || target === null) return 0;

  // Normalize to handle crossing midnight: bedtime is typically late night
  // If bed is in AM hours (0-6), treat as next-day (add 24h)
  let bedAdj = bed;
  if (bedAdj < 7 * 60) bedAdj += 24 * 60;
  let targetAdj = target;
  if (targetAdj < 7 * 60) targetAdj += 24 * 60;

  const late = bedAdj - targetAdj; // minutes late (negative = early)

  if (late <= 0) return 5;
  if (late <= 30) return 3;
  if (late <= 60) return -1;
  if (late <= 90) return -6;
  return -12;
}

// Wake score: linear with floor. Target = 5, each 30min late = -1, floor 1
function wakeScore(wake, targetStr) {
  const wakeMin = toMinutes(wake);
  const target = toMinutes(targetStr);
  if (wakeMin === null || target === null) return 0;

  const late = wakeMin - target;
  if (late <= 0) return 5;
  const score = 5 - Math.floor(late / 30);
  return Math.max(1, score);
}

// Routine score: (done / total) * 5, or fallback value for button-mode
function routineScore(items, fallbackValue) {
  if (fallbackValue !== undefined) return fallbackValue;
  const labels = Object.keys(items);
  if (labels.length === 0) return 0;
  const done = labels.filter(l => items[l] === 'done').length;
  return (done / labels.length) * 5;
}

export function computeScore(record, settings) {
  if (!record) return null;
  const bs = bedtimeScore(record.bedtime, settings.bedtimeTarget);
  const ws = wakeScore(record.wake, settings.wakeTarget);
  const es = routineScore(record.eveningItems || {}, record.eveningFallback);
  const ms = routineScore(record.morningItems || {}, record.morningFallback);
  return bs + ws + es + ms;
}

// Determines the calendar dot state for a day
// Returns: 'green' | 'yellow' | 'red' | 'grey' | null
export function dotState(record, settings) {
  if (!record) return null;

  const hasAny = record.bedtime || record.wake ||
    Object.keys(record.eveningItems || {}).length > 0 ||
    Object.keys(record.morningItems || {}).length > 0;
  if (!hasAny) return null;

  const isComplete = isRecordComplete(record, settings);
  if (!isComplete) return 'grey';

  const score = computeScore(record, settings);
  const { green, yellow } = settings.thresholds;
  if (score >= green) return 'green';
  if (score >= yellow) return 'yellow';
  return 'red';
}

export function isRecordComplete(record, settings) {
  if (!record) return false;
  if (!record.bedtime || !record.wake) return false;

  // Check evening routine completion
  const eItems = record.eveningItems || {};
  if (record.eveningFallback === undefined) {
    const eLabels = Object.keys(eItems);
    if (settings.eveningRoutine.length > 0) {
      const allAnswered = settings.eveningRoutine.every(
        label => eItems[label] === 'done' || eItems[label] === 'not-done'
      );
      if (!allAnswered) return false;
    }
  }

  // Check morning routine completion
  const mItems = record.morningItems || {};
  if (record.morningFallback === undefined) {
    if (settings.morningRoutine.length > 0) {
      const allAnswered = settings.morningRoutine.every(
        label => mItems[label] === 'done' || mItems[label] === 'not-done'
      );
      if (!allAnswered) return false;
    }
  }

  return true;
}
