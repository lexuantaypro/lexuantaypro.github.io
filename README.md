# Le Xuan Tay — CV website

One-page CV that keeps the look of the FolioOS Framer template, with the content replaced.
Static files only, no build step. Live at https://lexuantaypro.github.io/

## Layout

```
index.html               the page. FolioOS server-rendered markup + CSS (Framer runtime removed), new content
assets/css/overrides.css forces the final state of Framer appear-animations; pill label stacking
assets/js/main.js        what the Framer runtime did: sticky pill, FAQ accordion, typing, counters, ASCII portrait
assets/img/favicon.svg
robots.txt, .nojekyll
_template/FolioOS.html   original export, local-only (git-ignored), visual reference
```

`index.html` is large because it carries the template's inline CSS. Edit text directly in it; search for the
string you want to change (each section appears 3 times, one per breakpoint: desktop, tablet, phone, so
replace every copy).

Content source: `../LeXuanTay_CV.md` (outside this repo). Phone, birthdate and residence are intentionally **not** published.

## Run locally

```sh
python3 -m http.server 8000   # then open http://localhost:8000
```

## Deploy

Served by GitHub Pages from `main` / root. `git push` and the site updates in about a minute.
