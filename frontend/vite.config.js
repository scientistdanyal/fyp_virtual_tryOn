import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174,
    proxy: {
      '/auth':     'http://localhost:8000',
      '/users':    'http://localhost:8000',
      '/products': 'http://localhost:8000',
      '/wardrobe': 'http://localhost:8000',
      '/tryon':    'http://localhost:8000',
      '/health':   'http://localhost:8000',
    },
  },
})
