# Clara Han Photography — Local Reproduction

A clean, purely local HTML5, CSS3, and vanilla JavaScript reproduction of `clarahanphotography.com`. All 141 images and 18 web font files (`Cormorant Garamond`, `Amiri`, and `DM Sans`) are stored locally with zero external runtime CDN dependencies.

## Running Locally

Option 1 — Local static server (recommended):

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

Option 2 — Open directly from disk:

Open `index.html` directly in any modern browser. All internal navigation and asset references use relative paths so the site works offline via both HTTP and `file://`.

## Structure

- `index.html` — Home page
- `about/index.html` — About page (travel collage, 3-tab bio switcher, portfolio preview)
- `services/index.html` — Services page (collections, next steps, 3-step process)
- `portfolio/index.html` — Portfolio page (featured stories, Graduates/Couples tabbed masonry galleries + lightbox)
- `blogs/index.html` — Blog hub page featuring Bay Area engagement stories and California location guides
- `blogs/mordecai-jessica-mori-point-engagement/index.html` — Full Mori Point, Pacifica engagement session story + neighborhood parking & trail walk guide
- `contact/index.html` — Contact page (3 inquiry tabs + local validation & confirmation state)
- `mordecai-jessica/index.html`, `anna-adam/index.html`, `steve-nikki/index.html`, `rebecca-william/index.html` — Couple gallery pages with 3-column masonry + lightbox
- `sitemap.xml`, `robots.txt` — XML sitemap (with image entries) and crawler directives for search engine indexing
- `css/fonts.css`, `css/styles.css` — Local `@font-face` declarations and responsive stylesheet
- `js/site.js` — Header navigation, mobile pop-out menu, crossfading slideshows, tabs, lightbox, scroll parallax, and inquiry form handling
- `assets/images/` & `assets/fonts/` — Local offline image and font assets
# clarahanphotography
# clarahanphotography
# clarahanphotography
# clarahanphotography
# clarahanphotography
# clarahanphotography
# clarahanphotography
# clarahanphotography
