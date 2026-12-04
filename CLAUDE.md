# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project state

Personal CV site for Le Xuan Tay (Tech Lead, .NET & microservices), live at https://lexuantaypro.github.io/
(repo `lexuantaypro/lexuantaypro.github.io`, branch `main`, root folder, GitHub Pages).

The owner's requirement: look **identical to the FolioOS Framer template**, only the information differs.
So `index.html` is the template's server-rendered HTML + inline CSS with the Framer scripts removed and the
text/images replaced. It is not hand-written. No build, no package.json, no tests.

```
index.html               template markup + CSS, new content (three breakpoint copies of every section)
assets/css/overrides.css static replacements for Framer appear-animations
assets/js/main.js        re-implements the runtime: sticky pill (label per section, progress ring, menu),
                         hero/footer waves (the template's own WebGL2 "Mesh" shader, capped at dpr 1 and ~30 fps for speed; uniforms read from `shared-lib.*.mjs`) + font/colour picker, FAQ accordion, terminal typing, counters, ASCII "LT" portrait on the template canvas
_template/FolioOS.html   original export; local-only (git-ignored) reference; never edit or link to it
```

## Commands

- Preview: `python3 -m http.server 8000` in the repo root. Browsers cache `main.js`; hard-reload after edits.
- Deploy: `git push` to `main`.

## Conventions and gotchas

- Content source of truth: `/Users/lexuantay/MY CV/LeXuanTay_CV.md` (outside this repo). Do not invent CV facts:
  no testimonials, ratings, client counts or prices (the template had them; they were replaced with CV facts).
- **Privacy:** phone, birthdate, marital status and home-town residence are not published. Only the Gmail address,
  "Ho Chi Minh City" and the GitHub profile appear. Do not add the role-targeted CV PDFs without checking them.
- All template photos and app mockups belong to the template author and were replaced (monogram "LT", SVG panels,
  tech chips). If the owner supplies a photo, swap the `data:image/svg+xml` avatar `src`s in `index.html`.
- Text edits in `index.html`: every string exists once per breakpoint (desktop/tablet/phone); replace all copies.
- Framer inline styles set `opacity:0`/blur and absolute `top`/`bottom` on animated elements; when toggling state in
  JS, also reset `top`, `bottom` and `filter` (see the pill labels and FAQ answers in `main.js`).
- Re-implemented in `main.js`: hero wave canvas, font/colour picker (swaps Framer variant classes), pill (letter-by-letter
  label blur-in, wider contact state with email/GitHub buttons on the last section), hero portrait pop-in, FAQ, halftone portrait
  (template "Halftone Generator" params) built from `assets/img/avatar.jpg`. The phone terminal layout is a runtime variant in the template (not in SSR); `overrides.css` approximates it.
  The terminal bio is typed on scroll-in (60 cps, 100 on phone) and the /compose panel (key C / "click here" / Esc / overlay / close icon)
  is the template's own Contact Form DOM, slid in via a `compose-open` class; submit opens `mailto:` (no backend).

## Where the effects come from

Browser observation (Playwright) misses exact values; the template's own component modules have them. The live demo
`https://portfolios-template.framer.website` serves its code as `*.mjs` (listed as `modulepreload` links in its HTML).
Download them into a scratch folder and read them as text (never execute): variants such as `"<id>-hover":{rotate:13}`,
springs `{bounce:.2,duration:.55,delay:.08}`, tweens `ease:[.16,1,.3,1]`. Used so far: the Work card hover (module with
`framer-mBrhK`), FAQ (`Ekh10hmDF`), large button (`uHdQSRRnI`), font/colour picker, pill menu. `overrides.css` holds the
hover CSS, `main.js` toggles the `hover` class on Work cards, marks `.fx-btn`, and animates FAQ heights.

- "Proven track record" dock (template custom component `dc`): `main.js` re-implements the macOS-style magnification (falloff 120px, max 1.6, spring mass .08/stiffness 480) and click-to-switch quote card using CV facts per chip (no invented testimonials). Spring needs >=32 substeps/frame or it diverges.
- Quality card images (component `Image` Left/Center/Right: hover scale 1.04, rotate -4/0/4) also zoom on touch press/slide (`.th` class from `main.js`); Iterations tabs (`Myh3X`) hover fill; FAQ rows rise in with a stagger and get hover/press feedback (the latter is not in the template, added for consistency). Dock magnifies on touch drag too (template disables it on touch).
- Work card front panels hold original animated SVG mock UIs (SMIL loops: saga progress, ETL jobs, card issuing, kiosk) with no invented figures; the Digital Core one embeds the Thought Machine logo (trademark of Thought Machine, used only to name the platform the owner worked on; source URL given by the owner) drawn from the CV's project facts, no real screenshots and no numbers beyond the CV. Generator lived in the session scratchpad; edit the data URIs in `index.html` directly. The two fan-out cards behind each front panel use CC0 / public-domain photos from Wikimedia Commons (`assets/img/work/`, credits in `CREDITS.md`). Only CC0/PD images; no Pinterest (copyright).
- Quality card ("Reliable by design") images are animated SVG dashboards (health monitor, tests release gate, CI/CD log) replacing the flow sketch; same loop style as the Work panels, no invented figures.
- "One clear role" card: the static Tech Lead block is an animated SVG roadmap (Eximbank 2019 → ACB 2021 → HDBank 2024 → Tech Lead / Vault Core → next: Dept. Head, from the CV's recommendation). The Say Hello button below stays live.
- Stat card "9,000+ production users served" (CV: Card module on a production system for 9,000+ users); counters accept thousands separators. Dock: 7 avatars (Java, Spring Boot added; sized to the card width), idle autoplay (bulge + quote advance every 3.6s while in view). Gotcha: the SSR buttons carry an inline `transform: scale(1/2.4)`; JS must clear it (`transform:none`) because it drives `scale` itself, and `will-change`/`backface-visibility` on them caused a raster glitch in Chromium.
- "One Stack, Proven Daily" card: SVG orbit (all chips rotate rigidly, upright) fills the empty middle; avatar stack bobs (CSS). Plan tier chips now include Java and Spring Boot.
- Tech Lead card team size: "5–10+ engineers led, ready for more": shimmering digits, pulsing glowing "+" (owner asked for room beyond 5-10; the CV states 5-10), count-up on view. If the CV is tightened, drop the "+".
