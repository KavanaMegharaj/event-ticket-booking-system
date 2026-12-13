import { Calendar, LogOut, Shield, Ticket } from 'lucide-react';
import type { User } from '../types';

export type ActivePage = 'events' | 'bookings';

interface NavbarProps {
  user: User;
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onLogout: () => void;
}

export function Navbar({ user, activePage, onNavigate, onLogout }: NavbarProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-pista-900 text-white border-b border-pista-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2.5 font-bold text-lg tracking-tight">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-pista-500 to-blush-400 flex items-center justify-center shadow-sm">
              <Ticket className="w-4 h-4 text-white" />
            </div>
            <span>EventHub</span>
          </div>

          <nav className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                activePage === 'events'
                  ? 'bg-pista-500 text-white shadow-sm'
                  : 'text-pista-100 hover:text-white hover:bg-pista-800'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Upcoming Events</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('bookings')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium transition ${
                activePage === 'bookings'
                  ? 'bg-blush-500 text-white shadow-sm'
                  : 'text-pista-100 hover:text-white hover:bg-pista-800'
              }`}
            >
              <Ticket className="w-4 h-4" />
              <span>My Bookings</span>
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-sm">
            <span className="text-pista-100 font-medium">{user.name}</span>
            {user.role === 'admin' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blush-200/20 text-blush-200 border border-blush-300/30">
                <Shield className="w-3 h-3" />
                Admin
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium text-pista-100 hover:text-white hover:bg-pista-800 border border-pista-700 transition"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
