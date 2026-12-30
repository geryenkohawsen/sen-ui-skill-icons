import { cpSync, readFileSync } from 'node:fs'
import { dirname, extname, relative, resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, runnerImport } from 'vite'

const publicDir = resolve(import.meta.dirname, 'public')
const partialsDir = resolve(import.meta.dirname, 'src/partials')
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
          readFileSync(resolve(partialsDir, `${name}.html`), 'utf8')),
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
  ],
})
