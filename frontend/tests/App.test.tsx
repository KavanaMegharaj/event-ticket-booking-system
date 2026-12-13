import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';

const futureDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
const pastDate = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('EventHub SPA', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('allows user registration and switches to the events dashboard', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/api/auth/register')) {
        return mockJsonResponse(
          {
            token: 'jwt-user-token',
            user: {
              id: 'u1',
              name: 'Alice',
              email: 'alice@example.com',
              role: 'user',
              createdAt: new Date().toISOString(),
            },
          },
          201
        );
      }
      if (url.includes('/api/events')) {
        return mockJsonResponse({
          events: [
            {
              id: 'e1',
              eventCode: 'CONC-1',
              name: 'Jazz Under Stars',
              venue: 'Botanical Park',
              category: 'concert',
              dateTime: futureDate,
              ticketPrice: 40,
              seatsAvailable: 25,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        });
      }
      return mockJsonResponse({ error: 'Not found' }, 404);
    });

    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole('button', { name: /create account|register/i }));
    await user.type(screen.getByLabelText(/full name/i), 'Alice');
    await user.type(screen.getByLabelText(/email/i), 'alice@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Password123!');
    await user.click(screen.getByRole('button', { name: /sign up|register/i }));

    expect(await screen.findByText('Jazz Under Stars')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/auth/register'),
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('disables Book button for sold-out or past events and allows booking available events', async () => {
    localStorage.setItem('eventhub_token', 'jwt-user-token');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({ id: 'u1', name: 'Alice', email: 'alice@example.com', role: 'user' })
    );

    const events = [
      {
        id: 'e1',
        eventCode: 'AVAIL-1',
        name: 'Tech Summit',
        venue: 'Expo Hall',
        category: 'conference',
        dateTime: futureDate,
        ticketPrice: 50,
        seatsAvailable: 10,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'e2',
        eventCode: 'SOLD-1',
        name: 'Sold Out Concert',
        venue: 'Arena',
        category: 'concert',
        dateTime: futureDate,
        ticketPrice: 75,
        seatsAvailable: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        id: 'e3',
        eventCode: 'PAST-1',
        name: 'Expired Show',
        venue: 'Old Theatre',
        category: 'theatre',
        dateTime: pastDate,
        ticketPrice: 30,
        seatsAvailable: 12,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.endsWith('/api/events')) {
        return mockJsonResponse({ events });
      }
      if (url.endsWith('/api/events/e1/book')) {
        return mockJsonResponse(
          {
            booking: {
              id: 'b1',
              userId: 'u1',
              eventId: 'e1',
              tickets: 2,
              totalPrice: 100,
              bookedAt: new Date().toISOString(),
              status: 'confirmed',
            },
            event: { ...events[0], seatsAvailable: 8 },
          },
          201
        );
      }
      return mockJsonResponse({ error: 'Not found' }, 404);
    });

    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText('Tech Summit')).toBeInTheDocument();

    const bookButtons = screen.getAllByRole('button', { name: /^(book|sold out|event started)$/i });
    expect(bookButtons[0]).toBeEnabled();
    expect(bookButtons[1]).toBeDisabled();
    expect(bookButtons[2]).toBeDisabled();

    await user.click(bookButtons[0]);
    const qtyInput = await screen.findByLabelText(/number of tickets/i);
    await user.clear(qtyInput);
    await user.type(qtyInput, '2');
    await user.click(screen.getByRole('button', { name: /confirm booking/i }));

    await waitFor(() => {
      expect(screen.getByText(/8 seats left/i)).toBeInTheDocument();
    });
  });

  it('supports searching events, viewing My Bookings, and cancelling a booking', async () => {
    localStorage.setItem('eventhub_token', 'jwt-user-token');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({ id: 'u1', name: 'Alice', email: 'alice@example.com', role: 'user' })
    );

    const bookings = [
      {
        id: 'b1',
        userId: 'u1',
        eventId: 'e1',
        tickets: 2,
        totalPrice: 100,
        bookedAt: new Date().toISOString(),
        status: 'confirmed',
        eventCode: 'AVAIL-1',
        eventName: 'Tech Summit',
        venue: 'Expo Hall',
        category: 'conference',
        eventDateTime: futureDate,
        ticketPrice: 50,
      },
    ];

    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/events/search')) {
        return mockJsonResponse({ events: [] });
      }
      if (url.endsWith('/api/events')) {
        return mockJsonResponse({ events: [] });
      }
      if (url.endsWith('/api/bookings/me')) {
        return mockJsonResponse({ bookings });
      }
      if (url.endsWith('/api/bookings/b1/cancel')) {
        return mockJsonResponse({
          booking: { ...bookings[0], status: 'cancelled' },
          event: { id: 'e1', seatsAvailable: 12 },
        });
      }
      return mockJsonResponse({ error: 'Not found' }, 404);
    });

    const user = userEvent.setup();
    render(<App />);

    const searchInput = await screen.findByPlaceholderText(/search by event name/i);
    await user.type(searchInput, 'Summit');
    await user.click(screen.getByRole('button', { name: /search/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        expect.stringContaining('/api/events/search?'),
        expect.anything()
      );
    });

    await user.click(screen.getByRole('button', { name: /my bookings/i }));
    expect(await screen.findByText('Tech Summit')).toBeInTheDocument();

    const cancelBtn = screen.getByRole('button', { name: /cancel booking/i });
    await user.click(cancelBtn);

    await waitFor(() => {
      expect(screen.getByText(/^cancelled$/i)).toBeInTheDocument();
    });
  });

  it('shows Admin Management controls only for admin users', async () => {
    localStorage.setItem('eventhub_token', 'jwt-admin-token');
    localStorage.setItem(
      'eventhub_user',
      JSON.stringify({ id: 'a1', name: 'Admin', email: 'admin@eventhub.com', role: 'admin' })
    );

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/api/events')) {
        return mockJsonResponse({
          events: [
            {
              id: 'e1',
              eventCode: 'ADM-1',
              name: 'Admin Gala',
              venue: 'Grand Hall',
              category: 'theatre',
              dateTime: futureDate,
              ticketPrice: 90,
              seatsAvailable: 40,
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            },
          ],
        });
      }
      return mockJsonResponse({ bookings: [] });
    });

    render(<App />);

    expect(await screen.findByText('Admin Gala')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /\+ add event/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /add seats/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
  });
});
