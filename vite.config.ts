import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the browser talks to this dev server, which forwards /api to the portal (no CORS needed).
const PORTAL = process.env.VITE_API_TARGET || 'http://localhost:4000';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // reachable from your phone on the same Wi-Fi
    port: 5174,
    proxy: { '/api': PORTAL },
  },
});
