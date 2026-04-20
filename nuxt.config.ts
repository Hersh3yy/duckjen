import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  modules: [
    '@pinia/nuxt',
  ],

  css: [
    '~/assets/css/main.css',
    '~/assets/css/pdf-content.css',
    '~/assets/css/editor-canvas.css',
  ],

  alias: {
    '@febo/tiptap-extensions': fileURLToPath(new URL('./packages/tiptap-extensions/src', import.meta.url)),
  },

  build: {
    transpile: ['@tiptap/vue-3', '@tiptap/pm', '@tiptap/core', '@tiptap/starter-kit'],
  },

  vite: {
    plugins: [
      tailwindcss(),
    ],
    optimizeDeps: {
      include: [
        '@tiptap/vue-3',
        '@tiptap/starter-kit',
        '@tiptap/core',
        '@tiptap/pm',
      ],
    },
  },

  nitro: {
    experimental: {
      asyncContext: true,
    },
  },

  devtools: { enabled: true },
})
