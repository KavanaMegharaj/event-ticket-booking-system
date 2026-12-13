import { useState, type FormEvent } from 'react';
import { Ticket, X } from 'lucide-react';
import type { EventItem } from '../types';

interface BookModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: (eventId: string, tickets: number) => Promise<void>;
}

export function BookModal({ event, onClose, onConfirm }: BookModalProps) {
  const [tickets, setTickets] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const parsedTickets = Number(tickets);
  const isValidCount =
    Number.isInteger(parsedTickets) &&
    parsedTickets >= 1 &&
    parsedTickets <= event.seatsAvailable;
  const totalPreview = isValidCount ? (parsedTickets * event.ticketPrice).toFixed(2) : '0.00';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidCount) {
      setError(`Enter a whole number between 1 and ${event.seatsAvailable}.`);
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onConfirm(event.id, parsedTickets);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Booking failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-pista-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-pista-200 w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-pista-100 bg-gradient-to-r from-pista-50 to-blush-50">
          <div className="flex items-center gap-2 font-bold text-pista-950">
            <Ticket className="w-5 h-5 text-pista-600" />
            <h3>Book Tickets</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="p-1 text-pista-600 hover:text-pista-950 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="bg-pista-50/70 rounded-xl p-4 border border-pista-200/80">
            <p className="font-semibold text-pista-950">{event.name}</p>
            <p className="text-xs text-pista-700 mt-0.5">
              {event.venue} · ${event.ticketPrice.toFixed(2)} per ticket ·{' '}
              {event.seatsAvailable} available
            </p>
          </div>

          {error && (
            <div className="rounded-lg bg-blush-50 border border-blush-200 px-3 py-2 text-sm text-blush-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="book-tickets" className="block text-sm font-medium text-pista-900 mb-1">
              Number of Tickets
            </label>
            <input
              id="book-tickets"
              type="number"
              min={1}
              max={event.seatsAvailable}
              step={1}
              value={tickets}
              onChange={(e) => setTickets(e.target.value)}
              className="w-full px-3 py-2 border border-pista-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pista-500"
            />
          </div>

          <div className="flex items-center justify-between bg-blush-50 border border-blush-200 rounded-xl px-4 py-3 text-sm">
            <span className="font-medium text-blush-900">Total Price</span>
            <span className="text-lg font-bold text-blush-700">${totalPreview}</span>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-pista-200 text-sm font-semibold text-pista-800 hover:bg-pista-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 rounded-xl bg-pista-600 hover:bg-pista-700 disabled:opacity-60 text-white text-sm font-semibold shadow-sm"
            >
              {submitting ? 'Booking...' : 'Confirm Booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
