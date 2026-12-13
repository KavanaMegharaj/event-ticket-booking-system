import type {
  BookingItem,
  EventItem,
  EventPayload,
  EventStats,
  SearchFilters,
  SortOption,
  User,
} from '../types';

const API_BASE = import.meta.env.VITE_API_URL || '';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function requestJson<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(response.status, data.error || 'Request failed.');
  }

  return data as T;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export const apiClient = {
  register(payload: {
    name: string;
    email: string;
    password: string;
    adminCode?: string;
  }): Promise<AuthResponse> {
    return requestJson<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  login(payload: { email: string; password: string }): Promise<AuthResponse> {
    return requestJson<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getEvents(
    token: string,
    includePast = false,
    sortBy: SortOption = 'date'
  ): Promise<{ events: EventItem[] }> {
    const params = new URLSearchParams();
    if (includePast) params.set('includePast', 'true');
    if (sortBy && sortBy !== 'date') params.set('sortBy', sortBy);
    const query = params.toString() ? `?${params.toString()}` : '';
    return requestJson<{ events: EventItem[] }>(`/api/events${query}`, {}, token);
  },

  getEventStats(token: string): Promise<{ stats: EventStats }> {
    return requestJson<{ stats: EventStats }>('/api/events/stats', {}, token);
  },

  searchEvents(
    token: string,
    filters: Partial<SearchFilters>,
    includePast = false
  ): Promise<{ events: EventItem[] }> {
    const params = new URLSearchParams();
    if (filters.name?.trim()) params.set('name', filters.name.trim());
    if (filters.venue?.trim()) params.set('venue', filters.venue.trim());
    if (filters.category?.trim()) params.set('category', filters.category.trim());
    if (filters.startDate) params.set('startDate', new Date(filters.startDate).toISOString());
    if (filters.endDate) params.set('endDate', new Date(filters.endDate).toISOString());
    if (filters.minPrice !== undefined && filters.minPrice !== '') {
      params.set('minPrice', filters.minPrice);
    }
    if (filters.maxPrice !== undefined && filters.maxPrice !== '') {
      params.set('maxPrice', filters.maxPrice);
    }
    if (filters.sortBy && filters.sortBy !== 'date') {
      params.set('sortBy', filters.sortBy);
    }
    if (includePast) params.set('includePast', 'true');

    return requestJson<{ events: EventItem[] }>(
      `/api/events/search?${params.toString()}`,
      {},
      token
    );
  },

  createEvent(token: string, payload: EventPayload): Promise<{ event: EventItem }> {
    return requestJson<{ event: EventItem }>(
      '/api/events',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    );
  },

  updateEvent(
    token: string,
    eventId: string,
    payload: Partial<EventPayload>
  ): Promise<{ event: EventItem }> {
    return requestJson<{ event: EventItem }>(
      `/api/events/${eventId}`,
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    );
  },

  deleteEvent(token: string, eventId: string): Promise<{ message: string }> {
    return requestJson<{ message: string }>(
      `/api/events/${eventId}`,
      { method: 'DELETE' },
      token
    );
  },

  addSeats(token: string, eventId: string, seats: number): Promise<{ event: EventItem }> {
    return requestJson<{ event: EventItem }>(
      `/api/events/${eventId}/add-seats`,
      { method: 'POST', body: JSON.stringify({ seats }) },
      token
    );
  },

  bookTickets(
    token: string,
    eventId: string,
    tickets: number
  ): Promise<{ booking: BookingItem; event: EventItem }> {
    return requestJson<{ booking: BookingItem; event: EventItem }>(
      `/api/events/${eventId}/book`,
      { method: 'POST', body: JSON.stringify({ tickets }) },
      token
    );
  },

  getMyBookings(token: string): Promise<{ bookings: BookingItem[] }> {
    return requestJson<{ bookings: BookingItem[] }>('/api/bookings/me', {}, token);
  },

  cancelBooking(
    token: string,
    bookingId: string
  ): Promise<{ booking: BookingItem; event: EventItem }> {
    return requestJson<{ booking: BookingItem; event: EventItem }>(
      `/api/bookings/${bookingId}/cancel`,
      { method: 'POST' },
      token
    );
  },
};
