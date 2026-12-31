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
    resolve(import.meta.dirname, 'faq/index.html'),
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
  <url><loc>${site}/faq/</loc></url>
  <url>
    <loc>${site}/icons/</loc>
${images.join('')}  </url>
</urlset>
`)
      },
    },
    {
      // Gives AI tools the usage rules and every icon URL as plain text (https://llmstxt.org).
      name: 'llms-txt',
      apply: 'build',
      writeBundle({ dir }) {
        if (!dir) throw new Error('A build output directory is required.')
        const sections = [...new Set(icons.map((icon) => icon.category))].map((category) => [
          `## ${category}\n`,
          ...icons.filter((icon) => icon.category === category).map(({ slug, name, hasLight, hasColor, defaultIsColor }) => {
            const variants = [hasLight && `${slug}-light.svg`, hasColor && !defaultIsColor && `${slug}-color.svg`].filter(Boolean)
            return `- [${name}](${site}/icons/${slug}${defaultIsColor ? '-color' : ''}.svg)${variants.length ? `: also ${variants.join(', ')}` : ''}`
          }),
        ].join('\n'))
        writeFileSync(resolve(dir, 'llms.txt'), `# Skill Icons

> Sen UI's Skill Icons is a free library of ${iconCount} SVG icons for programming languages, frameworks, cloud services, and developer tools. Use them in websites, apps, docs, portfolios, and GitHub READMEs.

Every icon has a permanent URL, so it can be embedded without a package or an API key:

- Default, usually dark: \`${site}/icons/{slug}.svg\`
- Light, when listed: \`${site}/icons/{slug}-light.svg\`
- Brand color, when listed: \`${site}/icons/{slug}-color.svg\`

Example: \`<img src="${site}/icons/react.svg" width="48" height="48" alt="React" />\`

Use only the files listed below, because other names return a 404. The library is free. Logos belong to their owners, and some have their own license terms.

## Pages

- [Home](${site}/): overview and icon search
- [FAQ](${site}/faq/): how to use the icons, licensing, variants, and icon requests
- [Icon gallery](${site}/icons/): search and copy icon URLs
- [Icon credits](https://github.com/geryenkohawsen/sen-ui-skill-icons/blob/main/docs/attribution/README.md): sources, licenses, and trademarks
- [Source code](https://github.com/geryenkohawsen/sen-ui-skill-icons): request or contribute an icon

${sections.join('\n\n')}
`)
      },
    },
  ],
})
