import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: './', // Ensures relative path loading on GitHub Pages or custom domains
  server: {
    host: true,
    port: 5173,
  },
})
