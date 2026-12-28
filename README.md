# Personal Portfolio Site

Plain HTML / CSS / JavaScript, no build step. Hosted on GitHub Pages from the `main` branch.

**Live:** https://galacz.github.io/

## Structure

```
index.html              homepage
404.html                custom 404 (must stay at root)
pages/
├── work.html           projects
├── about.html          about
├── contact.html        contact + design fortune draw
└── projects/
    └── work-log.html   single-project detail page
css/style.css           the only stylesheet (~2200 lines)
js/
├── main.js             mobile nav, scroll reveal — loaded on every page
├── intro.js            homepage chaos-to-order entrance
├── contact.js          form validation, then opens the visitor's mail client
├── fortune.js          fortune draw widget on the contact page
├── cube-trail.js       iso cube trail overlay on the contact form card
└── build-show.js       Work page "Replay the build" cursor show (opt-in button)
assets/icons/           skill/tool icons
downloads/              empty for now (resume PDF goes here)
```

## Editing

- **Bump the cache version after touching CSS or JS.** Every HTML file links assets with a `?v=N` query string (`style.css?v=33`, `main.js?v=15`). GitHub Pages caches aggressively, so without a bump you will keep seeing the old file. The version has to be updated in all six HTML files.
- **Watch the relative path depth.** Root pages use `css/…` and `js/…`, `pages/*.html` use `../`, `pages/projects/*.html` use `../../`.
- **Fonts** come from Google Fonts (Schibsted Grotesk, Inter) — `assets/fonts/` is unused.
- **New project page:** copy `pages/projects/work-log.html`, then add a card linking to it in `pages/work.html`.
- Animations check `prefers-reduced-motion` in both CSS and JS; keep that when adding new motion.
