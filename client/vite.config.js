import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const backendProxy = {
  target: 'http://localhost:3001',
  changeOrigin: true,
};

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/health': backendProxy,
      '/login': backendProxy,
      '/products': backendProxy,
      '/add-product': backendProxy,
      '/update-product': backendProxy,
      '/delete-product': backendProxy,
      '/clients': backendProxy,
      '/add-client': backendProxy,
      '/update-client': backendProxy,
      '/delete-client': backendProxy,
      '/add-invoice': backendProxy,
      '/recent-sales': backendProxy,
      '/sales-chart': backendProxy,
      '/dashboard-stats': backendProxy,
      '/financial-stats': backendProxy,
    },
  },
})
