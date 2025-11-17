import { useEffect } from 'react'
import FilterPanel from './FilterPanel'

/**
 * FilterSidebar Component
 * 
 * A sliding sidebar that contains the FilterPanel component.
 * Slides in from the right side of the screen when opened.
 * 
 * Features:
 * - Smooth slide-in/slide-out animation
 * - Overlay backdrop when open
 * - Close on overlay click or ESC key
 * - Toggle button to open/close
 * - Responsive design
 */

type FilterSidebarProps = {
  isOpen: boolean
  onClose: () => void
}

/**
 * FilterSidebar - Sliding sidebar container for filters
 */
export default function FilterSidebar({ isOpen, onClose }: FilterSidebarProps) {
  // Prevent body scroll when sidebar is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  // Close sidebar on ESC key press
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [isOpen, onClose])

  return (
    <>
      {/* Overlay backdrop with glassmorphism - click to close */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar with glassmorphism effect */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white/80 backdrop-blur-xl shadow-2xl border-l border-white/20 z-50 transform transition-transform duration-300 ease-in-out overflow-y-auto ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Filter sidebar"
      >
        {/* Sidebar Header with glassmorphism */}
        <div className="sticky top-0 bg-gradient-to-r from-blue-600/90 to-blue-700/90 backdrop-blur-xl text-white p-6 shadow-lg border-b border-white/20 z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold">Filters</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Close filters"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Filter Panel Content */}
        <div className="p-6">
          <FilterPanel />
        </div>
      </div>
    </>
  )
}

/**
 * FilterToggleButton - Button to open the filter sidebar
 */
export function FilterToggleButton({ onClick, filterCount }: { onClick: () => void; filterCount: number }) {
  return (
    <button
      onClick={onClick}
      className="relative px-4 py-2 bg-blue-600/90 backdrop-blur-sm hover:bg-blue-700/90 text-white rounded-lg shadow-lg border border-white/20 transition-all flex items-center gap-2 font-medium"
      aria-label="Open filters"
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
      </svg>
      <span>Filters</span>
      {filterCount > 0 && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
          {filterCount}
        </span>
      )}
    </button>
  )
}

