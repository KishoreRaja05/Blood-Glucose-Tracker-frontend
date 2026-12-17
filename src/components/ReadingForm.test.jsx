import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ReadingForm from './ReadingForm';
import { getTodayDateString, shiftDateString } from '../utils/readingValidation';

describe('ReadingForm', () => {
  const today = getTodayDateString();

  it('shows required validation message when value is empty', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <ReadingForm
        selectedDate={today}
        dailyReadings={[]}
        editingReading={null}
        onCancelEdit={vi.fn()}
        onSave={onSave}
      />
    );

    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a glucose value.'
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows range error when value is outside 40–600 mg/dl', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <ReadingForm
        selectedDate={today}
        dailyReadings={[]}
        editingReading={null}
        onCancelEdit={vi.fn()}
        onSave={onSave}
      />
    );

    const input = screen.getByLabelText(/glucose value/i);
    await user.type(input, '750');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Value must be between 40 and 600 mg/dl.'
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows duplicate slot error when slot is already logged for that date', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();

    render(
      <ReadingForm
        selectedDate={today}
        dailyReadings={[
          { id: 1, date: today, slot: 'After lunch', value: 140 },
        ]}
        editingReading={null}
        onCancelEdit={vi.fn()}
        onSave={onSave}
      />
    );

    await user.click(screen.getByRole('radio', { name: /after lunch/i }));
    await user.type(screen.getByLabelText(/glucose value/i), '148');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'You already have an After lunch reading for this date.'
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows max 4 readings per day error when all 4 slots are already logged', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const fullDay = [
      { id: 1, date: today, slot: 'Morning (fasting)', value: 95 },
      { id: 2, date: today, slot: 'After breakfast', value: 135 },
      { id: 3, date: today, slot: 'After lunch', value: 145 },
      { id: 4, date: today, slot: 'After dinner', value: 128 },
    ];

    render(
      <ReadingForm
        selectedDate={today}
        dailyReadings={fullDay}
        editingReading={null}
        onCancelEdit={vi.fn()}
        onSave={onSave}
      />
    );

    await user.type(screen.getByLabelText(/glucose value/i), '120');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'You can add only 4 readings per day.'
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it('shows future date error when date is in the future', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn();
    const tomorrow = shiftDateString(today, 1);

    render(
      <ReadingForm
        selectedDate={today}
        dailyReadings={[]}
        editingReading={null}
        onCancelEdit={vi.fn()}
        onSave={onSave}
      />
    );

    const dateInput = screen.getByLabelText(/^date$/i);
    await user.clear(dateInput);
    await user.type(dateInput, tomorrow);
    await user.type(screen.getByLabelText(/glucose value/i), '112');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Date cannot be in the future.'
    );
    expect(onSave).not.toHaveBeenCalled();
  });

  it('submits valid reading and calls onSave with numeric payload', async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);

    render(
      <ReadingForm
        selectedDate={today}
        dailyReadings={[]}
        editingReading={null}
        onCancelEdit={vi.fn()}
        onSave={onSave}
      />
    );

    await user.click(screen.getByRole('radio', { name: /after breakfast/i }));
    await user.type(screen.getByLabelText(/glucose value/i), '132');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(onSave).toHaveBeenCalledWith(
      { date: today, slot: 'After breakfast', value: 132 },
      null
    );
  });
});
