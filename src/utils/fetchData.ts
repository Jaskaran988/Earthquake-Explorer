import Papa from 'papaparse'
import type { Earthquake } from '../types'

/**
 * Data Fetching and Caching Utilities
 * 
 * This module handles fetching earthquake data from USGS and caching it
 * in localStorage to improve performance and reduce API calls.
 * 
 * Key features:
 * - Fetches CSV data from USGS earthquake feed
 * - Parses CSV to structured JSON
 * - Caches parsed data in localStorage with 1-hour expiry
 * - Handles cache expiration and corruption gracefully
 * 
 * The caching strategy significantly improves load times on subsequent visits
 * and reduces load on the USGS servers.
 */

// USGS CSV endpoint - provides last 30 days of earthquake data
const USGS_CSV =
  'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.csv'

// LocalStorage keys for caching
const CACHE_KEY = 'earthquake_data_cache'
const CACHE_TIMESTAMP_KEY = 'earthquake_data_timestamp'
const CACHE_DURATION_MS = 60 * 60 * 1000 // 1 hour cache duration

/**
 * Parse CSV text into an array of Earthquake objects
 * 
 * Uses PapaParse to handle CSV parsing, then converts string values
 * to appropriate types (numbers for coordinates, depth, magnitude, etc.)
 * 
 * @param csvText - Raw CSV text from USGS
 * @returns Array of parsed and typed Earthquake objects
 */
function parseCSVToEarthquakes(csvText: string): Earthquake[] {
  // Parse CSV with headers - PapaParse handles the heavy lifting
  const parsed = Papa.parse(csvText, { header: true, skipEmptyLines: true })
  const results: Earthquake[] =
    (parsed.data as Array<Record<string, string>>)?.map((row) => {
      // Generate unique ID if not present (fallback for edge cases)
      const id = row.id || `${row.time}-${row.latitude}-${row.longitude}`
      return {
        // Spread all original fields first to preserve any additional data
        ...row,
        // Override with properly typed numeric values
        // This ensures we have correct types for calculations and display
        id,
        time: Number(row.time) || Date.parse(String(row.time)) || 0,
        latitude: Number(row.latitude) || 0,
        longitude: Number(row.longitude) || 0,
        depth: Number(row.depth) || 0,
        mag: Number(row.mag) || Number(row.magType) || 0,
        place: row.place || '',
      } as Earthquake
    }) || []
  return results
}

/**
 * Retrieve cached earthquake data from localStorage
 * 
 * Checks if cached data exists and is still fresh (within 1 hour).
 * Automatically cleans up expired or corrupted cache.
 * 
 * @returns Cached data if available and fresh, null otherwise
 */
function getCachedData(): Earthquake[] | null {
  try {
    const cachedJson = localStorage.getItem(CACHE_KEY)
    const cachedTimestamp = localStorage.getItem(CACHE_TIMESTAMP_KEY)
    
    // No cache found
    if (!cachedJson || !cachedTimestamp) {
      return null
    }

    const timestamp = Number(cachedTimestamp)
    const now = Date.now()
    
    // Check if cache has expired (older than 1 hour)
    if (now - timestamp > CACHE_DURATION_MS) {
      // Clean up expired cache
      localStorage.removeItem(CACHE_KEY)
      localStorage.removeItem(CACHE_TIMESTAMP_KEY)
      return null
    }

    // Cache is fresh - parse and return
    return JSON.parse(cachedJson) as Earthquake[]
  } catch (error) {
    // Handle corrupted cache (invalid JSON, etc.)
    console.warn('Failed to read cache:', error)
    // Clear corrupted cache to prevent future errors
    localStorage.removeItem(CACHE_KEY)
    localStorage.removeItem(CACHE_TIMESTAMP_KEY)
    return null
  }
}

/**
 * Store earthquake data in localStorage cache
 * 
 * Saves both the data and a timestamp for expiration checking.
 * Handles storage quota exceeded errors gracefully.
 * 
 * @param data - Array of Earthquake objects to cache
 */
function setCachedData(data: Earthquake[]): void {
  try {
    const timestamp = Date.now()
    localStorage.setItem(CACHE_KEY, JSON.stringify(data))
    localStorage.setItem(CACHE_TIMESTAMP_KEY, String(timestamp))
  } catch (error) {
    // Handle storage quota exceeded or other write errors
    console.warn('Failed to write cache:', error)
    // Try to clear old cache and retry
    try {
      localStorage.removeItem(CACHE_KEY)
      localStorage.removeItem(CACHE_TIMESTAMP_KEY)
      localStorage.setItem(CACHE_KEY, JSON.stringify(data))
      localStorage.setItem(CACHE_TIMESTAMP_KEY, String(Date.now()))
    } catch (e) {
      // If still failing, storage is likely full - log error but don't crash
      console.error('Cache storage is full and cannot be cleared:', e)
    }
  }
}

/**
 * Main function to fetch earthquake data
 * 
 * This is the primary entry point for getting earthquake data.
 * It implements a cache-first strategy:
 * 1. Check for cached data (if fresh, return immediately)
 * 2. If no cache or expired, fetch from USGS
 * 3. Parse CSV to structured data
 * 4. Cache the results for future use
 * 5. Return the data
 * 
 * @returns Promise resolving to array of Earthquake objects
 */
export async function fetchEarthquakes(): Promise<Earthquake[]> {
  // Try to get cached data first - this is much faster than fetching
  const cachedData = getCachedData()
  if (cachedData) {
    console.log('Using cached earthquake data')
    return cachedData
  }

  // Cache miss or expired - fetch fresh data from USGS
  console.log('Fetching fresh earthquake data from USGS...')
  const txt = await fetch(USGS_CSV).then((r) => r.text())
  const results = parseCSVToEarthquakes(txt)
  
  // Cache the parsed results for next time
  setCachedData(results)
  
  return results
}
