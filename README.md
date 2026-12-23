# Zhe Chen — Portfolio

Personal UX portfolio site, built with plain HTML / CSS / JavaScript and hosted on GitHub Pages (branch deploy).

**Live:** https://galacz.github.io/

## Structure

```
/               # page entries (served at site root)
├── index.html      homepage
├── work.html       projects list (placeholder)
├── about.html      about (placeholder)
├── contact.html    contact (placeholder)
├── 404.html        custom 404
├── css/            stylesheets
├── js/             scripts (main.js: nav & scroll reveal, intro.js: chaos-to-order entrance)
├── assets/img/     images
├── assets/fonts/   self-hosted fonts (optional)
└── downloads/      resume PDF and other files
```

## Development

No build step. Open the files directly or serve the folder locally, e.g.:

```
python -m http.server 4173
```

Pushing to `main` automatically redeploys the site (Settings → Pages → Deploy from branch).

## Notes

- `.nojekyll` disables Jekyll processing on GitHub Pages.
- Animations respect `prefers-reduced-motion`.
