import { Calendar, MapPin, Pencil, PlusCircle, Trash2, Users } from 'lucide-react';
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
  concert: 'bg-purple-100 text-purple-800 border-purple-200',
  conference: 'bg-sky-100 text-sky-800 border-sky-200',
  sports: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  theatre: 'bg-amber-100 text-amber-800 border-amber-200',
  other: 'bg-slate-100 text-slate-800 border-slate-200',
};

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
    <article className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between overflow-hidden">
      <div className="p-5 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border ${categoryBadge}`}
          >
            {event.category}
          </span>
          <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
            {event.eventCode}
          </span>
        </div>

        <div>
          <h3 className="text-lg font-bold text-slate-900 leading-snug">{event.name}</h3>
        </div>

        <div className="space-y-1.5 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{event.venue}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400 shrink-0" />
            <span
              className={
                isSoldOut
                  ? 'text-rose-600 font-semibold'
                  : event.seatsAvailable <= 10
                    ? 'text-amber-600 font-semibold'
                    : 'text-slate-700 font-medium'
              }
            >
              {isSoldOut ? '0 seats left' : `${event.seatsAvailable} seats left`}
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 bg-slate-50 border-t border-slate-100 space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-xs text-slate-500 block">Ticket Price</span>
            <span className="text-xl font-bold text-slate-900">
              ${event.ticketPrice.toFixed(2)}
            </span>
          </div>

          <button
            type="button"
            disabled={isBookDisabled}
            onClick={() => onBook(event)}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:text-slate-600 disabled:cursor-not-allowed transition shadow-sm"
          >
            {buttonLabel}
          </button>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2 pt-2 border-t border-slate-200/80">
            <button
              type="button"
              onClick={() => onAddSeats(event)}
              className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 transition"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Add Seats</span>
            </button>
            <button
              type="button"
              onClick={() => onEdit(event)}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white text-slate-700 hover:bg-slate-100 border border-slate-300 transition"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(event)}
              className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200 transition"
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
