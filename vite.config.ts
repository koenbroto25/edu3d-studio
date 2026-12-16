import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Chunk policy:
// - `three` is split into its own vendor chunk so the ~540 kB engine caches
//   independently between releases and can download in parallel.
// - The signed-in workspace (Three.js addons, GLTFLoader, TransformControls,
//   html-renderer, zip-export, orchestrator) is loaded via React.lazy() from
//   App.tsx, so the initial signed-out bundle stays small and the heavy
//   studio code only loads after the user authenticates.
export default defineConfig({
  plugins: [react()],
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
