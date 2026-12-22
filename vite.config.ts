import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'

const threeSourceEntry = fileURLToPath(new URL('./node_modules/three/src/Three.Core.js', import.meta.url))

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
          if (id.endsWith('/node_modules/three/src/Three.Core.js')) return 'three-renderer'
          if (id.includes('/node_modules/three/src/renderers/')) return 'three-renderer'
          if (id.endsWith('/node_modules/three/src/materials/ShaderMaterial.js')) return 'three-renderer'
          if (id.endsWith('/node_modules/three/src/extras/CubeMapGenerator.js')) return 'three-renderer'
          if (id.includes('/node_modules/three/src/')) return 'three-core'
        }
      }
    }
  }
})
