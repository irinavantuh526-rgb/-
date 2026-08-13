import { defineConfig } from 'vite'

// Сайт состоит из трёх статических страниц — перечисляем их все,
// иначе в сборку попадёт только index.html.
export default defineConfig({
  // Относительные пути: сборка одинаково работает и в корне домена,
  // и в подпапке (например, на GitHub Pages).
  base: './',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
    rollupOptions: {
      input: {
        main: 'index.html',
        consent: 'consent.html',
        privacy: 'privacy.html',
      },
    },
  },
})
