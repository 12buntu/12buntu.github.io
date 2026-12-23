# 12buntu.github.io

Personal portfolio site, built with [Astro](https://astro.build) and deployed to GitHub Pages.

## Develop

```sh
npm install
npm run dev       # http://localhost:4321 (shows drafts)
npm run build     # type-check + build to dist/
npm run preview   # serve the production build
```

## Add a project

1. Copy `src/content/projects/_template.md` to `src/content/projects/<slug>.md`.
2. Fill in the frontmatter (validated by the schema in `src/content.config.ts`) and write the page.
3. Put images next to the file and reference them with a relative path (`cover: ./<slug>/cover.jpg`).
   To let readers enlarge an image, wrap it in `<figure class="zoom">` (see `medusa.md`).
4. Set `draft: false` to publish. `featured: true` puts it on the home page.

Interactive demos: add `@astrojs/mdx` (`npx astro add mdx`) to embed components in a project page, or
add a framework integration (`npx astro add react`, `svelte`, ...) and hydrate islands with `client:visible`.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml` (the official `withastro/action`).
Repository Settings → Pages → Source must be set to **GitHub Actions**.

The previous Hugo site is preserved in git history (commit `5937a34`).
