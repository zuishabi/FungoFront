import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    proxy: {
      "/api/animate": "http://localhost:8892",
      "/static":"http://localhost:6666",
      "/api/user": "http://localhost:8888",
      "/api/ai":"http://localhost:8893"
    }
  }
})
