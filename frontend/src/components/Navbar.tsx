import { LogOut, Shield, Ticket } from 'lucide-react';
import type { User } from '../types';

export type ActivePage = 'events' | 'bookings';

interface NavbarProps {
  user: User;
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onLogout: () => void;
}

export function Navbar({ user, activePage, onNavigate, onLogout }: NavbarProps) {
  const firstName = user.name.trim().split(/\s+/)[0] || user.name;

  return (
    <header className="no-print sticky top-0 z-30 bg-white/85 backdrop-blur-md border-b border-pista-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-pista-200 to-blush-200 flex items-center justify-center shadow-sm border border-white">
            <Ticket className="w-4 h-4 text-pista-900" />
          </div>
          <span className="font-serif font-bold text-lg sm:text-xl text-pista-950 tracking-tight">
            Event Ticket Booking
          </span>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden md:flex items-center gap-2 text-sm text-pista-800">
            <span>Hi, {firstName}</span>
            {user.role === 'admin' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blush-100 text-blush-800 border border-blush-200">
                <Shield className="w-3 h-3" />
                Admin
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium text-pista-900 bg-white hover:bg-blush-50 border border-pista-200 transition shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log out</span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="flex items-center bg-pista-50/90 border border-pista-200/80 rounded-full p-1"
          >
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition ${
                activePage === 'events'
                  ? 'bg-white text-pista-950 shadow-sm'
                  : 'text-pista-700 hover:text-pista-950'
              }`}
            >
              Events
            </button>
            <button
              type="button"
              onClick={() => onNavigate('bookings')}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition ${
                activePage === 'bookings'
                  ? 'bg-white text-pista-950 shadow-sm'
                  : 'text-pista-700 hover:text-pista-950'
              }`}
            >
              My Bookings
            </button>
          </nav>
        </div>
      </div>
    </header>
  );
}
