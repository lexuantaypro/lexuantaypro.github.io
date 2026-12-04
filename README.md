# Le Xuan Tay — CV website

Static one-page CV. Plain HTML/CSS/JS, no framework, no build step.

Live URL: https://lexuantaypro.github.io/

## Layout

```
index.html            page content (single page, anchor navigation)
assets/css/style.css  all styles (light/dark via prefers-color-scheme)
assets/js/main.js     scroll-reveal + footer year
assets/img/           favicon
robots.txt            allow crawlers
.nojekyll             tell GitHub Pages to serve files as-is
_template/FolioOS.html  original Framer template, local-only (git-ignored), design reference
```

Source of truth for content: `../LeXuanTay_CV.md` (outside this repo).
Phone, birthdate and residence are intentionally **not** published.

## Run locally

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploy to GitHub Pages

The repo must be named `lexuantaypro.github.io` (user site) and served from the `main` branch, root folder.

```sh
git init -b main
git add .
git commit -m "Initial CV site"
gh repo create lexuantaypro.github.io --public --source=. --push
```

Then Settings → Pages → Source: "Deploy from a branch" → `main` / `/ (root)`.
The site is live at https://lexuantaypro.github.io/ within a minute or two.
