import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import type { BookingItem } from '../types';

interface MyBookingsViewProps {
  bookings: BookingItem[];
  loading: boolean;
  onCancelBooking: (bookingId: string) => Promise<void>;
}

export function MyBookingsView({ bookings, loading, onCancelBooking }: MyBookingsViewProps) {
  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
        Loading your bookings...
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-2">
        <Ticket className="w-10 h-10 text-slate-300 mx-auto" />
        <h3 className="text-lg font-semibold text-slate-900">No bookings yet</h3>
        <p className="text-sm text-slate-500">
          Head over to Upcoming Events to reserve tickets for your next event.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {bookings.map((booking) => {
        const isConfirmed = booking.status === 'confirmed';
        const eventStarted = new Date(booking.eventDateTime).getTime() <= Date.now();
        const canCancel = isConfirmed && !eventStarted;

        return (
          <div
            key={booking.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                    isConfirmed
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {booking.status}
                </span>
                <span className="text-xs font-mono text-slate-500">{booking.eventCode}</span>
              </div>

              <h3 className="text-lg font-bold text-slate-900">{booking.eventName}</h3>

              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {booking.venue}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-slate-400" />
                  {new Date(booking.eventDateTime).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </div>

              <p className="text-xs text-slate-500">
                Booked {new Date(booking.bookedAt).toLocaleString()} · {booking.tickets} ticket(s)
              </p>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
              <div className="text-left sm:text-right">
                <span className="text-xs text-slate-500 block">Total Paid</span>
                <span className="text-xl font-bold text-slate-900">
                  ${booking.totalPrice.toFixed(2)}
                </span>
              </div>

              {canCancel && (
                <button
                  type="button"
                  onClick={() => onCancelBooking(booking.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Cancel Booking</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
