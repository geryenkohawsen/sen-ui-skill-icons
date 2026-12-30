import { cpSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, extname, relative, resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, runnerImport } from 'vite'
import { icons } from './src/icons.ts'

const site = 'https://skill.sen-ui.com'
const publicDir = resolve(import.meta.dirname, 'public')
const partialsDir = resolve(import.meta.dirname, 'src/partials')
// Rounded down to the nearest ten, such as "270+" for 276 icons.
const iconCount = `${Math.floor(icons.length / 10) * 10}+`
const reviewFolders = new Set(['work', 'review'])

// https://vite.dev/config/
export default defineConfig({
  input: [
    resolve(import.meta.dirname, 'index.html'),
    resolve(import.meta.dirname, 'icons/index.html'),
  ],
  build: { copyPublicDir: false },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'html-partials',
      transformIndexHtml: {
        order: 'pre',
        handler: (html) => html.replace(/<!-- include (\w+) -->/g, (_, name: string) =>
          readFileSync(resolve(partialsDir, `${name}.html`), 'utf8')).replaceAll('{{iconCount}}', iconCount),
      },
      handleHotUpdate({ file, server }) {
        if (dirname(file) !== partialsDir || extname(file) !== '.html') return
        server.ws.send({ type: 'full-reload', path: '*' })
        return []
      },
    },
    {
      // Puts every icon name in the HTML, so crawlers can read the gallery without running JavaScript.
      name: 'prerender-gallery',
      transformIndexHtml: {
        order: 'post',
        async handler(html) {
          if (!html.includes('<!-- gallery -->')) return
          const { module } = await runnerImport<{ renderGallery: () => string }>(resolve(import.meta.dirname, 'src/prerender.tsx'))
          return html.replace('<!-- gallery -->', module.renderGallery)
        },
      },
    },
    {
      name: 'copy-public-assets',
      apply: 'build',
      writeBundle({ dir }) {
        if (!dir) throw new Error('A build output directory is required.')
        cpSync(publicDir, dir, {
          recursive: true,
          filter: (source) => !reviewFolders.has(relative(publicDir, source)),
        })
      },
    },
    {
      // Lists every SVG, because the gallery page only loads the icons near the viewport.
      name: 'sitemap',
      apply: 'build',
      writeBundle({ dir }) {
        if (!dir) throw new Error('A build output directory is required.')
        const images = readdirSync(resolve(publicDir, 'icons'))
          .filter((file) => file.endsWith('.svg'))
          .sort()
          .map((file) => `    <image:image><image:loc>${site}/icons/${file}</image:loc></image:image>\n`)
        writeFileSync(resolve(dir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${site}/</loc></url>
  <url>
    <loc>${site}/icons/</loc>
${images.join('')}  </url>
</urlset>
`)
      },
    },
  ],
})
