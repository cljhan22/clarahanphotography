# Development notes

SvelteKit version of `clarahanphotography.com`. Every page is prerendered to static HTML.

## Commands

Requires Node 22.17 or newer.

```bash
npm install
npm run dev       # local development at http://localhost:5173
npm run check     # type-check
npm run build     # static site in build/
npm run preview   # serve the build locally
```

## Where things live

- `src/routes/`: one folder per page. Page text is in `+page.svelte`; titles, descriptions and structured data are in `seo.ts`.
- `src/routes/[couple]/`: shared template for the couple galleries.
- `src/lib/data/couples/`: photos, captions and SEO for each couple.
- `src/lib/data/site.ts`: navigation links, email, Instagram.
- `src/lib/components/`: header, footer, slideshow, closing banner, masonry, lightbox, tabs.
- `src/lib/styles/`: site stylesheet and font declarations.
- `static/`: images, fonts, `robots.txt`, `sitemap.xml`.
- `src/routes/wall.ts`: the homepage photo wall, in order, with each photo's crop.
- `archive/`: sections taken off the site, with steps for putting them back.

## Adding a couple gallery

1. Put the photos in `static/assets/images/couples/`.
2. Copy a file in `src/lib/data/couples/`, edit it, and register it in `index.ts`.
3. Link to it from the portfolio page and add it to `static/sitemap.xml`.

## Search

Each page's title and description are in its `seo.ts` (couples: in their data file). Write each photo's `alt` as what the photo shows, with the couple, campus or place when known. Update `lastmod` in `static/sitemap.xml` after a real change.

## Photos

Put full-quality photos (about 1200px wide or larger) in `static/assets/images/`. Smaller copies are made automatically by `scripts/optimize-images.js`, and each visitor downloads the size that fits their screen. The fullscreen viewer always shows the original.

## Contact form

Inquiries are emailed through [Web3Forms](https://web3forms.com). The access key is in `src/routes/contact/send-inquiry.ts`; it is meant to be public. To change which inbox receives inquiries, create a new key with that address and replace it there.

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/deploy.yml`). In the repository settings, Pages > Source must be set to "GitHub Actions".

## Website editor

Double-click `Edit Website.command`, or run `npm run edit`. It opens the site at `/editor/` in the
development server, where text and photos are edited in place and things are dragged around.

- `editor/plugin.js` is a Vite plugin with `apply: 'serve'`, so the editor is never in the built site.
- `editor/source.js` writes edits straight into the Svelte and data files under `src/`.
- New photos are saved in `static/assets/images/uploads/`.
- Upload photos puts a batch from Finder in the library, or straight into a gallery (`galleries` in
  `editor/source.js`). Uploads that aren't used on the site are left out when publishing.
- Delete edits the page's source, so Undo can restore it. Text in shared components can't be deleted.
- Dragged positions are saved in `src/lib/styles/moves.css`, separately for computer and phone, and
  matched to elements by their `data-move` attribute.
- Publish type-checks the site, commits `src/` and `static/`, and pushes to `main`.
