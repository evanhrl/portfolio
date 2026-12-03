/* =========================================================
   picker.js — la pipette sur ma photo
   Survol : une loupe montre les pixels et le code couleur.
   Clic : la couleur devient l'accent du site (--accent),
   assombrie si besoin pour garder un contraste lisible (≥ 4,5:1).
   La palette propose les couleurs dominantes de la photo
   (utilisable au clavier).

   La photo peut être détourée (PNG à fond transparent) : les zones
   transparentes laissent voir le calque bleu « content » qui est
   derrière, et la pipette lit donc ce bleu à ces endroits.

   À savoir : les navigateurs interdisent de lire les pixels d'une
   image ouverte en local (file://). La loupe marche partout, mais
   le code couleur n'est lu qu'une fois le site en ligne.
   ========================================================= */
(() => {
  const img = document.getElementById('photo');
  const frame = document.getElementById('photo-frame');
  if (!img || !frame) return;

  const root = document.documentElement;
  const layers = document.getElementById('layers');
  const swatchesEl = document.getElementById('swatches');
  const paletteLabel = document.getElementById('palette-label');
  const currentEl = document.getElementById('swatch-current');
  const codeEl = document.getElementById('accent-code');
  const resetBtn = document.getElementById('accent-reset');
  const statusEl = document.getElementById('picker-status');
  const KEY = 'eh-accent';
  const PAPIER = { r: 247, g: 247, b: 248 };
  const FALLBACK = ['#1765CC', '#C2410C', '#1E7B34', '#B3261E', '#0F766E', '#1F1F24'];
  const BACKDROP = { r: 140, g: 182, b: 192 }; // bleu du calque « content » (#8CB6C0), visible derrière une photo détourée

  /* ---------- Outils couleur ---------- */
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const toHex = ({ r, g, b }) => '#' + [r, g, b]
    .map((v) => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('').toUpperCase();
  const fromHex = (hex) => {
    const n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  };
  function luminance({ r, g, b }) {
    const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  function contrast(a, b) {
    const l1 = luminance(a);
    const l2 = luminance(b);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }
  function toHsl({ r, g, b }) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return { h, s, l };
  }
  function fromHsl({ h, s, l }) {
    if (s === 0) return { r: l * 255, g: l * 255, b: l * 255 };
    const hue = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return { r: hue(p, q, h + 1 / 3) * 255, g: hue(p, q, h) * 255, b: hue(p, q, h - 1 / 3) * 255 };
  }
  const distance = (a, b) => Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);

  /* Couleur choisie → thème lisible (accent, version foncée, version claire) */
  function makeTheme(hex) {
    const hsl = toHsl(fromHex(hex));
    if (hsl.s > 0.08) hsl.s = Math.max(hsl.s, 0.45); // une couleur franche reste franche
    let guard = 0;
    while (contrast(fromHsl(hsl), PAPIER) < 4.8 && hsl.l > 0.04 && guard < 60) {
      hsl.l -= 0.02;
      guard += 1;
    }
    const base = fromHsl(hsl);
    return {
      raw: hex.toUpperCase(),
      accent: toHex(base),
      fonce: toHex(fromHsl({ ...hsl, l: Math.max(0.03, hsl.l - 0.12) })),
      clair: toHex({ r: base.r + (255 - base.r) * 0.88, g: base.g + (255 - base.g) * 0.88, b: base.b + (255 - base.b) * 0.88 }),
    };
  }

  /* ---------- Appliquer / réinitialiser ---------- */
  function currentAccent() {
    return getComputedStyle(root).getPropertyValue('--accent').trim().toUpperCase();
  }

  function savedTheme() {
    try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; }
  }

  function markSwatch(raw) {
    if (!swatchesEl) return;
    swatchesEl.querySelectorAll('.swatch').forEach((b) => {
      b.setAttribute('aria-pressed', String(!!raw && b.dataset.hex === raw));
    });
  }

  function showCurrent() {
    const hex = currentAccent();
    if (currentEl) currentEl.style.background = hex;
    if (codeEl) codeEl.textContent = `--accent: ${hex};`;
    if (resetBtn) resetBtn.hidden = !savedTheme();
  }

  function announce(text) {
    if (statusEl) statusEl.textContent = text;
  }

  function applyTheme(theme) {
    root.style.setProperty('--accent', theme.accent);
    root.style.setProperty('--accent-fonce', theme.fonce);
    root.style.setProperty('--accent-clair', theme.clair);
    try { localStorage.setItem(KEY, JSON.stringify(theme)); } catch (e) { /* rien */ }
    showCurrent();
    markSwatch(theme.raw);
    document.dispatchEvent(new CustomEvent('eh:accent', { detail: { accent: theme.accent } }));
    announce(theme.raw !== theme.accent
      ? `Couleur empruntée : ${theme.raw} → ajustée en ${theme.accent} pour rester lisible.`
      : `Nouvelle couleur du site : ${theme.accent}.`);
  }

  function resetTheme() {
    ['--accent', '--accent-fonce', '--accent-clair'].forEach((p) => root.style.removeProperty(p));
    try { localStorage.removeItem(KEY); } catch (e) { /* rien */ }
    showCurrent();
    markSwatch(null);
    document.dispatchEvent(new CustomEvent('eh:accent', { detail: { accent: currentAccent() } }));
    announce(`Couleur d'origine rétablie : ${currentAccent()}.`);
  }

  if (resetBtn) resetBtn.addEventListener('click', resetTheme);

  /* ---------- Lecture de la photo ---------- */
  const off = document.createElement('canvas');
  const offCtx = off.getContext('2d', { willReadFrequently: true });
  let ready = false;
  let readable = false;

  /* Loupe (placée dans <body> pour ne pas être coupée ni déformée par la 3D) */
  const N = 11;     // pixels affichés par côté
  const CELL = 12;  // taille d'un pixel agrandi
  const SIZE = N * CELL;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const loupeBox = document.createElement('div');
  loupeBox.className = 'loupe';
  loupeBox.setAttribute('aria-hidden', 'true');
  const loupe = document.createElement('canvas');
  loupe.width = SIZE * dpr;
  loupe.height = SIZE * dpr;
  loupe.style.width = `${SIZE}px`;
  loupe.style.height = `${SIZE}px`;
  const hexTag = document.createElement('span');
  hexTag.className = 'loupe-hex';
  loupeBox.append(loupe, hexTag);
  document.body.append(loupeBox);
  const lctx = loupe.getContext('2d');

  function prepare() {
    if (!img.naturalWidth) { unavailable(); return; }
    const scale = Math.min(1, 640 / img.naturalWidth);
    off.width = Math.max(1, Math.round(img.naturalWidth * scale));
    off.height = Math.max(1, Math.round(img.naturalHeight * scale));
    offCtx.drawImage(img, 0, 0, off.width, off.height);
    try {
      offCtx.getImageData(0, 0, 1, 1);
      readable = true;
    } catch (e) {
      readable = false; // image ouverte en local : lecture des pixels bloquée
    }
    ready = true;
    frame.classList.add('is-pickable');
    buildPalette();
  }

  function unavailable() {
    ready = false;
    buildPalette();
    announce('Ajoute ta photo dans img/evan.png pour activer la pipette.');
  }

  /* Position du pointeur → pixel de l'image.
     Lit object-fit / object-position dans le CSS : marche avec « contain » comme avec « cover ». */
  function positionPart(value, free) {
    if (!value) return free / 2;
    if (value.endsWith('%')) return (parseFloat(value) / 100) * free;
    return parseFloat(value) || 0;
  }

  function toPixel(clientX, clientY) {
    const r = img.getBoundingClientRect();
    const cs = getComputedStyle(img);
    const sx = r.width / off.width;
    const sy = r.height / off.height;
    const s = cs.objectFit === 'cover' ? Math.max(sx, sy) : Math.min(sx, sy);
    const [posX, posY] = (cs.objectPosition || '50% 50%').split(' ');
    const ox = positionPart(posX, r.width - off.width * s);
    const oy = positionPart(posY, r.height - off.height * s);
    return {
      x: Math.floor((clientX - r.left - ox) / s),
      y: Math.floor((clientY - r.top - oy) / s),
    };
  }

  /* Couleur visible à cet endroit : la photo, ou le bleu du calque là où elle est transparente */
  function pixelHex(x, y) {
    if (!readable) return null;
    if (x < 0 || y < 0 || x >= off.width || y >= off.height) return toHex(BACKDROP);
    const d = offCtx.getImageData(x, y, 1, 1).data;
    const a = d[3] / 255;
    return toHex({
      r: d[0] * a + BACKDROP.r * (1 - a),
      g: d[1] * a + BACKDROP.g * (1 - a),
      b: d[2] * a + BACKDROP.b * (1 - a),
    });
  }

  function drawLoupe(x, y) {
    const half = (N - 1) / 2;
    lctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lctx.imageSmoothingEnabled = false;
    lctx.fillStyle = toHex(BACKDROP); // ce qu'on voit derrière une photo détourée
    lctx.fillRect(0, 0, SIZE, SIZE);
    lctx.drawImage(off, x - half, y - half, N, N, 0, 0, SIZE, SIZE);
    lctx.strokeStyle = 'rgba(31, 31, 36, .16)';
    lctx.lineWidth = 1;
    lctx.beginPath();
    for (let i = 1; i < N; i += 1) {
      const p = i * CELL + 0.5;
      lctx.moveTo(p, 0); lctx.lineTo(p, SIZE);
      lctx.moveTo(0, p); lctx.lineTo(SIZE, p);
    }
    lctx.stroke();
    const c = half * CELL;
    lctx.lineWidth = 2;
    lctx.strokeStyle = '#FFFFFF';
    lctx.strokeRect(c + 1, c + 1, CELL - 2, CELL - 2);
    lctx.lineWidth = 1;
    lctx.strokeStyle = '#1F1F24';
    lctx.strokeRect(c - 0.5, c - 0.5, CELL + 1, CELL + 1);
  }

  function placeLoupe(cx, cy) {
    const w = SIZE + 18;
    const h = SIZE + 44;
    let left = cx + 26;
    let top = cy - h - 14;
    if (left + w > window.innerWidth - 8) left = cx - w - 26;
    if (top < 8) top = cy + 26;
    loupeBox.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }

  function hideLoupe() { loupeBox.classList.remove('is-visible'); }

  function canPick() {
    return ready && (!layers || layers.dataset.flat !== 'false');
  }

  function showAt(clientX, clientY) {
    const { x, y } = toPixel(clientX, clientY);
    drawLoupe(x, y);
    const hex = pixelHex(x, y);
    hexTag.textContent = hex || 'code lisible en ligne';
    loupeBox.style.setProperty('--hex', hex || 'transparent');
    placeLoupe(clientX, clientY);
    loupeBox.classList.add('is-visible');
    return hex;
  }

  frame.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (!canPick()) { hideLoupe(); return; }
    showAt(e.clientX, e.clientY);
  });
  frame.addEventListener('pointerleave', hideLoupe);
  window.addEventListener('scroll', hideLoupe, { passive: true });

  frame.addEventListener('click', (e) => {
    if (!canPick()) return;
    const hex = showAt(e.clientX, e.clientY);
    if (!hex) {
      announce('En local, le navigateur bloque la lecture des pixels : la pipette lira les couleurs une fois le site en ligne. Essaie la palette en attendant.');
      return;
    }
    applyTheme(makeTheme(hex));
    if (e.pointerType === 'touch' || e.pointerType === 'pen') setTimeout(hideLoupe, 900);
  });

  /* ---------- Palette : couleurs dominantes de la photo ---------- */
  function extractColors() {
    const { width: w, height: h } = off;
    const data = offCtx.getImageData(0, 0, w, h).data;
    const step = Math.max(1, Math.floor(Math.sqrt((w * h) / 5000)));
    const buckets = new Map();
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const i = (y * w + x) * 4;
        if (data[i + 3] < 128) continue; // zones transparentes ignorées
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        const e = buckets.get(key) || { n: 0, r: 0, g: 0, b: 0 };
        e.n += 1; e.r += r; e.g += g; e.b += b;
        buckets.set(key, e);
      }
    }
    const list = [...buckets.values()].map((e) => {
      const c = { r: e.r / e.n, g: e.g / e.n, b: e.b / e.n };
      const { s, l } = toHsl(c);
      const extreme = l > 0.93 || l < 0.07 ? 0.15 : 1;
      return { c, score: e.n * (0.35 + s) * extreme };
    });
    list.sort((a, b) => b.score - a.score);
    const picked = [];
    for (const e of list) {
      if (picked.every((p) => distance(p, e.c) > 52)) picked.push(e.c);
      if (picked.length === 6) break;
    }
    return picked.map(toHex);
  }

  function buildPalette() {
    if (!swatchesEl) return;
    let colors = [];
    if (ready && readable) {
      try { colors = extractColors(); } catch (e) { colors = []; }
    }
    const fromPhoto = colors.length >= 3;
    if (!fromPhoto) colors = FALLBACK;
    if (paletteLabel) {
      paletteLabel.textContent = fromPhoto
        ? 'Palette extraite de la photo'
        : 'Palette (les couleurs de la photo apparaîtront une fois le site en ligne)';
    }
    swatchesEl.textContent = '';
    colors.forEach((hex) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch';
      b.dataset.hex = hex;
      b.style.background = hex;
      b.title = hex;
      b.setAttribute('aria-label', `Utiliser ${hex} comme couleur du site`);
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => applyTheme(makeTheme(hex)));
      swatchesEl.append(b);
    });
    const saved = savedTheme();
    markSwatch(saved && saved.raw ? saved.raw : null);
  }

  /* ---------- Démarrage ---------- */
  showCurrent();
  if (img.complete) {
    if (img.naturalWidth) prepare(); else unavailable();
  } else {
    img.addEventListener('load', prepare, { once: true });
    img.addEventListener('error', unavailable, { once: true });
  }
})();
