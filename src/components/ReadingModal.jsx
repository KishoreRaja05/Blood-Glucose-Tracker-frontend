import { useEffect, useState } from 'react';
import ReadingForm from './ReadingForm';

export default function ReadingModal({
  isOpen,
  selectedDate,
  dailyReadings,
  editingReading,
  onClose,
  onSave,
}) {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setClosing(false);
      return undefined;
    }
    if (!rendered) return undefined;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setRendered(false);
      setClosing(false);
      return undefined;
    }

    setClosing(true);
    const timer = setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, 180);
    return () => clearTimeout(timer);
  }, [isOpen, rendered]);

  useEffect(() => {
    if (!isOpen) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') {
        onClose();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!rendered) return null;

  return (
    <div
      className={`modal-backdrop ${closing ? 'animate-fade-out' : 'animate-fade'}`}
      role="dialog"
      aria-modal="true"
      aria-label={editingReading ? 'Edit Glucose Reading' : 'Add Glucose Reading'}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={`modal-dialog ${closing ? 'animate-modal-out' : 'animate-modal'}`}>
        <button
          type="button"
          className="modal-close-btn"
          aria-label="Close modal"
          onClick={onClose}
        >
          &times;
        </button>
        <ReadingForm
          selectedDate={selectedDate}
          dailyReadings={dailyReadings}
          editingReading={editingReading}
          onCancelEdit={onClose}
          onSave={onSave}
        />
      </div>
    </div>
  );
}
