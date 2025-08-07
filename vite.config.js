// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: '/cosysta/', // ✅ this must be set
  plugins: [
    react(),
    tailwindcss(),
  ],
})
