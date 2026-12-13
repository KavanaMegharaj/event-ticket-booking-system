import { useCallback, useEffect, useState } from 'react';
import { Calendar, Plus } from 'lucide-react';
import { apiClient, ApiError } from './api/client';
import { AddSeatsModal } from './components/AddSeatsModal';
import { AdminStatsStrip } from './components/AdminStatsStrip';
import { AuthView } from './components/AuthView';
import { BookModal } from './components/BookModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { EventCard } from './components/EventCard';
import { EventFormModal } from './components/EventFormModal';
import { MyBookingsView } from './components/MyBookingsView';
import { Navbar, type ActivePage } from './components/Navbar';
import { SearchBar } from './components/SearchBar';
import type {
  BookingItem,
  EventItem,
  EventPayload,
  EventStats,
  SearchFilters,
  User,
} from './types';

const TOKEN_KEY = 'eventhub_token';
const USER_KEY = 'eventhub_user';

export default function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  });

  const [activePage, setActivePage] = useState<ActivePage>('events');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [stats, setStats] = useState<EventStats | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [bookingEvent, setBookingEvent] = useState<EventItem | null>(null);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [deletingEvent, setDeletingEvent] = useState<EventItem | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [addSeatsEvent, setAddSeatsEvent] = useState<EventItem | null>(null);

  const isAdmin = user?.role === 'admin';

  const handleLogout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
    setEvents([]);
    setStats(null);
    setBookings([]);
    setActivePage('events');
  }, []);

  const handleError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof ApiError && err.status === 401) {
        handleLogout();
        return;
      }
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : fallback,
      });
    },
    [handleLogout]
  );

  const loadStats = useCallback(async () => {
    if (!token || !isAdmin) return;
    try {
      const data = await apiClient.getEventStats(token);
      setStats(data.stats);
    } catch {
      // Keep stats optional if endpoint is unavailable
    }
  }, [token, isAdmin]);

  const loadEvents = useCallback(async () => {
    if (!token) return;
    setLoadingEvents(true);
    try {
      const data = await apiClient.getEvents(token, isAdmin);
      setEvents(data.events);
    } catch (err) {
      handleError(err, 'Unable to load events.');
    } finally {
      setLoadingEvents(false);
    }
  }, [token, isAdmin, handleError]);

  const loadBookings = useCallback(async () => {
    if (!token) return;
    setLoadingBookings(true);
    try {
      const data = await apiClient.getMyBookings(token);
      setBookings(data.bookings);
    } catch (err) {
      handleError(err, 'Unable to load your bookings.');
    } finally {
      setLoadingBookings(false);
    }
  }, [token, handleError]);

  useEffect(() => {
    if (token) {
      void loadEvents();
      void loadStats();
    }
  }, [token, loadEvents, loadStats]);

  useEffect(() => {
    if (token && activePage === 'bookings') {
      void loadBookings();
    }
  }, [token, activePage, loadBookings]);

  const handleAuthenticated = (newToken: string, newUser: User) => {
    localStorage.setItem(TOKEN_KEY, newToken);
    localStorage.setItem(USER_KEY, JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setBanner(null);
  };

  const handleSearch = async (filters: SearchFilters) => {
    if (!token) return;
    setLoadingEvents(true);
    setBanner(null);
    try {
      const data = await apiClient.searchEvents(token, filters, isAdmin);
      setEvents(data.events);
    } catch (err) {
      handleError(err, 'Search failed.');
    } finally {
      setLoadingEvents(false);
    }
  };

  const handleBookConfirm = async (eventId: string, tickets: number) => {
    if (!token) return;
    const result = await apiClient.bookTickets(token, eventId, tickets);
    setEvents((prev) => prev.map((ev) => (ev.id === eventId ? result.event : ev)));
    void loadStats();
    setBanner({
      type: 'success',
      text: `Booked ${tickets} ticket(s) for "${result.event.name}"! Total: $${result.booking.totalPrice.toFixed(2)}.`,
    });
  };

  const handleSaveEvent = async (payload: EventPayload, eventId?: string) => {
    if (!token) return;
    if (eventId) {
      const res = await apiClient.updateEvent(token, eventId, payload);
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? res.event : ev)));
      setBanner({ type: 'success', text: `Updated "${res.event.name}".` });
    } else {
      const res = await apiClient.createEvent(token, payload);
      setEvents((prev) => [...prev, res.event]);
      setBanner({ type: 'success', text: `Created event "${res.event.name}".` });
    }
    void loadStats();
  };

  const handleDeleteConfirm = async () => {
    if (!token || !deletingEvent) return;
    try {
      await apiClient.deleteEvent(token, deletingEvent.id);
      setEvents((prev) => prev.filter((ev) => ev.id !== deletingEvent.id));
      setBanner({ type: 'success', text: `Deleted event "${deletingEvent.name}".` });
      setDeletingEvent(null);
      void loadStats();
    } catch (err) {
      handleError(err, 'Unable to delete event.');
    }
  };

  const handleAddSeatsConfirm = async (eventId: string, seats: number) => {
    if (!token) return;
    const res = await apiClient.addSeats(token, eventId, seats);
    setEvents((prev) => prev.map((ev) => (ev.id === eventId ? res.event : ev)));
    void loadStats();
    setBanner({
      type: 'success',
      text: `Added ${seats} seats to "${res.event.name}".`,
    });
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!token) return;
    try {
      const res = await apiClient.cancelBooking(token, bookingId);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: res.booking.status } : b))
      );
      setEvents((prev) => prev.map((ev) => (ev.id === res.event.id ? res.event : ev)));
      void loadStats();
      setBanner({
        type: 'success',
        text: 'Booking cancelled and tickets returned to available seats.',
      });
    } catch (err) {
      handleError(err, 'Unable to cancel booking.');
    }
  };

  if (!token || !user) {
    return <AuthView onAuthenticated={handleAuthenticated} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blush-50 via-white to-pista-50 flex flex-col">
      <Navbar
        user={user}
        activePage={activePage}
        onNavigate={(page) => {
          setActivePage(page);
          setBanner(null);
        }}
        onLogout={handleLogout}
      />

      <main className="no-print flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {banner && (
          <div
            role="status"
            className={`rounded-xl px-4 py-3 text-sm font-medium border flex items-center justify-between ${
              banner.type === 'success'
                ? 'bg-pista-50 border-pista-300 text-pista-900'
                : 'bg-blush-50 border-blush-300 text-blush-800'
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-xs underline ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        {activePage === 'events' ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-pista-950 tracking-tight">
                  {isAdmin ? 'Manage & Browse Events' : 'Upcoming Events'}
                </h1>
                <p className="text-sm text-pista-700/80 mt-0.5">
                  Find live concerts, conferences, sports, and theatre shows near you.
                </p>
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowCreateModal(true)}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-pista-600 to-pista-500 hover:from-pista-700 hover:to-pista-600 text-white font-semibold px-4 py-2.5 rounded-xl text-sm shadow-sm transition self-start sm:self-auto"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Event</span>
                </button>
              )}
            </div>

            {isAdmin && stats && <AdminStatsStrip stats={stats} />}

            <SearchBar onSearch={handleSearch} onReset={loadEvents} />

            {loadingEvents ? (
              <div className="bg-white rounded-2xl border border-pista-200 p-12 text-center text-pista-700">
                Loading events...
              </div>
            ) : events.length === 0 ? (
              <div className="bg-white rounded-2xl border border-pista-200 p-12 text-center space-y-2">
                <Calendar className="w-10 h-10 text-blush-300 mx-auto" />
                <h3 className="text-lg font-semibold text-pista-950">No events found</h3>
                <p className="text-sm text-pista-700/80">
                  Try adjusting your search filters or check back later for new announcements.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    isAdmin={isAdmin}
                    onBook={setBookingEvent}
                    onEdit={setEditingEvent}
                    onDelete={setDeletingEvent}
                    onAddSeats={setAddSeatsEvent}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <>
            <div>
              <h1 className="text-2xl font-bold text-pista-950 tracking-tight">My Bookings</h1>
              <p className="text-sm text-pista-700/80 mt-0.5">
                View your digital passes or cancel eligible reservations before event start.
              </p>
            </div>
            <MyBookingsView
              bookings={bookings}
              loading={loadingBookings}
              userName={user.name}
              onCancelBooking={handleCancelBooking}
            />
          </>
        )}
      </main>

      {bookingEvent && (
        <BookModal
          event={bookingEvent}
          onClose={() => setBookingEvent(null)}
          onConfirm={handleBookConfirm}
        />
      )}

      {(showCreateModal || editingEvent) && (
        <EventFormModal
          initialEvent={editingEvent}
          onClose={() => {
            setShowCreateModal(false);
            setEditingEvent(null);
          }}
          onSave={handleSaveEvent}
        />
      )}

      {addSeatsEvent && (
        <AddSeatsModal
          event={addSeatsEvent}
          onClose={() => setAddSeatsEvent(null)}
          onConfirm={handleAddSeatsConfirm}
        />
      )}

      {deletingEvent && (
        <DeleteConfirmModal
          event={deletingEvent}
          onClose={() => setDeletingEvent(null)}
          onConfirm={handleDeleteConfirm}
        />
      )}
    </div>
  );
}
