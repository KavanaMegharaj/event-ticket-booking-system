import { Calendar, Flame, MapPin, Pencil, PlusCircle, Trash2, Users } from 'lucide-react';
import type { EventItem } from '../types';

interface EventCardProps {
  event: EventItem;
  isAdmin: boolean;
  onBook: (event: EventItem) => void;
  onEdit: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
  onAddSeats: (event: EventItem) => void;
}

const CATEGORY_STYLES: Record<string, string> = {
  concert: 'bg-blush-100 text-blush-800 border-blush-200',
  conference: 'bg-pista-100 text-pista-800 border-pista-200',
  sports: 'bg-pista-200/70 text-pista-900 border-pista-300',
  theatre: 'bg-blush-50 text-blush-700 border-blush-200',
  other: 'bg-pista-50 text-pista-800 border-pista-200',
};

function getDaysBadge(dateIso: string): string {
  const diffMs = new Date(dateIso).getTime() - Date.now();
  if (diffMs <= 0) return 'Past';
  const days = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 1) return 'Tomorrow';
  return `In ${days}d`;
}

export function EventCard({
  event,
  isAdmin,
  onBook,
  onEdit,
  onDelete,
  onAddSeats,
}: EventCardProps) {
  const isPast = new Date(event.dateTime).getTime() <= Date.now();
  const isSoldOut = event.seatsAvailable <= 0;
  const isAlmostFull = !isPast && !isSoldOut && event.seatsAvailable <= 10;
  const isBookDisabled = isPast || isSoldOut;

  const categoryBadge = CATEGORY_STYLES[event.category.toLowerCase()] || CATEGORY_STYLES.other;
  const formattedDate = new Date(event.dateTime).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  let buttonLabel = 'Book';
  if (isPast) buttonLabel = 'Event Started';
  else if (isSoldOut) buttonLabel = 'Sold Out';

  return (
    <article className="bg-white rounded-2xl border border-pista-200/90 shadow-sm hover:shadow-md hover:border-blush-300 transition flex flex-col justify-between overflow-hidden">
      <div className="h-1.5 bg-gradient-to-r from-pista-400 via-pista-300 to-blush-300" />
      <div className="p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${categoryBadge}`}
            >
              {event.category}
            </span>
            {isAlmostFull && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-blush-100 text-blush-700 border border-blush-200">
                <Flame className="w-3 h-3" />
                Almost Full
              </span>
            )}
          </div>
          <span className="text-xs font-mono text-pista-800 bg-pista-50 border border-pista-200 px-2 py-0.5 rounded-md">
            {event.eventCode}
          </span>
        </div>

        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-bold text-pista-950 leading-snug">{event.name}</h3>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blush-50 text-blush-700 border border-blush-200 shrink-0">
            {getDaysBadge(event.dateTime)}
          </span>
        </div>

        <div className="space-y-1.5 text-sm text-pista-800/90">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blush-400 shrink-0" />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-pista-500 shrink-0" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-pista-500 shrink-0" />
            <span
              className={
                isSoldOut
                  ? 'text-blush-700 font-semibold'
                  : isAlmostFull
                    ? 'text-blush-600 font-semibold'
                    : 'text-pista-800 font-medium'
              }
            >
              {isSoldOut ? '0 seats left' : `${event.seatsAvailable} seats left`}
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 bg-gradient-to-r from-pista-50/80 to-blush-50/70 border-t border-pista-100 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-xs text-pista-700/80 block">Ticket Price</span>
            <span className="text-xl font-bold text-pista-950">
              ${event.ticketPrice.toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            disabled={isBookDisabled}
            onClick={() => onBook(event)}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-pista-600 hover:bg-pista-700 disabled:bg-blush-100 disabled:text-blush-700 disabled:border disabled:border-blush-200 disabled:cursor-not-allowed transition shadow-sm"
          >
            {buttonLabel}
          </button>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2 pt-2 border-t border-pista-200/70">
            <button
              type="button"
              onClick={() => onAddSeats(event)}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-pista-100 text-pista-800 hover:bg-pista-200 border border-pista-300 transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Seats</span>
            </button>
            <button
              type="button"
              onClick={() => onEdit(event)}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-pista-800 hover:bg-pista-50 border border-pista-200 transition"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(event)}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-blush-50 text-blush-700 hover:bg-blush-100 border border-blush-200 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
