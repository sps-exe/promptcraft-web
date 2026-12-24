import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Puts the script, the styles and the fonts into index.html. GitHub Pages lets browsers keep
// a page for ten minutes, and one file can never be mixed with files of a newer version.
const singleFile = {
  name: 'single-file',
  enforce: 'post',
  generateBundle(_, bundle) {
    const page = bundle['index.html']
    for (const [name, file] of Object.entries(bundle)) {
      if (!/\.(js|css)$/.test(name)) continue
      const tag = name.endsWith('.js')
        ? { find: /<script[^>]*src="[^"]*"[^>]*><\/script>/, put: `<script type="module">${file.code?.replaceAll('</script', '<\\/script')}</script>` }
        : { find: /<link[^>]*rel="stylesheet"[^>]*>/, put: `<style>${file.source}</style>` }
      if (!tag.find.test(page.source)) this.error(`No place in index.html for ${name}`)
      page.source = page.source.replace(tag.find, () => tag.put)
      delete bundle[name]
    }
  },
}

export default defineConfig({
  base: './',
  plugins: [react(), singleFile],
  build: { assetsInlineLimit: 1_000_000, modulePreload: false },
})
