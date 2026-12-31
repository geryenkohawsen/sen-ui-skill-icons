import { readdirSync, readFileSync } from 'node:fs'
import { icons } from '../src/icons.ts'

const registered = new Set(icons.flatMap(({ slug, hasLight, hasColor }) => [
  `${slug}.svg`,
  ...(hasLight ? [`${slug}-light.svg`] : []),
  ...(hasColor ? [`${slug}-color.svg`] : []),
]))
// Keep published SVG URLs available after their variants leave the catalog.
const retired = new Set(['nextjs-color.svg'])
const files = new Set(readdirSync(new URL('../public/icons/', import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.svg'))
  .map((entry) => entry.name))

const missing = [...registered, ...retired].filter((file) => !files.has(file))
const unregistered = [...files].filter((file) => !registered.has(file) && !retired.has(file))
const icon = (file) => readFileSync(new URL(`../public/icons/${file}`, import.meta.url), 'utf8')
const mismatched = icons.filter(({ slug, defaultIsColor }) => defaultIsColor
  && files.has(`${slug}.svg`) && files.has(`${slug}-color.svg`) && icon(`${slug}.svg`) !== icon(`${slug}-color.svg`))
const credits = readFileSync(new URL('../docs/attribution/README.md', import.meta.url), 'utf8')
const uncredited = icons.filter(({ slug }) => !['', '-light', '-color'].some((variant) => credits.includes(`\`${slug}${variant}\``)))
if (missing.length) console.error('Missing SVGs:', missing.sort().join(', '))
if (unregistered.length) console.error('Unregistered SVGs:', unregistered.sort().join(', '))
if (uncredited.length) console.error('Icons without a credit in docs/attribution/README.md:', uncredited.map(({ slug }) => slug).join(', '))

if (mismatched.length) console.error('Default SVGs that differ from their color variant:', mismatched.map(({ slug }) => slug).join(', '))

if (missing.length || unregistered.length || uncredited.length || mismatched.length) process.exitCode = 1
else console.log(`Checked ${registered.size} registered SVGs and ${icons.length} icon credits.`)
