import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // In development, /api requests go to the local backend. The browser sees one origin,
    // so cookies behave exactly as they will in production (see the Vercel rewrite).
    proxy: {
      '/api': process.env.API_URL || 'http://localhost:4010',
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.js'],
    include: ['src/**/*.test.{js,jsx}'],
  },
});
