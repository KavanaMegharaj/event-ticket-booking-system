import type { SearchFilters, SortOption } from '../types';

export const EMPTY_FILTERS: SearchFilters = {
  name: '',
  venue: '',
  category: '',
  startDate: '',
  endDate: '',
  minPrice: '',
  maxPrice: '',
  sortBy: 'date',
};

const VALID_SORTS = new Set<SortOption>(['date', 'price_asc', 'price_desc', 'seats_desc']);

/** Reads the event filters from the URL query string, dropping anything empty or malformed. */
export function parseSearch(searchString: string): SearchFilters {
  const params = new URLSearchParams(searchString);

  const text = (key: string): string => {
    const value = params.get(key);
    return value && value.trim() ? value.trim() : '';
  };

  const amount = (key: string): string => {
    const raw = params.get(key);
    if (!raw || raw.trim() === '') return '';
    const value = Number(raw);
    return Number.isFinite(value) && value >= 0 ? String(value) : '';
  };

  const rawSort = text('sortBy') as SortOption;
  const sortBy: SortOption = VALID_SORTS.has(rawSort) ? rawSort : 'date';

  return {
    name: text('name'),
    venue: text('venue'),
    category: text('category'),
    startDate: text('startDate') || text('dateFrom'),
    endDate: text('endDate') || text('dateTo'),
    minPrice: amount('minPrice'),
    maxPrice: amount('maxPrice'),
    sortBy,
  };
}

export function hasActiveFilters(filters: SearchFilters): boolean {
  return Boolean(
    filters.name.trim() ||
      filters.venue.trim() ||
      filters.category.trim() ||
      filters.startDate ||
      filters.endDate ||
      filters.minPrice !== '' ||
      filters.maxPrice !== '' ||
      filters.sortBy !== 'date'
  );
}

export function syncFiltersToUrl(filters: SearchFilters): void {
  const params = new URLSearchParams();
  if (filters.name.trim()) params.set('name', filters.name.trim());
  if (filters.venue.trim()) params.set('venue', filters.venue.trim());
  if (filters.category.trim()) params.set('category', filters.category.trim());
  if (filters.startDate) params.set('startDate', filters.startDate);
  if (filters.endDate) params.set('endDate', filters.endDate);
  if (filters.minPrice !== '') params.set('minPrice', filters.minPrice);
  if (filters.maxPrice !== '') params.set('maxPrice', filters.maxPrice);
  if (filters.sortBy !== 'date') params.set('sortBy', filters.sortBy);

  const query = params.toString();
  const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
  window.history.replaceState(null, '', nextUrl);
}
