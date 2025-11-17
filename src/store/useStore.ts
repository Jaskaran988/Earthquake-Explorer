import { create } from 'zustand'
import type { Earthquake } from '../types'

/**
 * Global State Management (Zustand Store)
 * 
 * This store manages the application's global state:
 * - Earthquake data array
 * - Currently selected earthquake ID
 * - Active filter criteria
 * 
 * Zustand is a lightweight state management library that provides:
 * - Simple API without boilerplate
 * - TypeScript support
 * - Component re-renders only when subscribed values change
 * - No provider wrapper needed (though we use one for context)
 */

/**
 * Filter criteria type
 * All fields are optional - undefined means "no filter" for that field
 */
export type Filters = {
  minMag?: number        // Minimum magnitude
  maxMag?: number        // Maximum magnitude
  minDepth?: number      // Minimum depth in km
  maxDepth?: number      // Maximum depth in km
  startDate?: number      // Start date (timestamp)
  endDate?: number        // End date (timestamp)
  searchPlace?: string    // Location search string
}

/**
 * Global application state
 */
type State = {
  data: Earthquake[]                    // All earthquake data
  setData: (d: Earthquake[]) => void    // Setter for data
  selectedId: string | null              // Currently selected earthquake ID
  setSelectedId: (id: string | null) => void  // Setter for selected ID
  filters: Filters                      // Active filter criteria
  setFilters: (f: Partial<Filters>) => void    // Update filters (merges with existing)
  clearFilters: () => void              // Reset all filters
}

/**
 * Create and export the Zustand store
 * 
 * The store is created with initial state and actions.
 * Components can subscribe to specific parts of the state using selectors,
 * which ensures they only re-render when their subscribed values change.
 */
export const useStore = create<State>((set) => ({
  // Initial state
  data: [],
  selectedId: null,
  filters: {},
  
  // Actions
  setData: (d: Earthquake[]) => set({ data: d }),
  setSelectedId: (id: string | null) => set({ selectedId: id }),
  
  // setFilters merges new filters with existing ones (partial update)
  setFilters: (f: Partial<Filters>) => set((s: State) => ({ filters: { ...s.filters, ...f } })),
  
  // clearFilters resets all filters to empty object
  clearFilters: () => set({ filters: {} }),
}))
