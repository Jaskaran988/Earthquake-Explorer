import { useEffect, useState, lazy, Suspense } from 'react'
import { fetchEarthquakes } from './utils/fetchData'
import { useStore } from './store/useStore'
import { SelectedProvider } from './context/SelectedContext'
import FilterSidebar, { FilterToggleButton } from './components/FilterSidebar'
import { getActiveFilterCount } from './components/FilterPanel'
import Footer from './components/Footer'

/**
 * Main application component that orchestrates the entire earthquake explorer.
 * 
 * This component handles:
 * - Data fetching on mount (with caching handled in fetchData.ts)
 * - Global state management via Zustand
 * - Code splitting for performance (lazy loading ChartPanel and DataTable)
 * - Error and loading states
 * - Layout structure with header, filters, chart, and table
 * 
 * The app uses a two-column layout on large screens with the chart and table
 * side by side, and filters positioned below the header for easy access.
 */
// Lazy load heavy components for code splitting - this reduces initial bundle size
// and improves first load performance, especially important for the charting library
const ChartPanel = lazy(() => import('./components/ChartPanel'))
const DataTable = lazy(() => import('./components/DataTable'))

export default function App() {
  // Access Zustand store actions - we only need setData here
  const setData = useStore((s) => s.setData)
  const filters = useStore((s) => s.filters)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  // Fetch earthquake data on component mount
  // The fetchEarthquakes function handles caching internally, so we don't need
  // to worry about that here - it will use cached data if available and fresh
  useEffect(() => {
    setLoading(true)
    fetchEarthquakes()
      .then((d) => {
        // Filter out any entries with invalid magnitude values
        // This ensures we only display meaningful earthquake data
        setData(d.filter((x) => !isNaN(x.mag)))
        setLoading(false)
      })
      .catch((e) => {
        // Handle any errors during data fetching (network issues, parsing errors, etc.)
        setError(String(e))
        setLoading(false)
      })
  }, [setData])

  return (
    // SelectedProvider wraps the entire app to provide context for the currently
    // selected earthquake, allowing chart and table to stay in sync
    <SelectedProvider>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-gray-100">
        {/* 
          Sticky header with glassmorphism that stays at the top when scrolling
          Contains the app title, data source info, and total event count
        */}
        <header className="bg-white/70 backdrop-blur-xl shadow-lg border-b border-white/20 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                  <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  Earthquake Explorer
                </h1>
              </div>
              {/* Display total event count and filter button when data is loaded */}
              {!loading && !error && (
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-600">
                      {useStore.getState().data.length}
                    </div>
                    <div className="text-xs text-gray-600 uppercase tracking-wide">Total Events</div>
                  </div>
                  <FilterToggleButton 
                    onClick={() => setSidebarOpen(true)} 
                    filterCount={getActiveFilterCount(filters)}
                  />
                </div>
              )}
            </div>
          </div>
        </header>

        {/* 
          Main content area with responsive grid layout
          - On mobile: single column (full width)
          - On large screens: two equal columns (chart and table side by side)
        */}
        <main className="max-w-7xl mx-auto px-6 py-8">
          {loading ? (
            // Loading state with spinner - shown while fetching data
            <div className="bg-white rounded-lg shadow-lg p-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-lg font-medium text-gray-700">Loading earthquake data...</p>
              <p className="text-sm text-gray-500 mt-2">Fetching from USGS</p>
            </div>
          ) : error ? (
            // Error state - displayed if data fetching fails
            <div className="bg-red-50 border border-red-200 rounded-lg shadow-lg p-6">
              <div className="flex items-center gap-3">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <h3 className="text-lg font-semibold text-red-800">Error Loading Data</h3>
                  <p className="text-sm text-red-600 mt-1">{error}</p>
                </div>
              </div>
            </div>
          ) : (
            // Suspense boundary for lazy-loaded components
            // Shows loading placeholders while ChartPanel and DataTable are being loaded
            <Suspense fallback={
              <div className="grid grid-cols-12 gap-6">
                <div className="col-span-12 lg:col-span-6">
                  <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-sm text-gray-600">Loading chart...</p>
                  </div>
                </div>
                <div className="col-span-12 lg:col-span-6">
                  <div className="bg-white rounded-lg shadow-lg p-12 text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
                    <p className="text-sm text-gray-600">Loading table...</p>
                  </div>
                </div>
              </div>
            }>
              {/* Two-column layout: chart and table side by side on large screens */}
              <div className="grid grid-cols-12 gap-6">
                {/* Chart Panel - displays scatter plot visualization */}
                <div className="col-span-12 lg:col-span-6">
                  <ChartPanel />
                </div>

                {/* Data Table - displays earthquake data in a virtualized table */}
                <div className="col-span-12 lg:col-span-6">
                  <DataTable />
                </div>
              </div>
            </Suspense>
          )}
        </main>

        <Footer />

        {/* Filter Sidebar */}
        {!loading && !error && (
          <FilterSidebar 
            isOpen={sidebarOpen} 
            onClose={() => setSidebarOpen(false)} 
          />
        )}
      </div>
    </SelectedProvider>
  )
}
