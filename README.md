# Skill Icons

Sen UI’s Skill Icons is a free SVG icon library for GitHub READMEs and developer portfolios. Copy an icon’s URL from the gallery and embed it directly.

[Browse icons](https://skill.sen-ui.com/icons/) · [Request an icon](https://github.com/geryenkohawsen/sen-ui-skill-icons/issues) · [Attribution](#attribution)

<a href="https://skill.sen-ui.com/icons/">
  <img src="./public/icons/react.svg" width="48" height="48" alt="React">
  <img src="./public/icons/python.svg" width="48" height="48" alt="Python">
  <img src="./public/icons/typescript.svg" width="48" height="48" alt="TypeScript">
  <img src="./public/icons/docker.svg" width="48" height="48" alt="Docker">
  <img src="./public/icons/magento-color.svg" width="48" height="48" alt="Magento">
</a>

## Use the gallery

1. Search by name or filter by category in the [gallery](https://skill.sen-ui.com/icons/).
2. Click an icon preview to copy the SVG URL for that variant.
3. Paste the URL into your README or portfolio using one of the examples below.

## Example

Paste this into a GitHub README to display a 48 px React icon.

```html
<img src="https://skill.sen-ui.com/icons/react.svg" width="48" height="48" alt="React">
```

For Markdown, this version displays the icon and links it to the gallery.

```markdown
[![React](https://skill.sen-ui.com/icons/react.svg)](https://skill.sen-ui.com/icons/)
```

## Icon variants

| Variant | URL path | Magento example |
|---|---|---|
| Default, usually dark | `/icons/{slug}.svg` | [Default SVG](https://skill.sen-ui.com/icons/magento.svg) |
| Light, when available | `/icons/{slug}-light.svg` | [Light SVG](https://skill.sen-ui.com/icons/magento-light.svg) |
| Brand color, when available | `/icons/{slug}-color.svg` | [Brand color SVG](https://skill.sen-ui.com/icons/magento-color.svg) |

## Attribution

See the [attribution README](docs/attribution/README.md) for icon sources, license notices, and trademark credits.

## Contribute

Request an icon or report a problem through [GitHub Issues](https://github.com/geryenkohawsen/sen-ui-skill-icons/issues). For SVG and logo sourcing conventions, see [AGENTS.md](AGENTS.md).

To contribute a change, fork the repo, test it locally, and open a pull request against `main`. You can complete this workflow without a Cloudflare account.

### Preview a logo

Put a symbol-only SVG in `public/work/`. After `npm ci`, run this from the project directory.

```sh
npm run icon:add
```

Enter the SVG filename (with or without `.svg`) and a background hex color. The command prints the padding and saves the centered, proportionally scaled 256 × 256 badge in `public/review/`. For example, `Example_Tool.svg` with `#242938` produces `public/review/example-tool-242938.svg`. Try another color to create another preview.

Use a viewBox or pixel dimensions, outline any text, and use presentation attributes for styling. The production build excludes `public/work/` and `public/review/`. After reviewing a badge, record the source, license or permission, attribution, and trademark terms, then follow the [icon contribution workflow](AGENTS.md#add-an-icon) to add it to the gallery.

## Local development

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Build and preview the static site on your machine with Wrangler.

```sh
npm run lint
npm run build
npx wrangler dev
```

Open `/icons/react.svg` on the URL printed by Wrangler to check the standalone SVG response.

## Hosting

Wrangler serves `dist/` as Workers Static Assets. Stable icon URLs use [Cloudflare’s default browser revalidation](https://developers.cloudflare.com/workers/static-assets/headers/) so clients can pick up revised SVGs.

The project owner manages production deployment through Cloudflare. When changes land on `main`, Cloudflare Workers Builds publishes the new build to [skill.sen-ui.com](https://skill.sen-ui.com/).
