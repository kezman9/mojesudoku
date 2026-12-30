import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** Podfolder GitHub Pages: nazwa repozytorium z zachowaniem wielkości liter. */
const base = '/mojesudoku/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      // O chwili wczytania nowej wersji decyduje src/platform/updates.ts.
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        id: base,
        start_url: base,
        scope: base,
        name: 'MojeSudoku',
        short_name: 'MojeSudoku',
        description: 'Sudoku z dużymi cyframi, bez reklam. Działa bez internetu.',
        lang: 'pl',
        display: 'standalone',
        background_color: '#f4f6f9',
        theme_color: '#f4f6f9',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png}'],
        // Praca offline już od pierwszego otwarcia, bez ponownego wczytania strony.
        clientsClaim: true,
        cleanupOutdatedCaches: true,
      },
    }),
  ],
});
