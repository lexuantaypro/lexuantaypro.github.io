# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

Personal CV site for Le Xuan Tay (Tech Lead, .NET & microservices), deployed on GitHub Pages at https://lexuantaypro.github.io/ (user site: repo `lexuantaypro/lexuantaypro.github.io`, branch `main`, root folder).

It is a hand-written static one-pager: plain HTML/CSS/JS, no framework, no build, no package.json, no tests.

```
index.html              all page content (anchor-navigated sections)
assets/css/style.css    styles; light/dark via prefers-color-scheme; CSS variables at top
assets/js/main.js       scroll-reveal (adds .in to .reveal) + footer year
assets/img/favicon.svg
robots.txt, .nojekyll
_template/FolioOS.html  original Framer export; local-only (git-ignored) design reference; never edit or link to it
```

## Commands

- Preview: `python3 -m http.server 8000` in the repo root, then open http://localhost:8000
- Deploy: `git push` to `main`; GitHub Pages republishes in ~1 minute.

## Conventions and gotchas

- Content source of truth is `/Users/lexuantay/MY CV/LeXuanTay_CV.md` (outside this repo). Do not invent CV facts.
- **Privacy:** phone, birthdate, marital status and home-town residence are deliberately not published. Only the Gmail address and "Ho Chi Minh City" appear. Do not add the role-targeted CV PDFs to the site without checking whether they contain those fields.
- `.reveal` elements are hidden only when JS has added `.js` to `<html>`, so the page stays readable without JS.
- Scope timeline selectors with `>` (`.timeline > li`): nested bullet lists inside `.what` are also `li`.
- Fonts load from Google Fonts; everything else is self-contained.
