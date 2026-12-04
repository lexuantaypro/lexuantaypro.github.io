/* Behaviour that the Framer runtime used to provide: sticky pill, FAQ accordion,
   terminal typing, counters and anchor scrolling. Vanilla JS, no dependencies. */
(() => {
  'use strict';
  const EMAIL = 'lexuantaypro@gmail.com';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const shown = (e) => e.getClientRects().length > 0;
  const textOf = (e) => e.textContent.trim().toLowerCase();
  const leaf = (txt) => $$('p, div, span').filter((e) => !e.children.length && textOf(e) === txt.toLowerCase() && shown(e));

  /* ---------- sections (the eyebrow text identifies each one) ---------- */
  const SECTIONS = [
    { key: 'top',      label: 0 },
    { key: 'projects', label: 1, text: 'selected work',  nav: 'projects' },
    { key: 'why',      label: 2, text: 'why me?',        nav: 'why me' },
    { key: 'about',    label: 3, text: 'who am i',       nav: 'about & contact' },
    { key: 'toolkit',  label: 4, text: 'the toolkit',    nav: 'skills' },
    { key: 'faq',      label: 5, text: 'before you ask', nav: 'faq' },
    { key: 'contact',  label: 6, text: 'the last commit' },
  ];
  const posOf = (s) => {
    if (!s.text) return 0;
    const el = leaf(s.text)[0];
    return el ? el.getBoundingClientRect().top + scrollY - 140 : Infinity;
  };
  const scrollToKey = (key) => {
    const s = SECTIONS.find((x) => x.key === key);
    if (s) scrollTo({ top: Math.max(0, posOf(s)), behavior: reduced ? 'auto' : 'smooth' });
  };

  /* ---------- sticky pill ---------- */
  const pill = document.querySelector('[data-framer-name="Collapsed"]');
  if (pill) {
    const inner = pill.children[0];
    const labels = $$('[data-framer-name="Hero"] > div', inner);
    const ring = $$('svg circle', inner)[1];
    const num = ring && ring.closest('svg').nextElementSibling;
    const parts = ['Menu Links', 'Divider', 'Social Media Links'].map((n) => inner.querySelector(`[data-framer-name="${n}"]`));
    const CLOSED = 'framer-v-usuavz', OPEN = 'framer-v-67h887';
    const setOpen = (open) => {
      pill.classList.toggle(CLOSED, !open);
      pill.classList.toggle(OPEN, open);
      parts.forEach((p) => {
        if (!p) return;
        p.style.transition = 'opacity .25s ease, filter .25s ease';
        p.style.opacity = open ? '1' : '0';
        p.style.filter = p.style.webkitFilter = open ? 'blur(0px)' : 'blur(4px)';
        p.style.pointerEvents = open ? 'auto' : 'none';
      });
      pill.setAttribute('aria-expanded', String(open));
    };
    setOpen(false);
    pill.setAttribute('role', 'button');
    pill.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (a) {
        const item = SECTIONS.find((s) => s.nav === textOf(a));
        if (item) { e.preventDefault(); scrollToKey(item.key); setOpen(false); }
        return;
      }
      setOpen(!pill.classList.contains(OPEN));
    });
    document.addEventListener('click', (e) => { if (!pill.contains(e.target)) setOpen(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

    let tick = false;
    const update = () => {
      tick = false;
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const p = Math.min(1, Math.max(0, scrollY / max));
      if (ring) ring.style.strokeDashoffset = String(84.8 * (1 - p));
      if (num) num.textContent = String(Math.round(p * 100));
      let cur = SECTIONS[0];
      for (const s of SECTIONS) if (posOf(s) <= scrollY + innerHeight * 0.45) cur = s;
      if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) cur = SECTIONS[SECTIONS.length - 1];
      labels.forEach((l, i) => {
        const on = i === cur.label;
        l.classList.toggle('on', on);
        l.style.top = '50%';
        l.style.bottom = 'auto';
        l.style.transition = 'opacity .3s ease, filter .3s ease';
        l.style.transform = 'translateY(-50%)';
        l.style.opacity = on ? '1' : '0';
        l.style.filter = l.style.webkitFilter = on ? 'blur(0px)' : 'blur(4px)';
      });
    };
    const onScroll = () => { if (!tick) { tick = true; requestAnimationFrame(update); } };
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    update();
  }

  /* ---------- in-page links ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const key = a.getAttribute('href').slice(1);
    if (SECTIONS.some((s) => s.key === key)) { e.preventDefault(); scrollToKey(key); }
  });
  $$('a').forEach((a) => {
    const t = textOf(a);
    if (t.includes('say hello') || t.includes('email me')) a.setAttribute('href', 'mailto:' + EMAIL);
    if (t === 'back to top') { a.setAttribute('href', '#top'); }
    if (/^hand-built/.test(t) || /^©/.test(t)) a.removeAttribute('href');
  });

  /* ---------- FAQ accordion ---------- */
  const items = $$('[data-framer-name="Question Closed"]');
  const setFaq = (item, open) => {
    const content = item.querySelector('[data-framer-name="Content"]');
    const ans = content && content.children[1];
    const plus = item.querySelector('[data-framer-name="Plus"]');
    if (!ans) return;
    ans.style.transition = 'opacity .3s ease, filter .3s ease';
    ans.style.position = open ? 'relative' : '';
    ans.style.top = open ? 'auto' : '';
    ans.style.bottom = open ? 'auto' : '';
    ans.style.marginTop = open ? '8px' : '';
    ans.style.opacity = open ? '1' : '0';
    ans.style.filter = ans.style.webkitFilter = open ? 'blur(0px)' : 'blur(8px)';
    if (plus) { plus.style.transition = 'transform .3s ease'; plus.style.transform = open ? 'rotate(45deg)' : 'none'; }
    item.setAttribute('aria-expanded', String(open));
  };
  items.forEach((item) => {
    const q = item.querySelector('[data-framer-name="Question"]');
    item.style.cursor = 'pointer';
    item.setAttribute('role', 'button');
    item.setAttribute('aria-expanded', 'false');
    q.addEventListener('click', () => {
      const open = item.getAttribute('aria-expanded') !== 'true';
      items.forEach((o) => { if (o !== item && shown(o) === shown(item)) setFaq(o, false); });
      setFaq(item, open);
    });
  });

  /* ---------- counters ---------- */
  const counters = $$('[data-code-component-plugin-id="api"] > div').filter((d) => /^\d+\s*\+$/.test(d.textContent.trim()));
  const countIO = 'IntersectionObserver' in window && new IntersectionObserver((es) => {
    es.forEach((en) => {
      if (!en.isIntersecting) return;
      countIO.unobserve(en.target);
      const d = en.target, to = parseInt(d.dataset.to, 10);
      if (reduced) return;
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 1200), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
        d.firstChild.textContent = String(v);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.2 });
  if (countIO) counters.forEach((c) => { c.dataset.to = String(parseInt(c.textContent, 10)); if (!reduced) c.firstChild.textContent = '0'; countIO.observe(c); });

  /* ---------- terminal "compose": opens the mail client ---------- */
  const mail = () => { location.href = 'mailto:' + EMAIL; };
  leaf('click here').forEach((p) => { p.style.cursor = 'pointer'; p.addEventListener('click', mail); });
  addEventListener('keydown', (e) => {
    if (e.key.toLowerCase() !== 'c' || e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return;
    const ui = $$('[data-framer-name="User Info"]').find(shown);
    if (!ui) return;
    const r = ui.getBoundingClientRect();
    if (r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4) mail();
  });

  /* ---------- terminal portrait: ASCII monogram painted on the template's canvas ---------- */
  $$('[data-framer-name="User Info"] canvas').forEach((cv) => {
    if (cv.style.display === 'none') return;
    const box = cv.parentElement.getBoundingClientRect();
    if (!box.width) return;
    const dpr = Math.min(2, devicePixelRatio || 1), S = Math.round(box.width * dpr);
    cv.width = cv.height = S;
    const mask = document.createElement('canvas');
    mask.width = mask.height = 60;
    const m = mask.getContext('2d');
    m.fillStyle = '#000'; m.fillRect(0, 0, 60, 60);
    m.fillStyle = '#fff'; m.font = '700 40px Sora, Poppins, Arial, sans-serif';
    m.textAlign = 'center'; m.textBaseline = 'middle'; m.fillText('LT', 30, 32);
    const px = m.getImageData(0, 0, 60, 60).data;
    const c = cv.getContext('2d'), cell = S / 60, chars = '01<>/{}#+=';
    c.fillStyle = '#022c22'; c.fillRect(0, 0, S, S);
    c.font = `${Math.round(cell * 1.5)}px "Geist Mono", monospace`;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let y = 0; y < 60; y++) for (let x = 0; x < 60; x++) {
      const on = px[(y * 60 + x) * 4] > 128, k = (x * 7 + y * 13) % chars.length;
      c.fillStyle = on ? '#34d399' : `rgba(16,185,129,${0.12 + ((x + y) % 5) * 0.03})`;
      c.fillText(chars[k], (x + 0.5) * cell, (y + 0.5) * cell);
    }
  });

  /* ---------- terminal typing ---------- */
  const spans = $$('.tp');
  const groups = new Map();
  spans.forEach((s) => { const g = s.parentElement; (groups.get(g) || groups.set(g, []).get(g)).push(s); });
  groups.forEach((list, host) => {
    const full = list.map((s) => s.textContent);
    const brew = host.parentElement.querySelector('.brew');
    const type = () => {
      list.forEach((s) => (s.textContent = ''));
      const total = full.reduce((n, t) => n + t.length, 0);
      const t0 = performance.now();
      let n = 0;
      const step = (t) => {
        n = Math.min(total, Math.floor((t - t0) / 14));
        let left = n;
        list.forEach((s, i) => { const take = Math.max(0, Math.min(full[i].length, left)); s.textContent = full[i].slice(0, take); left -= take; });
        const secs = ((t - t0) / 1000).toFixed(1);
        if (brew) brew.textContent = n < total ? `brewing… ${secs}s` : `brewed for ${secs}s`;
        if (n < total) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if (reduced || !('IntersectionObserver' in window)) return;
    list.forEach((s) => (s.textContent = ''));
    if (brew) brew.textContent = 'brewing… 0.0s';
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); type(); }
    }, { threshold: 0.4 });
    io.observe(host);
  });
})();
