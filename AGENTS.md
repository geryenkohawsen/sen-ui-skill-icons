# Skill Icons

Sen UI's Skill Icons: a static SVG icon library at https://skill.sen-ui.com. The icons are for any developer project (websites, apps, docs, portfolios, READMEs), so never describe them as README-only. The landing page is `index.html`. The gallery at `/icons/` is `icons/index.html` plus the React app in `src/`. The build renders that app into the page's HTML (`src/prerender.tsx`) so crawlers can read every icon name, so its first render must not depend on the browser. The FAQ at `/faq/` is `faq/index.html`. All pages share the HTML in `src/partials/` (included at build time by `vite.config.ts`) and the script `src/page.ts`.

## Guardrails

- **Published URLs are permanent.** People embed `https://skill.sen-ui.com/icons/{slug}.svg` in READMEs. Keep every existing slug, the gallery page at `/icons/`, and the Worker name in `wrangler.jsonc`.
- **Pushing to `main` deploys to production.** Get the user's approval before each push or deploy.
- **Stay static and $0/month** on Cloudflare Workers Static Assets: everything is built to `dist/`, with no Worker code, SSR, backend, database, object storage, or dynamic image generation.
- Check current Cloudflare documentation before changing routing, caching, or deployment settings.

## Conventions

- Prefer semantic HTML, native browser features, and existing dependencies.
- The title is "Skill Icons". In descriptions and page titles, use "Sen UI's Skill Icons". Write the brand as "Sen UI".
- In the HTML pages, write `{{iconCount}}` instead of a number like "270+". The build fills it in from the catalog.
- Use root-relative paths for site assets. Unknown URLs return a real 404.
- If you add pages for individual icons, generate them as HTML at build time with unique titles and descriptions, and keep the SVG URLs unchanged.

## Add an icon

Dark is the default variant (`{slug}.svg`). The light variant is `{slug}-light.svg`. For each new icon, check whether a brand color or gradient can serve as the badge background. Add a third variant (`{slug}-color.svg`) when a contrasting mark remains clear at 48 px.

A brand-color badge always has a `-color` URL, even when it is the only variant, such as `typescript`. Until a dark badge exists, publish the same file as `{slug}.svg` too, and set `hasColor: true` and `defaultIsColor: true` in `src/icons.ts`. When you add the dark badge, replace `{slug}.svg` and remove `defaultIsColor`.

1. **Source the logo.** Get the official vector and note where it came from, its license, and its trademark owner. Leave any of these you cannot confirm out of the credit and tell the user.
2. **Pick the slug.** Use lowercase letters and digits only, such as `discordpy` or `thunderclient`. `-light` and `-color` are the only suffixes. Search `src/icons.ts` first, including `aliases`, in case the icon exists.
3. **Prepare the symbol.** Save the logo without its background as `public/work/{slug}.svg`. Strip unneeded metadata (such as XML/DOCTYPE prologs, `<title>`, `role`, `class`, editor namespaces, and inline `style=` attributes) and use presentation attributes. Replace `<filter>` blurs with pure-vector gradients if needed. The README section "Preview a logo" lists what the SVG may contain.
4. **Generate each variant.** The command prompts for a filename and a background, so pipe both in:

   ```sh
   printf '{slug}\n242938\n' | npm run icon:add   # dark
   printf '{slug}\nF4F2ED\n' | npm run icon:add   # light
   ```

   If the symbol is hard to see on one background, recolor it in `public/work/{slug}.svg` before that run, within the brand's rules. On the dark badge, when the logo uses a brand color, fill every knockout inside that color with white so the dark background does not show through: a bolt (`fastapi`), a leaf (`spring`), a letter or word (`shopify`, `zapier`), eyes, dots, or seeds (`platformio`, `gherkin`), including knockouts that reach the edge of the shape (`todoist`) and seeds or details the logo paints in a dark color. Openings in the logo's own letters and line art, such as `golang` and `react`, and single-color white or black logos stay unfilled. A logo with its own brand background, such as Docker, uses that color and needs no light variant. For a `-color` variant, use a white symbol by default. If white is hard to see at 48 px, choose a contrasting symbol color. The command will not overwrite a preview, so move the old one aside to regenerate it.
5. **Look at each preview** in `public/review/` as a rendered image. It is ready when the logo is complete, centered, and clear at 48px.
6. **Publish the files.** Copy the previews to `public/icons/{slug}.svg`, `public/icons/{slug}-light.svg`, and (if created) `public/icons/{slug}-color.svg`.
7. **Register it.** Add `{ slug, name, hasLight: true, hasColor: true, aliases }` to the best-fitting category in `src/icons.ts`. Omit `hasLight` without a light variant, `hasColor` without a color variant, and `aliases` unless people search by another name.
8. **List it in the README.** Run `npm run icon:list` to rebuild the [All icons](README.md#all-icons) section from `src/icons.ts`, and commit the README with the icon. Do this for every new, renamed, or removed catalog entry, and never edit that section by hand. `npm run lint` fails when it is out of date.
9. **Credit it.** Add an entry to the [attribution README](docs/attribution/README.md), in alphabetical order, with the details from step 1. Write the slug in backticks, such as `{slug}`.
10. **Check files, catalog, and credits.** Run `npm run build`. It fails if a registered SVG is missing, a public SVG is unregistered, or an icon has no credit.

`public/work/` and `public/review/` are local scratch folders. Stage icon files by name so these stay out of commits.

## Before handing off

- Run `npm run lint` and `npm run build`.
- If paths, routing, or assets changed, run `npx wrangler dev` and request the affected URLs, including one that should be a 404.
- After an approved push, wait for the new build, then request the changed URLs on `https://skill.sen-ui.com`. A new file can return a 404 for a few seconds while the deploy spreads, so retry before investigating.
