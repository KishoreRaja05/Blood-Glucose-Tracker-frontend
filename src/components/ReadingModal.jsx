import { useEffect } from 'react';
import ReadingForm from './ReadingForm';

export default function ReadingModal({
  isOpen,
  selectedDate,
  dailyReadings,
  editingReading,
  onClose,
  onSave,
}) {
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

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop animate-fade"
      role="dialog"
      aria-modal="true"
      aria-label={editingReading ? 'Edit Glucose Reading' : 'Add Glucose Reading'}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog animate-modal">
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
