import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  define: {
    __API_URL__: JSON.stringify(process.env.VITE_API_URL || ""),
    __GOOGLE_CLIENT_ID__: JSON.stringify(process.env.VITE_GOOGLE_CLIENT_ID || ""),
  },
  plugins: [react()],
  server: { port: 5173 },
});
