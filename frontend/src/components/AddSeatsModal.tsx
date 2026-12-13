import { useState, type FormEvent } from 'react';
import { PlusCircle, X } from 'lucide-react';
import type { EventItem } from '../types';

interface AddSeatsModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: string, seats: number) => Promise<void>;
}

export function AddSeatsModal({ event, onClose, onConfirm }: AddSeatsModalProps) {
  const [seats, setSeats] = useState('25');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const count = Number(seats);
    if (!Number.isInteger(count) || count < 1) {
      setError('Enter a whole number of at least 1 seat.');
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      await onConfirm(event.id, count);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add seats.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-pista-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-pista-200 w-full max-w-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-pista-100 bg-gradient-to-r from-pista-50 to-blush-50">
          <div className="flex items-center gap-2 font-bold text-pista-950">
            <PlusCircle className="w-5 h-5 text-pista-600" />
            <h3>Add Seats</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add seats dialog"
            className="p-1 text-pista-600 hover:text-pista-950 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-sm text-pista-800">
            Add capacity to <strong className="text-pista-950">{event.name}</strong> (currently{' '}
            {event.seatsAvailable} seats available).
          </p>

          {error && (
            <div className="rounded-lg bg-blush-50 border border-blush-200 px-3 py-2 text-sm text-blush-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="add-seats-count" className="block text-sm font-medium text-pista-900 mb-1">
              Additional Seats
            </label>
            <input
              id="add-seats-count"
              type="number"
              min={1}
              step={1}
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-full px-3 py-2 border border-pista-200 rounded-xl text-sm"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-xl border border-pista-200 text-sm font-semibold text-pista-800 hover:bg-pista-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2 rounded-xl bg-pista-600 hover:bg-pista-700 text-white text-sm font-semibold"
            >
              {submitting ? 'Adding...' : 'Add Seats'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
