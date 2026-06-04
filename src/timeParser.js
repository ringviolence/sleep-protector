// Parses user-entered time strings according to spec rules.
// mode: 'bedtime' | 'wake'
// Returns 'HH:MM' or null if unparseable.

export function parseTimeInput(input, mode) {
  const raw = input.trim().toLowerCase();
  if (!raw) return null;

  // Detect explicit am/pm
  let explicitPeriod = null;
  let digits = raw;

  if (raw.endsWith('pm') || raw.endsWith('p')) {
    explicitPeriod = 'pm';
    digits = raw.replace(/p(m)?$/, '').trim();
  } else if (raw.endsWith('am') || raw.endsWith('a')) {
    explicitPeriod = 'am';
    digits = raw.replace(/a(m)?$/, '').trim();
  }

  // Strip colons for uniform parsing
  digits = digits.replace(':', '');

  let hours, minutes;

  if (/^\d{1,2}$/.test(digits)) {
    hours = parseInt(digits, 10);
    minutes = 0;
  } else if (/^\d{3,4}$/.test(digits)) {
    const padded = digits.padStart(4, '0');
    hours = parseInt(padded.slice(0, 2), 10);
    minutes = parseInt(padded.slice(2), 10);
  } else {
    return null;
  }

  if (minutes < 0 || minutes > 59) return null;
  if (hours < 0 || hours > 23) return null;

  // Apply period rules
  if (explicitPeriod === 'pm') {
    if (hours !== 12) hours += 12;
    if (hours > 23) return null;
  } else if (explicitPeriod === 'am') {
    if (hours === 12) hours = 0;
  } else {
    // Default rules
    if (mode === 'bedtime') {
      // Hours 7–11 → PM; hour 12 → midnight (0); hours 1–6 → AM
      if (hours >= 7 && hours <= 11) hours += 12;
      else if (hours === 12) hours = 0;
      // 1–6 stay as-is (AM)
    } else {
      // wake: default AM; hour 12 → noon
      if (hours === 12) hours = 12; // noon, keep 12
      // all others stay as AM
    }
  }

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

// Formats HH:MM for display: e.g. "1:30 AM", "11:00 PM", "12:00 AM"
export function formatTime(timeStr) {
  if (!timeStr) return '';
  const [h, m] = timeStr.split(':').map(Number);
  const period = h < 12 ? 'AM' : 'PM';
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${String(m).padStart(2, '0')} ${period}`;
}
