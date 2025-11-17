import { useMemo, useState, useEffect, useCallback, useRef, memo } from 'react'
import { useStore } from '../store/useStore'
import { getDataStats } from '../utils/filterData'

/**
 * FilterPanel Component
 * 
 * Provides a comprehensive set of filters for earthquake data:
 * - Magnitude range (min/max)
 * - Depth range (min/max)
 * - Date range (start/end)
 * - Location search (debounced for performance)
 * 
 * Features:
 * - Real-time filtering with debounced search input
 * - Shows min/max stats for magnitude and depth
 * - Clear all filters button
 * - Responsive grid layout
 * 
 * The search input is debounced to avoid excessive re-renders while typing.
 */

/**
 * Custom hook to debounce a value
 * 
 * This delays updating the debounced value until the user stops typing
 * for the specified delay period. This is crucial for performance when
 * filtering large datasets - we don't want to filter on every keystroke.
 * 
 * @param value - The value to debounce
 * @param delay - Delay in milliseconds before updating the debounced value
 * @returns The debounced value
 */
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    // Set a timer to update the debounced value after the delay
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    // Cleanup: clear the timer if value changes before delay expires
    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}

/**
 * FilterPanel - Memoized to prevent unnecessary re-renders
 * Only re-renders when data or filters actually change
 */
const FilterPanel = memo(function FilterPanel() {
  // Get data and filter state from global store
  const data = useStore((s) => s.data)
  const filters = useStore((s) => s.filters)
  const setFilters = useStore((s) => s.setFilters)
  const clearFilters = useStore((s) => s.clearFilters)

  // Local state for search input - separate from filter state for debouncing
  // This allows the input to update immediately while the filter updates after debounce
  const [searchInput, setSearchInput] = useState(() => filters.searchPlace ?? '')
  
  // Track previous filter value to detect external changes (e.g., "Clear All" button)
  const prevSearchPlaceRef = useRef(filters.searchPlace)
  
  // Sync local search input when filters change externally (e.g., "Clear All" button)
  // This ensures the input field reflects the actual filter state
  // Using a callback ref pattern to avoid setState in effect warning
  useEffect(() => {
    // Only update if filter changed externally and differs from current input
    if (prevSearchPlaceRef.current !== filters.searchPlace && filters.searchPlace !== searchInput) {
      // Use setTimeout to defer state update and avoid synchronous setState warning
      const timeoutId = setTimeout(() => {
        setSearchInput(filters.searchPlace ?? '')
        prevSearchPlaceRef.current = filters.searchPlace
      }, 0)
      return () => clearTimeout(timeoutId)
    }
    prevSearchPlaceRef.current = filters.searchPlace
  }, [filters.searchPlace, searchInput])

  // Debounce search input by 300ms to avoid filtering on every keystroke
  // This significantly improves performance when typing in the search field
  const debouncedSearch = useDebounce(searchInput, 300)

  // Update the filter in the global store when debounced search value changes
  // Only triggers after user stops typing for 300ms
  useEffect(() => {
    setFilters({ searchPlace: debouncedSearch || undefined })
  }, [debouncedSearch, setFilters])

  // Calculate min/max stats for magnitude, depth, and dates
  // Memoized to avoid recalculating on every render
  const stats = useMemo(() => getDataStats(data), [data])

  const hasActiveFilters = Object.keys(filters).some((key) => {
    const value = filters[key as keyof typeof filters]
    return value !== undefined && value !== null && value !== ''
  })

  const handleMagChange = useCallback((type: 'min' | 'max', value: string) => {
    const numValue = value === '' ? undefined : Number(value)
    setFilters({ [type === 'min' ? 'minMag' : 'maxMag']: numValue })
  }, [setFilters])

  const handleDepthChange = useCallback((type: 'min' | 'max', value: string) => {
    const numValue = value === '' ? undefined : Number(value)
    setFilters({ [type === 'min' ? 'minDepth' : 'maxDepth']: numValue })
  }, [setFilters])

  const handleDateChange = useCallback((type: 'start' | 'end', value: string) => {
    const dateValue = value === '' ? undefined : new Date(value).getTime()
    setFilters({ [type === 'start' ? 'startDate' : 'endDate']: dateValue })
  }, [setFilters])

  const formatDate = (timestamp: number) => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    return date.toISOString().split('T')[0]
  }

  return (
    <div className="space-y-6">
      {/* Clear All Button with glassmorphism */}
      {hasActiveFilters && (
        <div className="flex justify-end">
          <button
            onClick={clearFilters}
            className="px-4 py-2 text-sm font-medium text-red-600 bg-red-50/80 backdrop-blur-sm rounded-lg hover:bg-red-100/80 border border-red-200/30 transition-all flex items-center gap-2 shadow-md"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
            Clear All Filters
          </button>
        </div>
      )}

        <div className="grid grid-cols-1 gap-4">
          {/* Magnitude Min */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Magnitude Min
              <span className="ml-2 text-xs text-gray-400 font-normal">(min: {stats.minMag.toFixed(1)})</span>
            </label>
            <input
              type="number"
              step="0.1"
              min={stats.minMag}
              max={stats.maxMag}
              value={filters.minMag ?? ''}
              onChange={(e) => handleMagChange('min', e.target.value)}
              className="w-full px-3 py-2.5 text-sm border-2 border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white/80 backdrop-blur-sm shadow-sm"
              placeholder={stats.minMag.toFixed(1)}
            />
          </div>

          {/* Magnitude Max */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Magnitude Max
              <span className="ml-2 text-xs text-gray-400 font-normal">(max: {stats.maxMag.toFixed(1)})</span>
            </label>
            <input
              type="number"
              step="0.1"
              min={stats.minMag}
              max={stats.maxMag}
              value={filters.maxMag ?? ''}
              onChange={(e) => handleMagChange('max', e.target.value)}
              className="w-full px-3 py-2.5 text-sm border-2 border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white/80 backdrop-blur-sm shadow-sm"
              placeholder={stats.maxMag.toFixed(1)}
            />
          </div>

          {/* Depth Min */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Depth Min (km)
              <span className="ml-2 text-xs text-gray-400 font-normal">(min: {stats.minDepth.toFixed(0)})</span>
            </label>
            <input
              type="number"
              step="1"
              min={stats.minDepth}
              max={stats.maxDepth}
              value={filters.minDepth ?? ''}
              onChange={(e) => handleDepthChange('min', e.target.value)}
              className="w-full px-3 py-2.5 text-sm border-2 border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white/80 backdrop-blur-sm shadow-sm"
              placeholder={stats.minDepth.toFixed(0)}
            />
          </div>

          {/* Depth Max */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Depth Max (km)
              <span className="ml-2 text-xs text-gray-400 font-normal">(max: {stats.maxDepth.toFixed(0)})</span>
            </label>
            <input
              type="number"
              step="1"
              min={stats.minDepth}
              max={stats.maxDepth}
              value={filters.maxDepth ?? ''}
              onChange={(e) => handleDepthChange('max', e.target.value)}
              className="w-full px-3 py-2.5 text-sm border-2 border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white/80 backdrop-blur-sm shadow-sm"
              placeholder={stats.maxDepth.toFixed(0)}
            />
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start Date</label>
            <input
              type="date"
              value={filters.startDate ? formatDate(filters.startDate) : ''}
              onChange={(e) => handleDateChange('start', e.target.value)}
              max={filters.endDate ? formatDate(filters.endDate) : formatDate(stats.maxDate)}
              className="w-full px-3 py-2.5 text-sm border-2 border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white/80 backdrop-blur-sm shadow-sm"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End Date</label>
            <input
              type="date"
              value={filters.endDate ? formatDate(filters.endDate) : ''}
              onChange={(e) => handleDateChange('end', e.target.value)}
              min={filters.startDate ? formatDate(filters.startDate) : formatDate(stats.minDate)}
              className="w-full px-3 py-2.5 text-sm border-2 border-gray-300/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white/80 backdrop-blur-sm shadow-sm"
            />
          </div>
        </div>

        {/* Place Search - Full Width */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Search Location</label>
          <div className="relative">
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by location name..."
              className="w-full pl-10 pr-3 py-2.5 text-sm border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white"
            />
          </div>
        </div>
    </div>
  )
})

export default FilterPanel

/**
 * Helper function to count active filters
 * Used to display a badge on the filter button
 */
export function getActiveFilterCount(filters: { [key: string]: unknown }): number {
  return Object.keys(filters).filter((key) => {
    const value = filters[key]
    return value !== undefined && value !== null && value !== ''
  }).length
}

