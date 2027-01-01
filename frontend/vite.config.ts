import { defineConfig } from 'vite';
import { fileURLToPath, URL } from 'node:url';
import { VitePWA } from 'vite-plugin-pwa';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      manifest: {
        name: 'Gym Tracker',
        short_name: 'Gym Tracker',
        start_url: '/',
        display: 'standalone',
        background_color: '#131411',
        theme_color: '#131411',
        icons: [{ src: '/gym.svg', sizes: 'any', type: 'image/svg+xml' }],
      },
      workbox: {
        // Only precache the UI. Authenticated API responses belong in account-scoped storage.
        globPatterns: ['**/*.{js,css,html,woff2,svg}'],
        navigateFallbackDenylist: [/^\/api(?:\/|$)/],
        runtimeCaching: [
          {
            // Exercise clips from any source. The plan saves them in this cache.
            urlPattern: ({ request }) =>
              ['video', 'image'].includes(request.destination),
            handler: 'CacheFirst',
            options: {
              cacheName: 'exercise-media',
              cacheableResponse: { statuses: [200] },
              matchOptions: { ignoreVary: true },
              // Players ask for parts of a file.
              rangeRequests: true,
            },
          },
        ],
      },
    }),
  ],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': `http://127.0.0.1:${process.env.VITE_TEST_API_PORT || '3000'}`,
    },
  },
});
