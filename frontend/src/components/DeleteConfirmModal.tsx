import { AlertTriangle, X } from 'lucide-react';
import type { EventItem } from '../types';

interface DeleteConfirmModalProps {
  event: EventItem;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}

export function DeleteConfirmModal({ event, onClose, onConfirm }: DeleteConfirmModalProps) {
  return (
    <div className="fixed inset-0 z-50 bg-pista-950/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-blush-200 w-full max-w-sm overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-blush-100 bg-blush-50/70">
          <div className="flex items-center gap-2 font-bold text-blush-800">
            <AlertTriangle className="w-5 h-5 text-blush-600" />
            <h3>Delete Event</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close delete confirmation"
            className="p-1 text-pista-600 hover:text-pista-900 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-pista-900">
            Are you sure you want to delete <strong>{event.name}</strong> ({event.eventCode})?
            This action will also remove any associated bookings.
          </p>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-xl border border-pista-200 text-sm font-semibold text-pista-800 hover:bg-pista-50"
            >
              Keep Event
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 py-2 rounded-xl bg-blush-600 hover:bg-blush-700 text-white text-sm font-semibold shadow-sm"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
