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
      initialFilters.venue ||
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
      className="bg-white rounded-3xl border border-pista-200/80 p-4 sm:p-5 shadow-soft space-y-4"
    >
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-pista-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            placeholder="Search by event name"
            className="w-full pl-11 pr-4 py-2.5 border border-pista-200 rounded-full text-sm text-pista-950 placeholder:text-pista-600/60 focus:outline-none focus:ring-2 focus:ring-pista-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAdvanced((prev) => !prev)}
            title="Price and Date Filters"
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 border rounded-full text-sm font-medium transition ${
              showAdvanced
                ? 'bg-blush-50 border-blush-300 text-blush-800'
                : 'border-pista-200 bg-white text-pista-900 hover:bg-pista-50'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Filters</span>
          </button>

          <button
            type="submit"
            className="bg-pista-700 hover:bg-pista-800 text-white font-semibold px-6 py-2.5 rounded-full text-sm transition shadow-sm whitespace-nowrap"
          >
            Search
          </button>
        </div>
      </div>

      {/* Quick Category Chips & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_CATEGORIES.map((cat) => {
            const active = filters.category === cat.value;
            return (
              <button
                key={cat.label}
                type="button"
                onClick={() => handleCategoryChip(cat.value)}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition border ${
                  active
                    ? 'bg-pista-700 text-white border-pista-700 shadow-sm'
                    : 'bg-white text-pista-900 border-pista-200 hover:bg-blush-50 hover:border-blush-200'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-pista-200 rounded-full bg-pista-50/50">
            <ArrowUpDown className="w-3.5 h-3.5 text-pista-700" />
            <select
              aria-label="Sort events"
              value={filters.sortBy}
              onChange={(e) => handleSortChange(e.target.value as SortOption)}
              className="text-xs font-medium bg-transparent text-pista-900 focus:outline-none"
            >
              <option value="date">Soonest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="seats_desc">Most Seats Available</option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleReset}
            title="Reset Filters"
            className="p-2 border border-pista-200 rounded-full text-pista-700 hover:bg-blush-50 hover:border-blush-200 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {showAdvanced && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 pt-3 border-t border-pista-100">
          <div className="lg:col-span-2">
            <label className="block text-xs font-medium text-pista-800 mb-1">Venue</label>
            <input
              type="text"
              value={filters.venue}
              onChange={(e) => setFilters({ ...filters, venue: e.target.value })}
              placeholder="Venue..."
              className="w-full px-3 py-1.5 border border-pista-200 rounded-xl text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-pista-800 mb-1">Category</label>
            <select
              aria-label="Category"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
              className="w-full px-3 py-1.5 border border-pista-200 rounded-xl text-sm bg-white"
            >
              <option value="">All Categories</option>
              <option value="concert">Concert</option>
              <option value="conference">Conference</option>
              <option value="sports">Sports</option>
              <option value="theatre">Theatre</option>
              <option value="other">Other</option>
            </select>
          </div>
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
          <div className="sm:col-span-2 lg:col-span-2">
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
