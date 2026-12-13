import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  define: { __API_URL__: JSON.stringify(process.env.VITE_API_URL || "") },
  plugins: [react()],
  server: { port: 5173 },
});
