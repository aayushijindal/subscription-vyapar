import brand from './src/brand/config.json' with { type: 'json' }
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    {
      name: 'brand-metadata',
      transformIndexHtml(html) {
        return html.replace(/<title>.*?<\/title>/, '<title>' + brand.title + '</title>')
          .replaceAll('/brand/favicon.', brand.assets + '/favicon.')
      },
    },
    react(),
    tailwindcss(),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})

