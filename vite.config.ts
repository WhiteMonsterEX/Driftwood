import { defineConfig } from 'vite'

export default defineConfig({
  base: '/Driftwood/',
  build: {
    // Phaser's all-in-one distribution is ~1.2 MB minified.
    chunkSizeWarningLimit: 1500,
  },
})
