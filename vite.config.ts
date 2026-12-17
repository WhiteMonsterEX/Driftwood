import { defineConfig } from 'vite'

export default defineConfig({
  root: process.env.VITEST ? '.' : 'web',
  base: '/Driftwood/',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    assetsDir: 'published',
    // Phaser's all-in-one distribution is ~1.2 MB minified.
    chunkSizeWarningLimit: 1500,
  },
})
