import { readdir, readFile, writeFile } from 'node:fs/promises'
import { defineConfig } from 'astro/config'
import sitemap from '@astrojs/sitemap'

// The file name of the 3D keyboard has a hash that is known only after the build.
const preloadKeyboard = {
  name: 'preload-keyboard',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      const page = new URL('index.html', dir)
      const html = await readFile(page, 'utf8')
      const chunk = (await readdir(new URL('_astro/', dir))).find((name) => /^keyboard\..+\.js$/.test(name))
      if (!chunk || !html.includes('KEYBOARD_CHUNK')) throw new Error('Nothing to preload: the keyboard chunk or its place in index.html is gone')
      await writeFile(page, html.replace('KEYBOARD_CHUNK', chunk))
    }
  }
}

export default defineConfig({
  site: 'https://wayne-swe.vercel.app',
  // vercel.json redirects /page/ to /page, as the old site did
  trailingSlash: 'never',
  // The default ('jsx') drops line breaks next to inline tags, which joins words.
  compressHTML: true,
  devToolbar: { enabled: false },
  build: { inlineStylesheets: 'always' },
  integrations: [sitemap(), preloadKeyboard]
})
