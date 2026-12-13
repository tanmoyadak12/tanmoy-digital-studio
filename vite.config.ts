import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// base './' makes every asset path relative, so it works at a GitHub Pages repo subpath.
export default defineConfig({ base: './', plugins: [react()], build: { chunkSizeWarningLimit: 900 } })
