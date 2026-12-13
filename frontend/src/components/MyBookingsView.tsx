import { useState } from 'react';
import { Calendar, MapPin, QrCode, Ticket, XCircle } from 'lucide-react';
import type { BookingItem } from '../types';
import { TicketPassModal } from './TicketPassModal';

interface MyBookingsViewProps {
  bookings: BookingItem[];
  loading: boolean;
  userName: string;
  onCancelBooking: (bookingId: string) => Promise<void>;
}

export function MyBookingsView({
  bookings,
  loading,
  userName,
  onCancelBooking,
}: MyBookingsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | 'confirmed' | 'cancelled'>('all');
  const [selectedPass, setSelectedPass] = useState<BookingItem | null>(null);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-pista-200 p-10 text-center text-pista-700">
        Loading your bookings...
      </div>
    );
  }

  if (bookings.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-pista-200 p-12 text-center space-y-2">
        <Ticket className="w-10 h-10 text-blush-300 mx-auto" />
        <h3 className="text-lg font-semibold text-pista-950">No bookings yet</h3>
        <p className="text-sm text-pista-700/80">
          Head over to Upcoming Events to reserve tickets for your next event.
        </p>
      </div>
    );
  }

  const confirmedBookings = bookings.filter((b) => b.status === 'confirmed');
  const totalTickets = confirmedBookings.reduce((sum, b) => sum + b.tickets, 0);
  const totalSpent = confirmedBookings.reduce((sum, b) => sum + b.totalPrice, 0);

  const visibleBookings =
    statusFilter === 'all' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <div className="space-y-5">
      {/* Spending Summary + Status Filter Tabs */}
      <div className="bg-white rounded-2xl border border-pista-200 p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-6 text-sm">
          <div>
            <span className="text-xs text-pista-700/80 block">Active Bookings</span>
            <span className="text-lg font-bold text-pista-950">{confirmedBookings.length}</span>
          </div>
          <div>
            <span className="text-xs text-pista-700/80 block">Active Tickets</span>
            <span className="text-lg font-bold text-pista-950">{totalTickets}</span>
          </div>
          <div>
            <span className="text-xs text-pista-700/80 block">Confirmed Spend</span>
            <span className="text-lg font-bold text-blush-600">${totalSpent.toFixed(2)}</span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-pista-50 p-1 rounded-xl border border-pista-100 self-start sm:self-auto">
          {(['all', 'confirmed', 'cancelled'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                statusFilter === tab
                  ? 'bg-white text-pista-900 shadow-sm border border-blush-200'
                  : 'text-pista-700 hover:text-pista-950'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {visibleBookings.map((booking) => {
        const isConfirmed = booking.status === 'confirmed';
        const eventStarted = new Date(booking.eventDateTime).getTime() <= Date.now();
        const canCancel = isConfirmed && !eventStarted;
        const reference = `#BK-${booking.id.slice(0, 8).toUpperCase()}`;

        return (
          <div
            key={booking.id}
            className="bg-white rounded-2xl border border-pista-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                    isConfirmed
                      ? 'bg-pista-100 text-pista-800 border border-pista-200'
                      : 'bg-blush-100 text-blush-800 border border-blush-200'
                  }`}
                >
                  {booking.status}
                </span>
                <span className="text-xs font-mono text-pista-700 bg-pista-50 px-2 py-0.5 rounded">
                  {booking.eventCode}
                </span>
                <span className="text-xs font-mono text-blush-700">{reference}</span>
              </div>

              <h3 className="text-lg font-bold text-pista-950">{booking.eventName}</h3>

              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-pista-800/90">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-blush-400" />
                  {booking.venue}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-pista-500" />
                  {new Date(booking.eventDateTime).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </div>

              <p className="text-xs text-pista-700/80">
                Booked {new Date(booking.bookedAt).toLocaleString()} · {booking.tickets} ticket(s)
              </p>
            </div>

            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3">
              <div className="text-left sm:text-right">
                <span className="text-xs text-pista-700/80 block">Total Paid</span>
                <span className="text-xl font-bold text-pista-950">
                  ${booking.totalPrice.toFixed(2)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {isConfirmed && (
                  <button
                    type="button"
                    onClick={() => setSelectedPass(booking)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-pista-50 text-pista-800 hover:bg-pista-100 border border-pista-200 transition"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>View Ticket</span>
                  </button>
                )}

                {canCancel && (
                  <button
                    type="button"
                    onClick={() => onCancelBooking(booking.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-blush-50 text-blush-700 hover:bg-blush-100 border border-blush-200 transition"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Cancel Booking</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {selectedPass && (
        <TicketPassModal
          booking={selectedPass}
          userName={userName}
          onClose={() => setSelectedPass(null)}
        />
      )}
    </div>
  );
}
