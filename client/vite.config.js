import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config with a dev proxy so the SPA and API share an origin during
// development (this keeps the httpOnly refresh cookie working seamlessly).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/test/setup.js',
  },
});
