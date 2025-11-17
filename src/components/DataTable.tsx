import { useCallback, useEffect, useMemo } from 'react'
import { List, useListRef, type RowComponentProps as ReactWindowRowProps } from 'react-window'
import { useStore } from '../store/useStore'
import { useSelected } from '../context/SelectedContext'
import { filterEarthquakes } from '../utils/filterData'
import type { Earthquake } from '../types'

/**
 * DataTable Component
 * 
 * Displays earthquake data in a virtualized, scrollable table using react-window.
 * Virtualization means only visible rows are rendered, making it performant
 * even with thousands of rows.
 * 
 * Features:
 * - Virtualized rendering for performance (only renders visible rows)
 * - Horizontal and vertical scrolling
 * - Row selection that syncs with chart
 * - Color-coded magnitude values
 * - Sticky header that stays visible while scrolling
 * 
 * The table uses a single scrollable container to avoid duplicate scrollbars.
 */

// Fixed height for each table row in pixels
// This is required for react-window to calculate scroll position correctly
const ROW_HEIGHT = 40

// Props passed to each row component by react-window
type RowProps = {
  data: Earthquake[]
  selectedId: string | null
  onRowClick: (row: Earthquake) => void
}

/**
 * Helper function to determine text color based on earthquake magnitude
 * Uses a color scale: red for major (7+), orange for moderate (5-7),
 * yellow for minor (3-5), gray for very minor (<3)
 */
const getMagColor = (mag: number) => {
  if (mag >= 7) return 'text-red-600 font-bold'
  if (mag >= 5) return 'text-orange-600 font-semibold'
  if (mag >= 3) return 'text-yellow-600'
  return 'text-gray-600'
}

export default function DataTable() {
  // Get data, filters, and selection state from global store
  const data = useStore((s) => s.data)
  const filters = useStore((s) => s.filters)
  const selectedId = useStore((s) => s.selectedId)
  const setSelectedId = useStore((s) => s.setSelectedId)
  const { setSelected } = useSelected()
  
  // Ref to the virtualized list - needed for programmatic scrolling
  const listRef = useListRef(null)

  // Apply filters to data - memoized to avoid unnecessary recalculations
  const filteredData = useMemo(() => filterEarthquakes(data, filters), [data, filters])

  /**
   * Handle row click - updates both Zustand store and context
   * This ensures both chart and table stay in sync
   */
  function onRowClick(row: Earthquake) {
    setSelectedId(row.id)
    setSelected(row)
  }

  /**
   * Scroll to a specific row by earthquake ID
   * Used when a point is clicked in the chart - scrolls table to show that row
   * The 'center' alignment ensures the row is visible in the viewport
   */
  const scrollToRow = useCallback((id: string) => {
    const index = filteredData.findIndex((row) => row.id === id)
    if (index !== -1 && listRef.current) {
      listRef.current.scrollToRow({ index, align: 'center', behavior: 'smooth' })
    }
  }, [filteredData, listRef])

  /**
   * Expose scrollToRow function globally so ChartPanel can call it
   * This is a simple way to enable cross-component communication
   * Cleanup function removes it when component unmounts
   */
  useEffect(() => {
    if (typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>).scrollToTableRow = scrollToRow
    }
    return () => {
      if (typeof window !== 'undefined') {
        delete (window as unknown as Record<string, unknown>).scrollToTableRow
      }
    }
  }, [scrollToRow])

  // Early return if no data available (after all hooks)
  if (!data?.length) return <div className="p-4 bg-white rounded-lg shadow-lg p-6">No data yet.</div>

  /**
   * Row component rendered by react-window
   * This is called for each visible row in the viewport
   * The 'style' prop from react-window contains positioning information
   * that must be applied for virtualization to work correctly
   */
  const RowComponent = ({ index, style, data, selectedId, onRowClick }: ReactWindowRowProps<RowProps>) => {
    const row = data[index]
    const active = selectedId === row.id

    return (
      <div
        id={`row-${row.id}`}
        style={style} // Required by react-window for proper positioning
        onClick={() => onRowClick(row)}
        className={`cursor-pointer flex items-center border-b transition-all duration-200 ${
          active 
            ? 'bg-gradient-to-r from-blue-100 to-blue-50 border-blue-400 shadow-md transform scale-[1.01]' 
            : 'hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-100 border-gray-200 hover:shadow-sm'
        }`}
      >
        {/* Row number (1-indexed for user display) */}
        <div className="p-3 text-sm w-16 font-medium text-gray-600 flex-shrink-0">{index + 1}</div>
        {/* Formatted timestamp */}
        <div className="p-3 text-sm min-w-[180px] text-gray-700 flex-shrink-0">{new Date(row.time).toLocaleString()}</div>
        {/* Location/place name */}
        <div className="p-3 text-sm min-w-[250px] text-gray-800 font-medium flex-shrink-0">{row.place}</div>
        {/* Magnitude with color coding */}
        <div className={`p-3 text-sm w-20 font-semibold flex-shrink-0 ${getMagColor(row.mag)}`}>{row.mag.toFixed(1)}</div>
        {/* Depth in kilometers */}
        <div className="p-3 text-sm w-24 text-gray-700 flex-shrink-0">{row.depth.toFixed(1)} km</div>
        {/* Coordinates (latitude, longitude) */}
        <div className="p-3 text-sm w-40 text-gray-600 font-mono text-xs flex-shrink-0">{Number(row.latitude).toFixed(3)}, {Number(row.longitude).toFixed(3)}</div>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-white to-gray-50/50 rounded-xl shadow-xl border border-gray-200/50 h-[750px] flex flex-col backdrop-blur-sm">
      {/* Enhanced Header */}
      <div className="p-5 border-b-2 border-gray-200 bg-gradient-to-r from-white to-gray-50/50 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-gray-600 to-gray-700 rounded-lg shadow-md">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Data Table</h2>
          </div>
        </div>
        <div className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-md font-semibold text-sm">
          {filteredData.length} of {data.length}
        </div>
      </div>

      {/* 
        Single scrollable container for both horizontal and vertical scrolling
        This prevents duplicate scrollbars - the react-window List has its scrollbar hidden
        via CSS, and only this container's scrollbars are visible
      */}
      <div className="flex-1 overflow-auto relative">
        {/* 
          Inner container with minimum width to enable horizontal scrolling
          when table content is wider than the viewport
        */}
        <div style={{ minWidth: '800px' }}>
          {/* 
            Sticky header that stays visible while scrolling vertically
            Matches the column widths of the data rows below
          */}
          <div className="sticky top-0 bg-gradient-to-r from-gray-700 via-gray-600 to-gray-700 z-10 flex items-center border-b-2 border-gray-800 shadow-lg">
            <div className="p-3 text-left w-16 text-xs uppercase tracking-wider font-bold text-white flex-shrink-0">#</div>
            <div className="p-3 text-left min-w-[180px] text-xs uppercase tracking-wider font-bold text-white flex-shrink-0">time</div>
            <div className="p-3 text-left min-w-[250px] text-xs uppercase tracking-wider font-bold text-white flex-shrink-0">place</div>
            <div className="p-3 text-left w-20 text-xs uppercase tracking-wider font-bold text-white flex-shrink-0">mag</div>
            <div className="p-3 text-left w-24 text-xs uppercase tracking-wider font-bold text-white flex-shrink-0">depth</div>
            <div className="p-3 text-left w-40 text-xs uppercase tracking-wider font-bold text-white flex-shrink-0">latitude, longitude</div>
          </div>

          {/* 
            Virtualized list - only renders visible rows for performance
            Shows empty state if no data matches filters
          */}
          {filteredData.length === 0 ? (
            <div className="flex items-center justify-center text-gray-500" style={{ minHeight: '400px' }}>
              <div className="text-center">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p className="text-lg font-medium">No earthquakes match your filters</p>
                <p className="text-sm mt-2">Try adjusting your filter criteria</p>
              </div>
            </div>
          ) : (
            <List
              listRef={listRef}
              rowComponent={RowComponent}
              rowCount={filteredData.length}
              rowHeight={ROW_HEIGHT}
              rowProps={{
                data: filteredData,
                selectedId,
                onRowClick,
              } satisfies RowProps}
              className="react-window-list" // CSS class to hide scrollbar
              style={{ 
                height: 750 - 120, // Fixed height for virtualization
                width: '100%'
              }}
            />
          )}
        </div>
      </div>

    </div>
  )
}
