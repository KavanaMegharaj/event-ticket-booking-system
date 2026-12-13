import { useEffect, useState, type FormEvent } from 'react';
import { ArrowUpDown, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import type { SearchFilters, SortOption } from '../types';
import { EMPTY_FILTERS } from '../utils/searchParams';

interface SearchBarProps {
  initialFilters?: SearchFilters;
  onSearch: (filters: SearchFilters) => void;
  onReset: () => void;
}

const QUICK_CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'concert', label: 'Concert' },
  { value: 'conference', label: 'Conference' },
  { value: 'sports', label: 'Sports' },
  { value: 'theatre', label: 'Theatre' },
  { value: 'other', label: 'Other' },
];

export function SearchBar({ initialFilters = EMPTY_FILTERS, onSearch, onReset }: SearchBarProps) {
  const [filters, setFilters] = useState<SearchFilters>(initialFilters);
  const [showAdvanced, setShowAdvanced] = useState(
    Boolean(
      initialFilters.minPrice ||
        initialFilters.maxPrice ||
        initialFilters.startDate ||
        initialFilters.endDate
    )
  );

  useEffect(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearch(filters);
  };

  const handleReset = () => {
    setFilters(EMPTY_FILTERS);
    onReset();
  };

  const handleCategoryChip = (categoryValue: string) => {
    const next = { ...filters, category: categoryValue };
    setFilters(next);
    onSearch(next);
  };

  const handleSortChange = (sortBy: SortOption) => {
    const next = { ...filters, sortBy };
    setFilters(next);
    onSearch(next);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white/95 backdrop-blur rounded-2xl border border-pista-200 p-4 sm:p-5 shadow-sm space-y-4"
    >
      <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-3">
        <div className="md:col-span-3 lg:col-span-4 relative">
          <Search className="w-4 h-4 text-pista-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            placeholder="Search by event name..."
            className="w-full pl-9 pr-3 py-2 border border-pista-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pista-500"
          />
        </div>

        <div className="md:col-span-3 lg:col-span-3">
          <input
            type="text"
            value={filters.venue}
            onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
            placeholder="Venue..."
            className="w-full px-3 py-2 border border-pista-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-pista-500"
          />
        </div>

        <div className="md:col-span-3 lg:col-span-2">
          <select
            aria-label="Category"
            value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            className="w-full px-3 py-2 border border-pista-200 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-pista-500"
          >
            <option value="">All Categories</option>
            <option value="concert">Concert</option>
            <option value="conference">Conference</option>
            <option value="sports">Sports</option>
            <option value="theatre">Theatre</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="md:col-span-3 lg:col-span-3 flex gap-2">
          <button
            type="submit"
            className="flex-1 bg-pista-600 hover:bg-pista-700 text-white font-semibold px-3 py-2 rounded-xl text-sm transition whitespace-nowrap shadow-sm"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            title="Price and Date Filters"
            className={`px-2.5 py-2 border rounded-xl transition shrink-0 ${
              showAdvanced
                ? 'bg-blush-50 border-blush-300 text-blush-700'
                : 'border-pista-200 text-pista-700 hover:bg-pista-50'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleReset}
            title="Reset Filters"
            className="px-2.5 py-2 border border-pista-200 rounded-xl text-pista-700 hover:bg-blush-50 hover:border-blush-200 transition shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Category Chips & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {QUICK_CATEGORIES.map((cat) => {
            const active = filters.category === cat.value;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => handleCategoryChip(cat.value)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition border ${
                  active
                    ? 'bg-pista-600 text-white border-pista-600 shadow-sm'
                    : 'bg-blush-50/80 text-pista-800 border-blush-200 hover:bg-blush-100'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <ArrowUpDown className="w-3.5 h-3.5 text-pista-600" />
          <select
            aria-label="Sort events"
            value={filters.sortBy}
            onChange={(e) => handleSortChange(e.target.value as SortOption)}
            className="px-2.5 py-1.5 border border-pista-200 rounded-xl text-xs font-medium bg-pista-50/50 text-pista-900 focus:outline-none focus:ring-2 focus:ring-pista-500"
          >
            <option value="date">Soonest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="seats_desc">Most Seats Available</option>
          </select>
        </div>
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-pista-100">
          <div>
            <label className="block text-xs font-medium text-pista-800 mb-1">Min Price ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={filters.minPrice}
              onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
              placeholder="0"
              className="w-full px-3 py-1.5 border border-pista-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-pista-800 mb-1">Max Price ($)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
              placeholder="500"
              className="w-full px-3 py-1.5 border border-pista-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-pista-800 mb-1">From Date</label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              className="w-full px-3 py-1.5 border border-pista-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-pista-800 mb-1">To Date</label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
              className="w-full px-3 py-1.5 border border-pista-200 rounded-xl text-sm"
            />
          </div>
        </div>
      )}
    </form>
  );
}
