import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Chunk policy: the dashboard always renders the live Three.js scene preview,
// so Three.js must load with the initial page. Splitting it into its own
// vendor chunk keeps the frequently-rebuilt application code small, lets the
// ~540 KB engine cache independently between releases, and allows the browser
// to download engine and app code in parallel.
export default defineConfig({
  plugins: [react],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three']
        }
      }
    }
  }
})
