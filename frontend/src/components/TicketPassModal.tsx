import { Calendar, CheckCircle2, MapPin, Printer, QrCode, Ticket, X } from 'lucide-react';
import type { BookingItem } from '../types';

interface TicketPassModalProps {
  booking: BookingItem;
  userName: string;
  onClose: () => void;
}

export function TicketPassModal({ booking, userName, onClose }: TicketPassModalProps) {
  const reference = `#BK-${booking.id.slice(0, 8).toUpperCase()}`;

  return (
    <div className="fixed inset-0 z-50 bg-pista-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-pista-200 w-full max-w-md overflow-hidden">
        <div className="bg-gradient-to-r from-pista-700 to-blush-500 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <Ticket className="w-5 h-5" />
            <h3>E-Ticket Pass</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ticket pass"
            className="no-print p-1 text-white/80 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs uppercase tracking-wider text-pista-600 font-semibold">
                Booking Reference
              </span>
              <p className="font-mono text-base font-bold text-pista-950">{reference}</p>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-pista-100 text-pista-800 border border-pista-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Confirmed
            </span>
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-pista-50 to-blush-50 border border-pista-200 p-4 space-y-2">
            <span className="text-xs font-mono text-blush-700 font-semibold">
              {booking.eventCode} · {booking.category.toUpperCase()}
            </span>
            <h4 className="text-lg font-bold text-pista-950">{booking.eventName}</h4>
            <div className="text-sm text-pista-800 space-y-1 pt-1">
              <p className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blush-500 shrink-0" />
                <span>{booking.venue}</span>
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-pista-600 shrink-0" />
                <span>
                  {new Date(booking.eventDateTime).toLocaleString(undefined, {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </p>
            </div>
          </div>

          <div className="border-t border-dashed border-pista-200 pt-4 flex items-center justify-between gap-4">
            <div className="space-y-1 text-sm">
              <p className="text-pista-700">
                Attendee: <strong className="text-pista-950">{userName}</strong>
              </p>
              <p className="text-pista-700">
                Admit: <strong className="text-pista-950">{booking.tickets} Ticket(s)</strong>
              </p>
              <p className="text-pista-700">
                Total Paid:{' '}
                <strong className="text-blush-700">${booking.totalPrice.toFixed(2)}</strong>
              </p>
            </div>

            <div className="w-20 h-20 rounded-2xl bg-pista-50 border border-pista-200 flex flex-col items-center justify-center text-pista-800 shrink-0">
              <QrCode className="w-11 h-11" />
              <span className="text-[10px] font-mono mt-0.5">{booking.eventCode}</span>
            </div>
          </div>

          <div className="no-print flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => window.print()}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-pista-600 hover:bg-pista-700 text-white text-sm font-semibold shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span>Print Pass</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-pista-200 text-sm font-semibold text-pista-800 hover:bg-blush-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
