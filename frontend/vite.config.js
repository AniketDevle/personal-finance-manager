import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/auth': 'http://localhost:8000',
      '/statements': 'http://localhost:8000',
      '/transactions': 'http://localhost:8000',
    },
  },
})
