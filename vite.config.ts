import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // Versi baru dipakai saat aplikasi ditutup lalu dibuka lagi, supaya halaman tidak dimuat ulang di tengah permainan.
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        id: '/',
        name: 'Untai: merangkai hafalan',
        short_name: 'Untai',
        description: 'Permainan menghafal surah pendek untuk anak.',
        lang: 'id',
        display: 'standalone',
        background_color: '#cfe3f7',
        theme_color: '#cfe3f7',
        icons: [
          { src: 'ikon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'ikon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'ikon-512-penuh.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2}'] },
    }),
  ],
})
