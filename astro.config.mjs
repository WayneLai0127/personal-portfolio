import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

export default defineConfig({
  site: 'https://wayne-swe.vercel.app',
  // The default ('jsx') drops line breaks next to inline tags, which joins words.
  compressHTML: true,
  devToolbar: { enabled: false },
  integrations: [sitemap()]
})
