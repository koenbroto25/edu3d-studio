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
          if (id.endsWith('/src/three-runtime-entry.ts')) return 'three-core'
          if (id.includes('/node_modules/three/examples/jsm/')) return 'three-addons'
          if (id.endsWith('/node_modules/three/src/renderers/WebGLRenderer.js')) return 'three-renderer'
          if (id.includes('/node_modules/three/src/')) return 'three-core'
        }
      }
    }
  }
})
