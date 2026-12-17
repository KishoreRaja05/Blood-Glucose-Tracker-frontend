export const SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

export const MAX_READINGS_PER_DAY = 4;

export function getTodayDateString(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function shiftDateString(dateStr, deltaDays) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + deltaDays);
  return getTodayDateString(dt);
}

export function getGlucoseBand(value) {
  if (value < 70) {
    return { label: 'Low', tone: 'low' };
  }
  if (value <= 140) {
    return { label: 'In Range', tone: 'normal' };
  }
  if (value <= 180) {
    return { label: 'Elevated', tone: 'elevated' };
  }
  return { label: 'High', tone: 'high' };
}

/**
 * Validates reading form values against the exact assignment rules.
 * Returns an error message string, or null when valid.
 */
export function validateReadingForm(
  { date, slot, value },
  readingsForTargetDate = [],
  editingId = null
) {
  const today = getTodayDateString();
  const trimmedDate = typeof date === 'string' ? date.trim() : '';

  if (!trimmedDate) {
    return 'Please enter a valid date.';
  }
  if (trimmedDate > today) {
    return 'Date cannot be in the future.';
  }
  if (!SLOTS.includes(slot)) {
    return 'Please select a valid time slot.';
  }

  const raw = value === undefined || value === null ? '' : String(value).trim();
  if (!raw) {
    return 'Please enter a glucose value.';
  }

  const numeric = Number(raw);
  if (!Number.isInteger(numeric) || numeric < 40 || numeric > 600) {
    return 'Value must be between 40 and 600 mg/dl.';
  }

  const othersOnDate = readingsForTargetDate.filter((r) => r.id !== editingId);
  if (othersOnDate.length >= MAX_READINGS_PER_DAY) {
    return 'You can add only 4 readings per day.';
  }
  if (othersOnDate.some((r) => r.slot === slot)) {
    return `You already have an ${slot} reading for this date.`;
  }

  return null;
}
