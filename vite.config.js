import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// ✅ FIX: Replace this with your current computer IP (the one from ipconfig)
const NETWORK_IP = "https://improved-succotash-q3w9.onrender.com"; 

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    // ✅ FIXED: This allows your phone/network to see the Vite server
    host: '0.0.0.0', 
    port: 5173,
    proxy: {
      '/api': {
        // ✅ FIXED: Point to the Network IP so other devices can reach the backend
        target: `https://improved-succotash-q3w9.onrender.com`,
        changeOrigin: true,
        secure: false,
      },
    },
  },
})