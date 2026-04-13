import { defineConfig } from 'vite';

export default defineConfig({
  root: './',
  build: {
    outDir: 'dist',
    minify: false,
    emptyOutDir: true,
    rollupOptions: {
      external: ['@capacitor/local-notifications'],
    },
  },
  server: {
    port: 3000,
  }
});
