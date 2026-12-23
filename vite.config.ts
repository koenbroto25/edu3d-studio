import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const threeSourceEntry = fileURLToPath(new URL('./src/three-runtime-entry.ts', import.meta.url))

export default defineConfig({
  plugins: [react],
  resolve: {
    alias: [{ find: /^three$/, replacement: threeSourceEntry }]
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/examples/jsm/')) return 'three-addons'
          if (id.includes('/node_modules/three/src/math/') || id.endsWith('/node_modules/three/src/constants.js') || id.endsWith('/node_modules/three/src/utils.js')) return 'three-math'
          if (id.includes('/node_modules/three/src/loaders/')) return 'three-loaders'
          if (id.includes('/node_modules/three/src/')) return 'three-runtime'
        }
      }
    }
  }
})
