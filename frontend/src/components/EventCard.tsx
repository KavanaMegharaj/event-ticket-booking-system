import { Calendar, Flame, MapPin, Pencil, PlusCircle, Ticket, Trash2 } from 'lucide-react';
import type { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onBook: (event: EventItem) => void;
  onEdit: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
  onAddSeats: (event: EventItem) => void;
}

export function EventCard({
  event,
  isAdmin,
  onBook,
  onEdit,
  onDelete,
  onAddSeats,
}: EventCardProps) {
  const date = new Date(event.dateTime);
  const isPast = date.getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isAlmostFull = !isPast && !isSoldOut && event.seatsAvailable <= 10;
  const isBookDisabled = isPast || isSoldOut;

  const monthLabel = date.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const dayNumber = date.getDate();
  const weekdayLabel = date.toLocaleString('en-US', { weekday: 'short' });
  const timeLabel = date.toLocaleString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  const yearLabel = date.getFullYear();

  let buttonLabel = 'Book';
  if (isPast) buttonLabel = 'Event Started';
  else if (isSoldOut) buttonLabel = 'Sold out';

  return (
    <article className="relative flex rounded-3xl border border-pista-200/80 bg-white shadow-soft hover:shadow-md hover:border-blush-200 transition overflow-hidden">
      {/* Left Date Stub */}
      <div className="relative w-24 sm:w-28 shrink-0 bg-stub-blend flex flex-col items-center justify-center px-3 py-6 border-r border-dashed border-pista-300/70">
        <span className="text-[11px] font-semibold tracking-[0.16em] text-pista-800 uppercase">
          {monthLabel}
        </span>
        <span className="font-serif text-3xl sm:text-4xl font-bold text-pista-950 leading-none my-1">
          {dayNumber}
        </span>
        <span className="text-xs font-medium text-pista-700">{weekdayLabel}</span>

        {/* Top & Bottom Semicircular Ticket Cutout Notches */}
        <span
          aria-hidden="true"
          className="absolute -top-2.5 -right-2.5 w-5 h-5 rounded-full bg-[#F7FAF6] border border-pista-200/80"
        />
        <span
          aria-hidden="true"
          className="absolute -bottom-2.5 -right-2.5 w-5 h-5 rounded-full bg-[#FBF6F8] border border-pista-200/80"
        />
      </div>

      {/* Right Ticket Body */}
      <div className="flex-1 p-5 sm:p-6 flex flex-col justify-between gap-4 min-w-0">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="inline-flex items-center px-3 py-0.5 rounded-full text-xs font-medium capitalize bg-blush-100 text-blush-800">
                {event.category}
              </span>
              {isAlmostFull && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blush-50 text-blush-700 border border-blush-200">
                  <Flame className="w-3 h-3" />
                  Almost Full
                </span>
              )}
            </div>
            <span className="text-xs font-mono text-pista-600/80 shrink-0">
              {event.eventCode}
            </span>
          </div>

          <h3 className="font-serif text-xl font-bold text-pista-950 leading-snug truncate">
            {event.name}
          </h3>

          <div className="space-y-1.5 text-sm text-pista-800/85">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-blush-400 shrink-0" />
              <span className="truncate">{event.venue}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-pista-500 shrink-0" />
              <span>
                {timeLabel.toLowerCase()} · {yearLabel}
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <div className="flex items-end justify-between gap-3">
            <div>
              <span className="font-serif text-xl sm:text-2xl font-bold text-pista-950 block leading-tight">
                ${event.ticketPrice.toFixed(2)}
              </span>
              <span
                className={`text-xs font-medium ${
                  isSoldOut
                    ? 'text-blush-600'
                    : isAlmostFull
                      ? 'text-blush-600'
                      : 'text-pista-700/80'
                }`}
              >
                {isSoldOut ? 'No seats left' : `${event.seatsAvailable} seats left`}
              </span>
            </div>

            <button
              type="button"
              disabled={isBookDisabled}
              onClick={() => onBook(event)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-pista-700 hover:bg-pista-800 disabled:bg-pista-200 disabled:text-pista-700 disabled:cursor-not-allowed transition shadow-sm shrink-0"
            >
              <Ticket className="w-4 h-4" />
              <span>{buttonLabel}</span>
            </button>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2 pt-2.5 border-t border-pista-100">
              <button
                type="button"
                onClick={() => onAddSeats(event)}
                className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold bg-pista-50 text-pista-800 hover:bg-pista-100 border border-pista-200 transition"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Add Seats</span>
              </button>
              <button
                type="button"
                onClick={() => onEdit(event)}
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-white text-pista-800 hover:bg-pista-50 border border-pista-200 transition"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(event)}
                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-blush-50 text-blush-700 hover:bg-blush-100 border border-blush-200 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
