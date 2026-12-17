import { useEffect, useState } from 'react';
import {
  SLOTS,
  getTodayDateString,
  validateReadingForm,
} from '../utils/readingValidation';

export default function ReadingForm({
  selectedDate,
  dailyReadings,
  editingReading,
  onCancelEdit,
  onSave,
}) {
  const today = getTodayDateString();
  const [date, setDate] = useState(selectedDate);
  const [slot, setSlot] = useState(SLOTS[0]);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Sync form when editing target or selectedDate changes
  useEffect(() => {
    setError('');
    if (editingReading) {
      setDate(editingReading.date);
      setSlot(editingReading.slot);
      setValue(String(editingReading.value));
      return;
    }

    setDate(selectedDate);
    setValue('');
    const takenSlots = new Set(dailyReadings.map((r) => r.slot));
    const nextAvailable = SLOTS.find((s) => !takenSlots.has(s)) || SLOTS[0];
    setSlot(nextAvailable);
  }, [editingReading, selectedDate, dailyReadings]);

  const takenForDisplayedDate =
    date === selectedDate
      ? new Set(
          dailyReadings
            .filter((r) => !editingReading || r.id !== editingReading.id)
            .map((r) => r.slot)
        )
      : new Set();

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const knownReadingsForDate = date === selectedDate ? dailyReadings : [];
    const clientError = validateReadingForm(
      { date, slot, value },
      knownReadingsForDate,
      editingReading?.id ?? null
    );

    if (clientError) {
      setError(clientError);
      return;
    }

    setSubmitting(true);
    try {
      await onSave(
        { date, slot, value: Number(value) },
        editingReading?.id ?? null
      );
      if (!editingReading) {
        setValue('');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      className={`card panel-card animate-enter ${
        editingReading ? 'card-editing' : ''
      }`}
      style={{ animationDelay: '120ms' }}
    >
      <div className="panel-header">
        <div>
          <h3>{editingReading ? 'Edit Reading' : 'Add Glucose Reading'}</h3>
          <p className="muted-text">
            {editingReading
              ? `Updating ${editingReading.slot} on ${editingReading.date}`
              : 'Record up to 4 readings per day (40 – 600 mg/dl)'}
          </p>
        </div>
        {editingReading && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancelEdit}
          >
            Cancel
          </button>
        )}
      </div>

      {error && (
        <div className="alert-error animate-shake" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="stack-form" noValidate>
        <label className="field">
          <span>Date</span>
          <input
            type="date"
            value={date}
            max={today}
            onChange={(e) => {
              setDate(e.target.value);
              setError('');
            }}
          />
        </label>

        <div className="field">
          <span>Time Slot</span>
          <div className="slot-grid" role="radiogroup" aria-label="Time Slot">
            {SLOTS.map((slotOption) => {
              const isSelected = slot === slotOption;
              const isTaken = takenForDisplayedDate.has(slotOption);
              return (
                <button
                  key={slotOption}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`slot-pill ${isSelected ? 'active' : ''} ${
                    isTaken ? 'taken' : ''
                  }`}
                  onClick={() => {
                    setSlot(slotOption);
                    setError('');
                  }}
                >
                  <span>{slotOption}</span>
                  {isTaken && <span className="slot-check">Logged</span>}
                </button>
              );
            })}
          </div>
        </div>

        <label className="field">
          <span>Glucose Value (mg/dl)</span>
          <div className="input-with-unit">
            <input
              type="number"
              inputMode="numeric"
              min={40}
              max={600}
              step={1}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError('');
              }}
              placeholder="e.g. 124"
            />
            <span className="unit-label">mg/dl</span>
          </div>
        </label>

        <button
          type="submit"
          className="btn btn-primary btn-block"
          disabled={submitting}
        >
          {submitting
            ? 'Saving...'
            : editingReading
            ? 'Update Reading'
            : 'Save Reading'}
        </button>
      </form>
    </section>
  );
}
