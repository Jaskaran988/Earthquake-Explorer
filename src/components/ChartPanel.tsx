import { useMemo, useState } from 'react'
import { ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useStore } from '../store/useStore'
import { useSelected } from '../context/SelectedContext'
import { filterEarthquakes } from '../utils/filterData'
import type { Earthquake } from '../types'

/**
 * ChartPanel Component
 * 
 * Displays earthquake data as an interactive scatter plot using Recharts.
 * 
 * Features:
 * - Dynamic axis selection (X and Y axes can be changed independently)
 * - Interactive point clicking (syncs with table selection)
 * - Real-time filtering based on global filter state
 * - Responsive design that adapts to container size
 * 
 * The component uses useMemo to optimize re-renders when filters or axis selections change.
 */

// Available numeric fields that can be used for X or Y axis
// These correspond to properties in the Earthquake type
const numericFields = [
  { value: 'mag', label: 'Magnitude' },
  { value: 'depth', label: 'Depth (km)' },
  { value: 'latitude', label: 'Latitude' },
  { value: 'longitude', label: 'Longitude' },
  { value: 'time', label: 'Time (epoch ms)' },
]

export default function ChartPanel() {
  // Get data and filters from global Zustand store
  const data = useStore((s) => s.data)
  const filters = useStore((s) => s.filters)
  const setSelectedId = useStore((s) => s.setSelectedId)
  const { setSelected } = useSelected()

  // Local state for axis field selection
  // Default: X = magnitude, Y = depth (common earthquake analysis)
  const [xField, setXField] = useState('mag')
  const [yField, setYField] = useState('depth')

  // Apply filters to data - memoized to avoid recalculating on every render
  const filteredData = useMemo(() => filterEarthquakes(data, filters), [data, filters])

  // Transform filtered data into chart points with x and y coordinates
  // This is memoized to prevent unnecessary recalculations when unrelated state changes
  const points = useMemo(() => filteredData.map((d: Earthquake) => ({ 
    ...d, 
    x: Number((d as Record<string, unknown>)[xField]), 
    y: Number((d as Record<string, unknown>)[yField]) 
  })), [filteredData, xField, yField])

  /**
   * Handle clicking on a scatter plot point
   * This syncs the selection between chart and table, and scrolls the table
   * to show the selected row
   */
  function handlePointClick(p: Earthquake) {
    setSelectedId(p.id)
    setSelected(p)
    // Scroll to the corresponding row in the virtualized table
    // This uses a global function exposed by DataTable component
    if (typeof window !== 'undefined') {
      const scrollFn = (window as unknown as Record<string, unknown>).scrollToTableRow as ((id: string) => void) | undefined
      if (scrollFn) {
        scrollFn(p.id)
      }
    }
  }

  return (
    <div className="bg-white/70 backdrop-blur-xl rounded-xl shadow-xl p-6 border border-white/30 h-[750px] flex flex-col">
      {/* Enhanced Header with glassmorphism */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/30 flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">Scatter Chart</h2>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-blue-600/80 backdrop-blur-sm text-white rounded-lg shadow-lg border border-white/20 font-semibold text-sm">
            {filteredData.length} points
          </div>
        </div>
      </div>

      {/* Axis Controls with glassmorphism */}
      <div className="flex gap-4 items-center mb-4 p-4 bg-white/60 backdrop-blur-md rounded-xl border border-white/30 shadow-lg flex-shrink-0">
        <div className="flex items-center gap-3 flex-1">
          <label className="text-sm font-semibold text-gray-700 whitespace-nowrap">X axis:</label>
          <select className="flex-1 px-4 py-2.5 border-2 border-gray-200/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white/80 backdrop-blur-sm font-medium text-sm transition-all hover:border-gray-300 shadow-sm" value={xField} onChange={(e) => setXField(e.target.value)}>
            {numericFields.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-3 flex-1">
          <label className="text-sm font-semibold text-gray-700 whitespace-nowrap">Y axis:</label>
          <select className="flex-1 px-4 py-2.5 border-2 border-gray-200/50 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white/80 backdrop-blur-sm font-medium text-sm transition-all hover:border-gray-300 shadow-sm" value={yField} onChange={(e) => setYField(e.target.value)}>
            {numericFields.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
        </div>
      </div>

      {/* Chart Container with glassmorphism */}
      <div className="bg-white/50 backdrop-blur-sm rounded-xl p-4 border border-white/30 shadow-inner flex-1 min-h-0" style={{ width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis 
              dataKey="x" 
              name={xField}
              stroke="#6b7280"
              tick={{ fill: '#6b7280', fontSize: 12 }}
              label={{ value: numericFields.find(f => f.value === xField)?.label || xField, position: 'insideBottom', offset: -5, fill: '#374151', fontSize: 14, fontWeight: 'bold' }}
            />
            <YAxis 
              dataKey="y" 
              name={yField}
              stroke="#6b7280"
              tick={{ fill: '#6b7280', fontSize: 12 }}
              label={{ value: numericFields.find(f => f.value === yField)?.label || yField, angle: -90, position: 'insideLeft', fill: '#374151', fontSize: 14, fontWeight: 'bold' }}
            />
            <Tooltip 
              cursor={{ strokeDasharray: '3 3', stroke: '#3b82f6', strokeWidth: 2 }}
              contentStyle={{ 
                backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                border: '2px solid #3b82f6', 
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
              }}
            />
            <Scatter
              data={points}
              fill="#3b82f6"
              fillOpacity={0.6}
              stroke="#2563eb"
              strokeWidth={1.5}
              onClick={(e) => e && handlePointClick(e.payload)}
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

    </div>
  )
}
