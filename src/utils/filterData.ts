import type { Earthquake } from '../types'
import type { Filters } from '../store/useStore'

/**
 * Data Filtering Utilities
 * 
 * This module provides functions for filtering earthquake data and
 * calculating statistics. The filtering is optimized for performance
 * with early returns and pre-computed values.
 */

/**
 * Filter earthquake data based on provided filter criteria
 * 
 * This function applies multiple filters efficiently using early returns.
 * It's optimized to handle large datasets by:
 * - Early return if no filters are active
 * - Pre-computing search terms (lowercase conversion)
 * - Using early exits in the filter loop
 * - Caching lowercase place names during iteration
 * 
 * @param data - Array of earthquakes to filter
 * @param filters - Filter criteria (magnitude, depth, date range, location search)
 * @returns Filtered array of earthquakes
 */
export function filterEarthquakes(data: Earthquake[], filters: Filters): Earthquake[] {
  // Early return optimization: if no filters are set, return all data
  // This avoids unnecessary iteration over large datasets
  const hasFilters = filters.minMag !== undefined || 
                     filters.maxMag !== undefined || 
                     filters.minDepth !== undefined || 
                     filters.maxDepth !== undefined || 
                     filters.startDate !== undefined || 
                     filters.endDate !== undefined || 
                     (filters.searchPlace && filters.searchPlace.trim() !== '')
  
  if (!hasFilters) {
    return data
  }

  // Pre-compute search term once (lowercase) to avoid repeated conversions
  // This is a small optimization that adds up when filtering thousands of items
  const searchLower = filters.searchPlace?.toLowerCase().trim() || ''

  // Filter with early exits - each condition returns false immediately if not met
  // This is faster than building up a complex boolean expression
  return data.filter((eq) => {
    // Magnitude filter (early exit)
    if (filters.minMag !== undefined && eq.mag < filters.minMag) return false
    if (filters.maxMag !== undefined && eq.mag > filters.maxMag) return false

    // Depth filter (early exit)
    if (filters.minDepth !== undefined && eq.depth < filters.minDepth) return false
    if (filters.maxDepth !== undefined && eq.depth > filters.maxDepth) return false

    // Date range filter (early exit)
    if (filters.startDate !== undefined && eq.time < filters.startDate) return false
    if (filters.endDate !== undefined && eq.time > filters.endDate) return false

    // Place search filter (case-insensitive) - only if search term exists
    if (searchLower) {
      // Cache place lowercase to avoid repeated toLowerCase() calls
      const placeLower = eq.place.toLowerCase()
      if (!placeLower.includes(searchLower)) return false
    }

    // All filters passed
    return true
  })
}

/**
 * Calculate statistics from earthquake data
 * 
 * Computes min/max values for magnitude, depth, and dates.
 * These stats are used to set input limits and display helpful
 * information in the filter panel.
 * 
 * @param data - Array of earthquakes to analyze
 * @returns Object containing total count and min/max values for each metric
 */
export function getDataStats(data: Earthquake[]): {
  total: number
  minMag: number
  maxMag: number
  minDepth: number
  maxDepth: number
  minDate: number
  maxDate: number
} {
  // Handle empty dataset
  if (data.length === 0) {
    return {
      total: 0,
      minMag: 0,
      maxMag: 0,
      minDepth: 0,
      maxDepth: 0,
      minDate: 0,
      maxDate: 0,
    }
  }

  // Extract and filter out invalid values (NaN) for each metric
  // This ensures we only calculate stats from valid data points
  const mags = data.map((d) => d.mag).filter((m) => !isNaN(m))
  const depths = data.map((d) => d.depth).filter((d) => !isNaN(d))
  const times = data.map((d) => d.time).filter((t) => !isNaN(t))

  // Calculate and return statistics
  return {
    total: data.length,
    minMag: Math.min(...mags),
    maxMag: Math.max(...mags),
    minDepth: Math.min(...depths),
    maxDepth: Math.max(...depths),
    minDate: Math.min(...times),
    maxDate: Math.max(...times),
  }
}

