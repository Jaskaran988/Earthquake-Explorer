import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Split React and React DOM into separate chunk
          'react-vendor': ['react', 'react-dom'],
          // Split Recharts into separate chunk (large library)
          'recharts': ['recharts'],
          // Split React Window into separate chunk
          'react-window': ['react-window'],
          // Split other vendor libraries
          'vendor': ['zustand', 'papaparse'],
        },
      },
    },
    chunkSizeWarningLimit: 600,
  },
})
