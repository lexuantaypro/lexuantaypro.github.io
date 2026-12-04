/* Behaviour that the Framer runtime used to provide: sticky pill, FAQ accordion,
   terminal typing, counters and anchor scrolling. Vanilla JS, no dependencies. */
(() => {
  'use strict';
  const EMAIL = 'lexuantaypro@gmail.com';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const $ = (s, r = document) => r.querySelector(s);
  const shown = (e) => e.getClientRects().length > 0;
  const textOf = (e) => e.textContent.trim().toLowerCase();
  const leaf = (txt) => $$('p, div, span, h1, h2, h3').filter((e) => !e.children.length && textOf(e) === txt.toLowerCase() && shown(e));

  /* ---------- spring easing: the template uses springs (bounce .2, ~.5s); CSS gets them as linear() ---------- */
  const springEase = (bounce) => {
    const z = 1 - bounce, w = 5 / z, wd = w * Math.sqrt(1 - z * z), pts = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28 * 1.0 * (1 / 1);
      const x = 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
      pts.push(+x.toFixed(4));
    }
    pts[pts.length - 1] = 1;
    return `linear(${pts.join(', ')})`;
  };
  if (window.CSS && CSS.supports('transition-timing-function', 'linear(0, 1)')) {
    document.documentElement.style.setProperty('--sp', springEase(0.2));
  }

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
      if (pill.classList.contains('cta')) return;
      setOpen(!pill.classList.contains(OPEN));
    });
    document.addEventListener('click', (e) => { if (!pill.contains(e.target)) setOpen(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

    /* label text is split into letters so a new label blurs in letter by letter, like the template */
    labels.forEach((l) => {
      const p = l.querySelector('p');
      if (!p || p.children.length > 1) return;
      const txt = p.textContent.trim();
      p.textContent = '';
      txt.split(' ').forEach((w, wi) => {
        if (wi) p.appendChild(document.createTextNode(' '));
        const word = document.createElement('span');
        word.style.whiteSpace = 'nowrap';
        [...w].forEach((ch) => {
          const s = document.createElement('span');
          s.textContent = ch;
          s.className = 'ch';
          s.style.display = 'inline-block';
          word.appendChild(s);
        });
        p.appendChild(word);
      });
    });
    const letters = (l, on) => {
      const chs = $$('.ch', l);
      chs.forEach((c, i) => {
        c.getAnimations().forEach((a) => a.cancel());
        if (!on || reduced) return;
        c.animate(
          [{ opacity: 0.001, filter: 'blur(10px)', transform: 'translateY(10px)' }, { opacity: 1, filter: 'blur(0px)', transform: 'none' }],
          { duration: 420, delay: i * 28, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }
        );
      });
    };

    /* contact state on the last section: a wider pill with email + GitHub buttons */
    const avatar = inner.querySelector('img');
    const gh = (document.querySelector('a[href^="https://github.com/"]') || {}).href || 'https://github.com/';
    const labelFont = labels[0] ? getComputedStyle(labels[0].querySelector('p') || labels[0]) : null;
    const cta = document.createElement('div');
    cta.className = 'pill-cta';
    cta.innerHTML =
      `<img alt="" src="${avatar ? avatar.getAttribute('src') : ''}"><b>${(textOf(labels[6] || labels[labels.length - 1]) || 'your turn').toUpperCase()}</b>` +
      `<a href="mailto:${EMAIL}" aria-label="Email" style="background:#3b82f6;color:#fff"><svg viewBox="0 0 24 24"><path d="M2 6.5A2.5 2.5 0 0 1 4.5 4h15A2.5 2.5 0 0 1 22 6.5v.4l-10 6.1L2 6.9v-.4Zm0 3.2V17.5A2.5 2.5 0 0 0 4.5 20h15a2.5 2.5 0 0 0 2.5-2.5V9.7l-9.5 5.8a1 1 0 0 1-1 0L2 9.7Z"/></svg></a>` +
      `<a href="${gh}" target="_blank" rel="noopener" aria-label="GitHub" style="background:#e4e4e7;color:#09090b"><svg viewBox="0 0 24 24"><path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"/></svg></a>`;
    if (labelFont) cta.querySelector('b').style.fontFamily = labelFont.fontFamily;
    pill.appendChild(cta);
    let lastLabel = -1, lastCta = false;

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
      const atEnd = cur.key === 'contact';
      if (atEnd !== lastCta) { lastCta = atEnd; pill.classList.toggle('cta', atEnd); if (atEnd) setOpen(false); }
      labels.forEach((l, i) => {
        const on = i === cur.label;
        if (on && lastLabel !== cur.label) letters(l, true);
        l.classList.toggle('on', on);
        l.style.top = '50%';
        l.style.bottom = 'auto';
        l.style.transition = 'opacity .3s ease, filter .3s ease';
        l.style.transform = 'translateY(-50%)';
        l.style.opacity = on ? '1' : '0';
        l.style.filter = l.style.webkitFilter = on ? 'blur(0px)' : 'blur(4px)';
      });
      lastLabel = cur.label;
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
    ans.style.transition = 'opacity .5s cubic-bezier(.16,1,.3,1), filter .5s cubic-bezier(.16,1,.3,1)';
    ans.style.position = open ? 'relative' : '';
    ans.style.top = open ? 'auto' : '';
    ans.style.bottom = open ? 'auto' : '';
    ans.style.marginTop = open ? '8px' : '';
    ans.style.opacity = open ? '1' : '0';
    ans.style.filter = ans.style.webkitFilter = open ? 'blur(0px)' : 'blur(8px)';
    if (plus) { plus.style.transition = 'transform .6s var(--sp)'; plus.style.transform = open ? 'rotate(45deg)' : 'none'; }
    item.setAttribute('aria-expanded', String(open));
  };
  /* the item grows / shrinks with the template's 0.5s expo-out tween instead of jumping */
  const animateHeight = (item, change) => {
    if (reduced || !item.animate) { change(); return; }
    const h0 = item.getBoundingClientRect().height;
    change();
    const h1 = item.getBoundingClientRect().height;
    if (Math.abs(h1 - h0) < 1) return;
    item.style.overflow = 'hidden';
    const a = item.animate([{ height: h0 + 'px' }, { height: h1 + 'px' }], { duration: 500, easing: 'cubic-bezier(.16,1,.3,1)' });
    a.onfinish = a.oncancel = () => { item.style.overflow = ''; };
  };
  items.forEach((item) => {
    const q = item.querySelector('[data-framer-name="Question"]');
    item.style.cursor = 'pointer';
    item.setAttribute('role', 'button');
    item.setAttribute('aria-expanded', 'false');
    q.addEventListener('click', () => {
      const open = item.getAttribute('aria-expanded') !== 'true';
      items.forEach((o) => { if (o !== item && shown(o) === shown(item)) animateHeight(o, () => setFaq(o, false)); });
      animateHeight(item, () => setFaq(item, open));
    });
  });

  /* ---------- hover / press effects ---------- */
  /* Work cards: the template flips a "hover" variant; the CSS for it is in the page, the class is not. */
  $$('a[data-framer-name="Primary"].framer-mBrhK').forEach((card) => {
    card.addEventListener('mouseenter', () => card.classList.add('hover'));
    card.addEventListener('mouseleave', () => card.classList.remove('hover'));
    card.addEventListener('focus', () => card.classList.add('hover'));
    card.addEventListener('blur', () => card.classList.remove('hover'));
  });
  /* large icon buttons (hero / FAQ / CTA): lift on hover, press on click */
  $$('[data-framer-name="Large + Icon"]').forEach((b) => {
    const wrap = b.querySelector('[data-framer-name="Button"]') || b;
    wrap.classList.add('fx-btn');
  });

  /* ---------- counters ---------- */
  const counters = $$('[data-code-component-plugin-id="api"] > div').filter((d) => /^[\d,]+\s*\+$/.test(d.textContent.trim()));
  const countIO = 'IntersectionObserver' in window && new IntersectionObserver((es) => {
    es.forEach((en) => {
      if (!en.isIntersecting) return;
      countIO.unobserve(en.target);
      const d = en.target, to = parseInt(d.dataset.to, 10);
      if (reduced) return;
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 1600), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
        d.firstChild.textContent = v.toLocaleString('en-US');
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }, { threshold: 0.4 });
  if (countIO) counters.forEach((c) => { c.dataset.to = String(parseInt(c.textContent.replace(/,/g, ''), 10)); if (!reduced) c.firstChild.textContent = '0'; countIO.observe(c); });

  /* ---------- wave background: the template's own "Mesh" WebGL2 shader (read from its source), same uniforms ---------- */
  const FRAG = `#version 300 es
precision highp float;
in vec2 v_uv;
out vec4 fragColor;
uniform vec2 u_resolution; uniform float u_time, u_pixelRatio;
uniform float u_amplitude, u_cameraHeight, u_lightIntensity, u_lineBlur, u_lineWidth, u_seed, u_speed, u_tilt, u_zoom;
uniform vec4 u_backgroundColor, u_lineColor;
uvec3 hash3(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 seedRandom(float s0) {
  uvec3 s = uvec3(floatBitsToUint(s0), floatBitsToUint(s0 * 1.5 + 7.31), floatBitsToUint(s0 * 2.7 + 13.37));
  s = hash3(s);
  return vec3(s) / float(0xFFFFFFFFu);
}
void main() {
  vec2 r = u_resolution; vec2 I = gl_FragCoord.xy;
  float t = u_time * u_speed;
  vec3 w, p; vec4 o = vec4(0.0);
  vec3 seedA = seedRandom(u_seed), seedB = seedRandom(u_seed + 100.0);
  float seedAngle = seedA.x * 6.2831;
  mat2 seedRot = mat2(cos(seedAngle), -sin(seedAngle), sin(seedAngle), cos(seedAngle));
  vec3 seedPhase = seedB * 6.2831;
  float a = radians(u_tilt);
  mat3 rot = mat3(1.0, 0.0, 0.0, 0.0, cos(a), sin(a), 0.0, -sin(a), cos(a));
  float z = 0.0, d = 0.1;
  vec4 offset = vec4(0.0);
  for (float i = 0.0; i < 30.0; i++) {
    vec3 rd = (vec3(I, 0.0) * 2.0 - r.xyy) / r.y * u_zoom;
    p = z * (rot * rd) + vec3(1.0, u_cameraHeight, 1.0);
    w = p;
    vec3 nw = w;
    nw.xz = seedRot * nw.xz;
    float f;
    for (f = 2.0; f <= 3.0; f++) nw += sin(nw.zxy * f + t + seedPhase) / f;
    w = mix(p, nw, 1.0);
    d = 0.1 * (p.y + 3.0);
    z += d;
    vec4 surface = mix(p, w, u_amplitude).y + offset;
    vec4 fw = max(fwidth(surface), 0.0001);
    vec4 pixelDist = abs(surface) / fw;
    float lw = u_lineWidth * u_pixelRatio;
    vec4 acc = smoothstep(lw + u_lineBlur, lw, pixelDist) * u_lightIntensity * d;
    o += acc;
  }
  vec4 raw = tanh(o);
  float lineAlpha = raw.a * u_lineColor.a;
  fragColor = vec4(mix(u_backgroundColor.rgb, u_lineColor.rgb, lineAlpha), u_backgroundColor.a);
}`;
  const VERT = `#version 300 es
out vec2 v_uv;
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); v_uv = p; gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;
  const WAVE_CTA = { u_amplitude: .16, u_cameraHeight: 1.9, u_lightIntensity: 6, u_lineBlur: 1, u_lineWidth: .3, u_seed: 240, u_speed: .2, u_tilt: -42, u_zoom: .48 };
  const WAVE_HERO = { u_amplitude: .35, u_cameraHeight: 1.8, u_lightIntensity: 2.5, u_lineBlur: 1.5, u_lineWidth: .5, u_seed: 250, u_speed: .2, u_tilt: -40, u_zoom: .4 };
  const waves = $$('canvas').filter((c) => !c.closest('[data-framer-name="User Info"]') && shown(c));
  waves.forEach((cv) => {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    gl.bindVertexArray(gl.createVertexArray());
    const U = (n) => gl.getUniformLocation(pr, n);
    const P = cv.closest('.framer-1jkrvue-container') ? WAVE_CTA : WAVE_HERO;
    Object.keys(P).forEach((k) => gl.uniform1f(U(k), P[k]));
    gl.uniform4f(U('u_backgroundColor'), 1, 1, 1, 1);               /* token 1d70d5c5 = white */
    gl.uniform4f(U('u_lineColor'), 250 / 255, 250 / 255, 250 / 255, 1); /* token d7473ed9 = #fafafa */
    let raf = 0, visible = true, ratio = 1;
    const size = () => {
      const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 1);
      ratio = d;
      cv.width = Math.max(1, Math.round(r.width * d)); cv.height = Math.max(1, Math.round(r.height * d));
      gl.viewport(0, 0, cv.width, cv.height);
    };
    const draw = (sec) => {
      gl.uniform2f(U('u_resolution'), cv.width, cv.height);
      gl.uniform1f(U('u_pixelRatio'), ratio);
      gl.uniform1f(U('u_time'), sec);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    let lastT = 0;
    const loop = (ms) => { raf = requestAnimationFrame(loop); if (!visible || ms - lastT < 32) return; lastT = ms; draw(ms / 1000); };
    size(); draw(0);
    addEventListener('resize', () => { size(); draw(0); });
    if (reduced) return;
    new IntersectionObserver((es) => { visible = es[0].isIntersecting; }).observe(cv);
    raf = requestAnimationFrame(loop);
  });

  /* ---------- terminal bio: typed on scroll-in (component "Typed Bio": speed 60 cps, 100 on phone; 1000/speed ms per char, min 8) ---------- */
  const typedRoots = new Set();
  $$('.tp').forEach((sp) => { const root = sp.parentElement && sp.parentElement.parentElement; if (root) typedRoots.add(root); });
  typedRoots.forEach((root) => {
    const spans = $$('.tp', root), full = spans.map((x) => x.textContent), total = full.reduce((n, t) => n + t.length, 0);
    const brew = root.querySelector('.brew');
    if (!total || reduced || !shown(root)) return;
    const speed = innerWidth < 810 ? 100 : 60;
    const paint = (n) => {
      let left = n;
      spans.forEach((x, i) => { const k = Math.max(0, Math.min(left, full[i].length)); left -= full[i].length; x.textContent = full[i].slice(0, k); });
      if (brew) brew.textContent = (n >= total ? 'brewed for ' : 'brewing\u2026 ') + (n / speed).toFixed(1) + 's';
    };
    paint(0);
    if (!('IntersectionObserver' in window)) { paint(total); return; }
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      let n = 0;
      const id = setInterval(() => { paint(++n); if (n >= total) clearInterval(id); }, Math.max(8, 1000 / speed));
    }, { threshold: 0.4 });
    io.observe(root);
  });

  /* ---------- hero font / colour picker ---------- */
  const editor = $$('[data-framer-name="Text Editor"]').find(shown);
  const hello = leaf("hello, i'm tay")[0];
  if (editor && hello) {
    const FONTS = { 'Gemunu Libre': '"Gemunu Libre"', Poppins: 'Poppins', Satoshi: 'Satoshi', Sora: 'Sora' };
    const COLORS = { Black: '#09090b', Red: '#f43f5e', Blue: '#4338ca', Green: '#047857' };
    const boxes = $$('[data-framer-name="Closed"]', editor);
    const baseFont = getComputedStyle(hello).fontFamily, baseColor = getComputedStyle(hello).color;
    const setShown = (stack, name) => {
      [...stack.children].forEach((c) => {
        const on = c.getAttribute('data-framer-name') === name;
        c.style.top = '50%'; c.style.bottom = 'auto'; c.style.transform = 'translateY(-50%)';
        c.style.opacity = on ? '1' : '0'; c.style.filter = 'none';
      });
    };
    const menuOf = (box) => box.children[1];
    const VARIANTS = [['framer-v-1j87kzb', 'framer-v-14jbift'], ['framer-v-1mqnpbk', 'framer-v-1a094ye']];
    const toggle = (box, open) => {
      const m = menuOf(box);
      if (!m) return;
      const v = VARIANTS[boxes.indexOf(box)];
      if (v) { box.classList.toggle(v[0], !open); box.classList.toggle(v[1], open); }
      m.style.transition = 'opacity .2s ease';
      m.style.opacity = open ? '1' : '0';
      m.style.transform = open ? 'translateX(-50%) scale(1)' : 'translateX(-50%) scale(0.3)';
      m.style.filter = m.style.webkitFilter = 'none';
      $$('[style*="blur"], [style*="opacity:0"], [style*="opacity: 0"]', m).forEach((c) => {
        c.style.transition = 'opacity .2s ease, filter .2s ease';
        c.style.opacity = open ? '1' : c.style.opacity; c.style.filter = c.style.webkitFilter = open ? 'blur(0px)' : c.style.filter;
      });
      if (boxes.indexOf(box) === 0) { /* variant "Open" of the font picker reads "my bio" in the template */
        const lab = $$('p', m).find((p) => /^(font family|my bio)$/i.test(p.textContent.trim()));
        if (lab) lab.textContent = open ? 'my bio' : 'Font Family';
      }
      m.style.pointerEvents = open ? 'auto' : 'none';
      m.style.visibility = open ? 'visible' : 'hidden';
    };
    $$('[data-framer-name="Menu Items"] > div', editor).forEach((item) => {
      const name = item.getAttribute('data-framer-name');
      if (!COLORS[name]) return;
      $$('div', item).forEach((d) => {
        const w = d.offsetWidth;
        if (w >= 8 && w <= 24 && getComputedStyle(d).backgroundColor !== 'rgba(0, 0, 0, 0)') d.style.backgroundColor = COLORS[name];
      });
      $$('p', item).forEach((t) => { t.textContent = name; });
    });
    boxes.forEach((box, bi) => {
      toggle(box, false);
      const stack = box.querySelector('[data-framer-name="Container"] > div > div');
      box.style.cursor = 'pointer';
      box.addEventListener('click', (e) => {
        const item = e.target.closest('[data-framer-name="Menu Items"] > div');
        if (item) {
          const name = item.getAttribute('data-framer-name') || item.children[0].getAttribute('data-framer-name');
          if (bi === 0) { hello.style.fontFamily = `${FONTS[name]}, ${baseFont}`; } else { const c = COLORS[name] || baseColor; hello.style.setProperty('--framer-text-color', c); hello.style.setProperty('color', c, 'important'); }
          if (stack) setShown(stack, name);
          toggle(box, false);
          e.stopPropagation();
          return;
        }
        boxes.forEach((b, i) => toggle(b, i === bi && menuOf(b).style.opacity !== '1'));
      });
    });
    document.addEventListener('click', (e) => { if (!editor.contains(e.target)) boxes.forEach((b) => toggle(b, false)); });
  }

  /* ---------- terminal "compose": key C / "click here" slides the /compose panel in (variant Open: panel right -400 -> 0,
     overlay rgba(8,8,10,.3) + blur 2px, spring .5s); Esc / overlay / close icon closes; Enter or submit opens the mail client ---------- */
  const mail = (q) => { location.href = 'mailto:' + EMAIL + (q || ''); };
  const panel = $$('[data-framer-name="Contact Form"]').find(shown);
  const term = panel && panel.closest('.framer-WxR2j');
  const setCompose = (open) => {
    if (!term) return;
    term.classList.toggle('compose-open', open);
    if (!open && panel.contains(document.activeElement)) document.activeElement.blur();
  };
  const compose = () => (term ? setCompose(true) : mail());
  leaf('click here').forEach((p) => { p.style.cursor = 'pointer'; p.addEventListener('click', compose); });
  if (term) {
    const ov = $('[data-framer-name="Overlay"]', term);
    if (ov) ov.addEventListener('click', () => setCompose(false));
    const x = $('[data-framer-name="Close Icon"]', panel);
    if (x) { x.style.cursor = 'pointer'; x.addEventListener('click', () => setCompose(false)); }
    const form = $('form', panel);
    if (form) {
      const go = (e) => {
        if (e) e.preventDefault();
        const v = (sel) => { const el = $(sel, form); return el ? el.value.trim() : ''; };
        const from = v('input[type="email"]'), subj = v('input[placeholder^="let"]'), msg = v('textarea');
        mail('?subject=' + encodeURIComponent(subj || "let's build something") + '&body=' + encodeURIComponent(msg + (from ? '\n\nFrom: ' + from : '')));
      };
      form.addEventListener('submit', go);
      form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') go(e); else if (e.key === 'Enter' && e.target.tagName === 'TEXTAREA' && (e.metaKey || e.ctrlKey)) go(e); });
    }
  }
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { setCompose(false); return; }
    if (e.key.toLowerCase() !== 'c' || e.metaKey || e.ctrlKey || e.altKey || /input|textarea/i.test(e.target.tagName)) return;
    const ui = $$('[data-framer-name="User Info"]').find(shown);
    if (!ui) return;
    e.preventDefault();
    compose();
  });

  /* ---------- terminal portrait: the template's "Halftone Generator" (dot, size 10, spacing 1, contrast 100, angle 0,
     fill rgb(3,38,20), dots rgb(36,203,113)); dot radius = size/2 * (1 - red/255) on a grid of max(size*(1+spacing/10), spacing) ---------- */
  const portraitSrc = (document.querySelector('img[src*="avatar"]') || {}).src;
  $$('[data-framer-name="User Info"] canvas').forEach((cv) => {
    if (cv.style.display === 'none') return;
    const box = cv.parentElement.getBoundingClientRect();
    if (!box.width || !portraitSrc) return;
    const dpr = Math.min(2, devicePixelRatio || 1), S = Math.round(box.width * dpr);
    cv.width = cv.height = S;
    const c = cv.getContext('2d');
    c.fillStyle = 'rgb(3,38,20)'; c.fillRect(0, 0, S, S);
    const img = new Image();
    img.onload = () => {
      try {
        const src = document.createElement('canvas');
        src.width = src.height = S;
        const g = src.getContext('2d', { willReadFrequently: true });
        g.drawImage(img, 0, 0, S, S);
        const px = g.getImageData(0, 0, S, S).data;
        const k = S / 1024, size = 10 * k, step = Math.max(size * 1.1, 1.1 * k);
        c.fillStyle = 'rgb(36,203,113)';
        for (let y = 0; y < S; y += step) for (let x = 0; x < S; x += step) {
          const r = (size / 2) * (1 - px[(Math.floor(y) * S + Math.floor(x)) * 4] / 255);
          if (r < 0.15) continue;
          c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
        }
      } catch (e) { /* keep the plain fill */ }
    };
    img.src = portraitSrc;
  });

  /* ---------- hero portrait pops in on load, like the template ---------- */
  if (!reduced) {
    const hero = $$('img[src*="avatar"]').find((i) => { const r = i.getBoundingClientRect(); return r.width > 100 && r.top < innerHeight; });
    const wrap = hero && (hero.closest('[data-framer-name="Image"]') || hero.parentElement);
    if (wrap && wrap.animate) wrap.animate(
      [{ opacity: 0.001, transform: 'translateY(24px) scale(0.8)' }, { opacity: 1, transform: 'none' }],
      { duration: 700, delay: 100, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }
    );
  }

  /* ---------- footer: centre the icon row (drop the unused slots), keep the credit on one line ---------- */
  $$('[data-framer-name="Social media links"]').forEach((row) => {
    [...row.children].forEach((k) => { if (!k.querySelector('a[aria-label]')) k.style.display = 'none'; });
  });
  $$('[data-framer-name="copyrights"]').forEach((row) => {
    const img = row.querySelector('img');
    if (!img) return;
    let box = img.parentElement;
    while (box && box.parentElement !== row && !box.querySelector('p')) box = box.parentElement;
    while (box && box.parentElement !== row) box = box.parentElement;
    if (!box) return;
    Object.assign(box.style, { display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap', width: 'auto' });
  });

  /* ---------- "Proven track record" dock (template custom component): macOS-style magnification + quote switching ----------
     lc(): linear falloff within 120px, scaleMax 1.6, spring mass .08 / stiffness 480 / damping 33.6 (bar +4); quote fades 250ms, y +-6.
     Idle autoplay: the bulge follows the active avatar and the quote advances every 3.6s until the visitor touches the dock. */
  const svgAv = (bg, txt, size) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'><rect width='400' height='400' fill='${bg}'/><text x='200' y='200' font-family='Sora,Poppins,Arial,sans-serif' font-weight='700' font-size='${size}' text-anchor='middle' dominant-baseline='central' fill='#ffffff'>${txt}</text></svg>`);
  /* a11y: headings skip levels in the template (h1 -> h5); flatten to a valid order */
  $$('h4,h5,h6').forEach((h) => h.setAttribute('aria-level', '3'));
  const DOCK = [
    { q: 'Recommended for Department Head promotion by my direct manager. Pioneer of Vietnam’s and Asia’s first Thought Machine Vault Core live.', n: 'HDBank', r: 'Sep 2025' },
    { q: 'C# / .NET Core / ASP.NET for 7+ years, across core banking at Eximbank, ACB and HDBank.', n: '.NET', r: '7+ years in production' },
    { q: 'Kafka as the core data backbone: event schemas, consumer groups and pipelines for Card & Deposit.', n: 'Kafka', r: 'Event-driven' },
    { q: 'Oracle PL/SQL packages, procedures and functions for the Card module on a production system serving 9,000+ users.', n: 'Oracle · PostgreSQL', r: 'Databases' },
    { q: 'Docker / K8s and CI/CD as part of the delivery lifecycle of the Vault Core deployment.', n: 'Docker / K8s', r: 'Cloud & DevOps' },
    { q: 'Java next to C# and PL/SQL: backend services and integrations across core banking.', n: 'Java', r: 'Backend', img: svgAv('#ea580c', 'Java', 84) },
    { q: 'Spring Boot for RESTful APIs and microservices, alongside .NET Core.', n: 'Spring Boot', r: 'Backend', img: svgAv('#16a34a', 'Spring', 64) },
  ];
  const FC = 120, PC = 1.5, SMAX = 1.6;
  const lc = (x, c, r) => { if (!isFinite(x)) return 1; const d = Math.abs(x - c); return d >= FC ? 1 : 1 + (r - 1) * (1 - d / FC); };
  $$('.framer-1vbojzv-container').forEach((root) => {
    const bar = root.querySelector(':scope > div > div > div');
    const track = bar && bar.firstElementChild;
    const quoteBox = root.querySelector(':scope > div > div:last-child > div');
    if (!bar || !track || !quoteBox) return;
    /* add the extra technologies (Java, Spring Boot) by cloning the last avatar */
    while (track.children.length < DOCK.length) {
      const src = track.lastElementChild, cl = src.cloneNode(true), d = DOCK[track.children.length];
      const im = cl.querySelector('img'); if (im && d.img) { im.src = d.img; im.alt = d.n; }
      track.appendChild(cl);
    }
    const items = [...track.children];
    const n = items.length;
    const btns = items.map((i) => i.querySelector('button'));
    items.forEach((it, i) => { const b = it.querySelector('button'); if (b && DOCK[i]) b.setAttribute('aria-label', DOCK[i].n + ' — ' + DOCK[i].r); });
    const dots = items.map((i) => i.querySelector('span'));
    const accent = btns[0].style.borderColor || '#fff';
    const dotCol = dots[0].style.background || '#fff';
    const smax = SMAX, v = smax * PC;
    /* size the avatars to the room the card gives the dock */
    const avail = bar.parentElement.getBoundingClientRect().width || 340;
    const GAP = n > 5 ? 10 : 16, PADX = n > 5 ? 12 : 16;
    const BASE = Math.max(26, Math.min(48, Math.floor((avail - 2 * PADX - (n - 1) * GAP - (n > 5 ? 60 : 0)) / n)));
    track.style.gap = GAP + 'px';
    items.forEach((it, i) => {
      it.style.width = it.style.height = BASE + 'px';
      Object.assign(btns[i].style, { transform: 'none', willChange: 'auto', backfaceVisibility: 'visible', width: BASE * v + 'px', height: BASE * v + 'px', borderRadius: 16 * v * BASE / 48 + 'px', borderWidth: 2 * v * BASE / 48 + 'px' });
    });
    const base = BASE + (n - 1) * (BASE + GAP) + 2 * PADX;
    bar.style.width = base + 'px';
    const quoteEl = quoteBox.querySelector('p');
    const avatar = quoteBox.querySelector('img');
    const nameEl = avatar.nextElementSibling.children[0], roleEl = avatar.nextElementSibling.children[1];
    let active = 0, mx = Infinity, left = 0, raf = 0, last = 0, hovering = false, idleOn = !reduced, hold = 0;
    const cur = () => (hovering ? mx : (idleOn ? active * (BASE + GAP) + BASE / 2 : Infinity));
    const st = { w: base, s: items.map(() => 1 / v), x: items.map(() => 0) }, vel = { w: 0, s: items.map(() => 0), x: items.map(() => 0) };
    const target = () => {
      const m0 = cur();
      const t = { s: [], x: [], w: 0 }; let tot = 0;
      const ex = items.map((_, i) => BASE * (lc(m0, i * (BASE + GAP) + BASE / 2, smax) - 1));
      ex.forEach((e) => { tot += e; });
      items.forEach((_, i) => {
        t.s.push(lc(m0, i * (BASE + GAP) + BASE / 2, smax) / v);
        let b = 0; for (let k = 0; k < i; k++) b += ex[k];
        t.x.push(isFinite(m0) ? b + ex[i] / 2 - tot / 2 : 0);
      });
      t.w = base + tot; return t;
    };
    const k = 480, m = .08, c = 36 - .1 * 24;
    const step = (cu, vl, to, dt, damp) => { const a2 = (-k * (cu - to) - damp * vl) / m; vl += a2 * dt; return [cu + vl * dt, vl]; };
    const apply = () => {
      bar.style.width = st.w + 'px';
      items.forEach((it, i) => { it.style.transform = `translateX(${st.x[i]}px)`; btns[i].style.scale = st.s[i]; });
    };
    const tick = (now) => {
      const dt0 = Math.min(.032, (now - last) / 1000 || .016); last = now;
      const t = target(); let moving = false;
      for (let sub = 0; sub < 32; sub++) {
        const dt = dt0 / 32;
        [st.w, vel.w] = step(st.w, vel.w, t.w, dt, c + 4);
        for (let i = 0; i < n; i++) {
          [st.s[i], vel.s[i]] = step(st.s[i], vel.s[i], t.s[i], dt, c);
          [st.x[i], vel.x[i]] = step(st.x[i], vel.x[i], t.x[i], dt, c);
        }
      }
      if (Math.abs(st.w - t.w) > .02 || Math.abs(vel.w) > .02) moving = true;
      for (let i = 0; i < n && !moving; i++) if (Math.abs(st.s[i] - t.s[i]) > 1e-4 || Math.abs(vel.s[i]) > 1e-3 || Math.abs(st.x[i] - t.x[i]) > .02) moving = true;
      apply();
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const enter = () => { left = track.getBoundingClientRect().left; hovering = true; };
    const leave = () => { hovering = false; mx = Infinity; hold = Date.now() + 2500; kick(); };
    if (!reduced) {
      bar.style.touchAction = 'pan-y';
      bar.addEventListener('pointerenter', enter);
      bar.addEventListener('pointerdown', enter);
      bar.addEventListener('pointermove', (e) => { hovering = true; mx = e.clientX - left; kick(); });
      bar.addEventListener('pointerleave', leave);
      bar.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') leave(); });
      bar.addEventListener('pointercancel', leave);
    }
    const setActive = (i) => {
      btns.forEach((b, j) => { b.style.borderColor = j === i ? accent : 'transparent'; });
      dots.forEach((d, j) => { d.style.background = j === i ? dotCol : 'transparent'; });
    };
    let swapT = 0;
    const pick = (i) => {
      if (i === active) return;
      active = i; setActive(i); kick();
      const d = DOCK[i]; if (!d) return;
      clearTimeout(swapT);
      const box = quoteBox;
      box.style.transition = 'opacity .25s ease, transform .25s ease';
      box.style.opacity = '0'; box.style.transform = 'translateY(-6px)';
      swapT = setTimeout(() => {
        quoteEl.textContent = d.q;
        nameEl.textContent = d.n; roleEl.textContent = d.r;
        avatar.src = btns[i].querySelector('img').src;
        box.style.transition = 'none'; box.style.transform = 'translateY(6px)';
        void box.offsetWidth;
        box.style.transition = 'opacity .25s ease, transform .25s ease';
        box.style.opacity = '1'; box.style.transform = 'none';
      }, reduced ? 0 : 250);
    };
    btns.forEach((b, i) => b.addEventListener('click', () => { hold = Date.now() + 8000; pick(i); }));
    if (!reduced && 'IntersectionObserver' in window) {
      let inView = false, timer = 0;
      new IntersectionObserver((es) => {
        inView = es[0].isIntersecting;
        if (inView && !timer) { kick(); timer = setInterval(() => { if (!hovering && Date.now() > hold && !document.hidden) pick((active + 1) % n); }, 3600); }
        if (!inView && timer) { clearInterval(timer); timer = 0; }
      }, { threshold: 0.4 }).observe(root);
    }
    setActive(0); kick();
  });

  /* ---------- Quality card images: finger press / slide zooms the image under it (what hover does on desktop) ---------- */
  $$('.framer-i08rq').forEach((img) => {
    const wrap = img.closest('[data-framer-name="Images"]');
    if (!wrap || wrap.dataset.th) return;
    wrap.dataset.th = '1';
    const set = (t) => { $$('.framer-i08rq.th', wrap).forEach((n) => { if (n !== t) n.classList.remove('th'); }); if (t) t.classList.add('th'); };
    const at = (e) => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest && el.closest('.framer-i08rq'); };
    wrap.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') set(at(e)); });
    wrap.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' && e.buttons) set(at(e)); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => wrap.addEventListener(n, (e) => { if (e.pointerType !== 'mouse') set(null); }));
  });

  /* ---------- smooth approach to the footer: FAQ rows rise in with a stagger ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    const rise = (el, delay) => {
      el.style.opacity = '0'; el.style.transform = 'translateY(18px)'; el.style.willChange = 'opacity, transform';
      el.dataset.rise = '1'; el.dataset.rd = delay;
    };
    const rows = $$('[data-framer-name="Question Closed"], [data-framer-name="Question Open"]').map((q) => q.closest('[class*="-container"]') || q);
    const groups = new Map();
    rows.forEach((r) => { const k = r.parentElement; (groups.get(k) || groups.set(k, []).get(k)).push(r); });
    groups.forEach((list) => list.forEach((r, i) => rise(r, i * 70)));
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target; io.unobserve(el);
      el.style.transition = 'opacity .6s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1)';
      el.style.transitionDelay = (el.dataset.rd || 0) + 'ms';
      el.style.opacity = '1'; el.style.transform = 'none';
      setTimeout(() => { el.style.transition = ''; el.style.transitionDelay = ''; el.style.willChange = ''; }, 900 + +(el.dataset.rd || 0));
    }), { threshold: 0.15 });
    $$('[data-rise]').forEach((el) => io.observe(el));
  }

  /* ---------- team size: count 0 -> 5 and 0 -> 10 when the Tech Lead card scrolls into view ---------- */
  $$('[data-team]').forEach((h) => {
    const lo = $('.n-lo', h), hi = $('.n-hi', h);
    if (!lo || !hi || reduced || !('IntersectionObserver' in window)) return;
    lo.textContent = '0'; hi.textContent = '0';
    const io = new IntersectionObserver((es) => {
      if (!es[0].isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
        lo.textContent = String(Math.round(5 * e)); hi.textContent = String(Math.round(10 * e));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(h);
  });
})();
