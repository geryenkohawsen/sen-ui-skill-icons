import { readdirSync } from 'node:fs'
import { icons } from '../src/icons.ts'

const registered = new Set(icons.flatMap(({ slug, hasLight, hasColor }) => [
  `${slug}.svg`,
  ...(hasLight ? [`${slug}-light.svg`] : []),
  ...(hasColor ? [`${slug}-color.svg`] : []),
]))
const files = new Set(readdirSync(new URL('../public/icons/', import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.svg'))
  .map((entry) => entry.name))

const missing = [...registered].filter((file) => !files.has(file))
const unregistered = [...files].filter((file) => !registered.has(file))
if (missing.length) console.error('Missing SVGs:', missing.sort().join(', '))
if (unregistered.length) console.error('Unregistered SVGs:', unregistered.sort().join(', '))

if (missing.length || unregistered.length) process.exitCode = 1
else console.log(`Checked ${registered.size} registered SVGs.`)
