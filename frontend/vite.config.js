import { env } from 'node:process'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const backendTarget = env.VITE_DEV_BACKEND || 'http://localhost:8081'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
      },
      '/oauth2/authorization': {
        target: backendTarget,
        changeOrigin: true,
      },
      '/login/oauth2': {
        target: backendTarget,
        changeOrigin: true,
      },
    },
  },
})
