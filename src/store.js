// All persistence via localStorage. Keys:
//   dusk:day:{YYYY-MM-DD} → DayRecord
//   dusk:settings → Settings

const DAY_PREFIX = 'dusk:day:';
const SETTINGS_KEY = 'dusk:settings';

export const DEFAULT_SETTINGS = {
  bedtimeTarget: '01:00',
  wakeTarget: '08:30',
  eveningRoutine: ['No screens 30 min', 'Read', 'Stretch'],
  morningRoutine: ['Drink water', 'Stretch', 'Journal'],
  thresholds: { green: 14, yellow: 7 },
};

export function getSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

// DayRecord shape:
// {
//   bedtime: 'HH:MM' | null,
//   wake: 'HH:MM' | null,
//   eveningItems: { [label]: 'done'|'not-done'|'open' },
//   morningItems: { [label]: 'done'|'not-done'|'open' },
//   note: string,
// }

export function getDayRecord(dateStr) {
  try {
    const raw = localStorage.getItem(DAY_PREFIX + dateStr);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function saveDayRecord(dateStr, record) {
  localStorage.setItem(DAY_PREFIX + dateStr, JSON.stringify(record));
}

// Returns all stored day keys as YYYY-MM-DD strings
export function getAllDayKeys() {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k.startsWith(DAY_PREFIX)) keys.push(k.slice(DAY_PREFIX.length));
  }
  return keys;
}
