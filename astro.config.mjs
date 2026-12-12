// @ts-check
import { defineConfig } from 'astro/config'
import tailwindcss from '@tailwindcss/vite'
import sitemap from '@astrojs/sitemap'
import { splitAlgorithmChunks } from './scripts/split-algorithm-chunks.mjs'
import { cloudflareRouting } from './scripts/cloudflare-routing.mjs'
import { getContentDates } from './scripts/content-dates.mjs'

export default defineConfig({
  site: 'https://alg0.dev',
  devToolbar: {
    enabled: false,
  },
  integrations: [
    cloudflareRouting(),
    sitemap({
      filter: (page) => !page.includes('/algorithm-content/') && !page.includes('/algorithm-code/'),
      i18n: {
        defaultLocale: 'en',
        locales: {
          en: 'en',
          es: 'es',
        },
      },
      serialize(item) {
        // Mirror HTML hreflang: point x-default at the English (unprefixed) URL.
        const links = item.links ?? []
        const en = links.find((link) => link.lang === 'en')
        if (en && !links.some((link) => link.lang === 'x-default')) {
          item.links = [...links, { ...en, lang: 'x-default' }]
        }
        // Algorithm pages: last commit of their editorial content (omitted if unknown).
        const slug = new URL(item.url).pathname.split('/').filter(Boolean).at(-1)
        const lastmod = slug && getContentDates().get(slug)
        if (lastmod) item.lastmod = lastmod
        return item
      },
    }),
  ],
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  vite: {
    plugins: [tailwindcss(), splitAlgorithmChunks()],
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            // Keep the shared DOM helpers with the sidebar on every page.
            groups: [{ name: 'shell', test: /\/src\/lib\/sidebar\.ts$/ }],
          },
        },
      },
    },
  },
})
