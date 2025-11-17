import { createContext, useContext, useState } from 'react'
import type { ReactNode } from 'react'
import type { Earthquake } from '../types'

/**
 * Selected Context
 * 
 * Provides React Context for the currently selected earthquake.
 * This is used alongside Zustand store to keep chart and table in sync.
 * 
 * Why both Context and Zustand?
 * - Zustand stores the selected ID (lightweight, for quick lookups)
 * - Context stores the full Earthquake object (for components that need all details)
 * - This dual approach provides flexibility and performance
 */

type Ctx = {
  selected: Earthquake | null
  setSelected: (e: Earthquake | null) => void
}

// Create context with undefined default (will throw if used outside provider)
const SelectedContext = createContext<Ctx | undefined>(undefined)

/**
 * Provider component that wraps the app and provides selected earthquake context
 * 
 * @param children - Child components that can access the context
 */
export function SelectedProvider({ children }: { children: ReactNode }) {
  const [selected, setSelected] = useState<Earthquake | null>(null)
  return (
    <SelectedContext.Provider value={{ selected, setSelected }}>
      {children}
    </SelectedContext.Provider>
  )
}

/**
 * Hook to access the selected earthquake context
 * 
 * @throws Error if used outside SelectedProvider
 * @returns Context value with selected earthquake and setter
 */
export function useSelected() {
  const ctx = useContext(SelectedContext)
  if (!ctx) throw new Error('useSelected must be used inside SelectedProvider')
  return ctx
}
