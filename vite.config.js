import { defineConfig } from 'vite';

// base relativo: funciona no GitHub Pages (/dark-scars/) e futuramente no Electron (file://)
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
  },
  server: { port: 5173, host: true },
});
