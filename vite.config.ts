import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/build/three.module.js')) return 'three-core'
          if (id.includes('/node_modules/three/examples/jsm/')) return 'three-addons'
        }
      }
    }
  }
})
