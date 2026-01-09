import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      // Updated to point to your live Render backend
      '/api': {
        target: 'https://repository-9v5a.onrender.com',
        changeOrigin: true,
        secure: false,
      },
    },
  },
})