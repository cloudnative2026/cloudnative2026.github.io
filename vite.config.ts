import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// https://vite.dev/config/
export default defineConfig({
  server: { proxy: { "/api/catalog": "http://localhost:8080", "/api/v1/orders": "http://localhost:8081", "/api/v1/bff": "http://localhost:8085" } },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    tailwindcss()
  ],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
})
