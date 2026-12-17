import { describe, expect, it } from 'vitest';
import {
  getGlucoseBand,
  getTodayDateString,
  shiftDateString,
  validateReadingForm,
} from './readingValidation';

describe('readingValidation utilities', () => {
  it('classifies glucose values into clinical display bands', () => {
    expect(getGlucoseBand(65)).toEqual({ label: 'Low', tone: 'low' });
    expect(getGlucoseBand(110)).toEqual({ label: 'In Range', tone: 'normal' });
    expect(getGlucoseBand(165)).toEqual({ label: 'Elevated', tone: 'elevated' });
    expect(getGlucoseBand(210)).toEqual({ label: 'High', tone: 'high' });
  });

  it('shifts calendar dates across month boundaries', () => {
    expect(shiftDateString('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDateString('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('allows updating an existing reading without triggering duplicate slot error', () => {
    const today = getTodayDateString();
    const existing = [
      { id: 1, date: today, slot: 'Morning (fasting)', value: 95 },
      { id: 2, date: today, slot: 'After breakfast', value: 132 },
      { id: 3, date: today, slot: 'After lunch', value: 148 },
      { id: 4, date: today, slot: 'After dinner', value: 129 },
    ];

    expect(
      validateReadingForm(
        { date: today, slot: 'After lunch', value: '150' },
        existing,
        3
      )
    ).toBeNull();
  });
});
