/* =========================================================
   scroll.js — tout ce qui réagit au scroll
   1. Apparitions des blocs .reveal
   2. « Scan » des sections : leur sélecteur se tape, avec leurs dimensions
   3. Barre DevTools en bas : fil d'Ariane de la section visible + mesures
   4. Calques 3D autour de la photo, qui s'aplatissent en arrivant
   ========================================================= */
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const hasIO = 'IntersectionObserver' in window;

  /* ---------- 1. Apparitions ---------- */
  const reveals = document.querySelectorAll('.reveal');
  if (hasIO) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- 2. Scan des sections ---------- */
  const sections = [...document.querySelectorAll('[data-sel]')];

  function scan(el) {
    const dims = el.querySelector('.sec-tag .dims');
    if (dims) {
      const r = el.getBoundingClientRect();
      dims.textContent = ` · ${Math.round(r.width)} × ${Math.round(r.height)}`;
    }
    el.classList.add('is-scanned');
  }

  if (hasIO) {
    const scanIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        scan(entry.target);
        scanIO.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -25% 0px', threshold: 0 });
    sections.forEach((s) => scanIO.observe(s));
  } else {
    sections.forEach(scan);
  }

  /* ---------- 3. Barre DevTools ---------- */
  const crumbs = document.getElementById('crumbs');
  const mVp = document.getElementById('m-vp');
  const mY = document.getElementById('m-y');
  const mPc = document.getElementById('m-pc');
  const progress = document.getElementById('devbar-progress');
  let lastPath = '';

  function currentSection() {
    if (!sections.length) return null;
    const doc = document.documentElement;
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) return sections[sections.length - 1];
    const line = window.innerHeight * 0.4;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) return s;
    }
    return sections[0];
  }

  function renderCrumbs(section) {
    if (!crumbs || !section) return;
    const parts = [['html', '#top'], ['body', '#top']];
    if (section.closest('main')) parts.push(['main', '#main']);
    parts.push([section.dataset.sel, `#${section.id}`]);
    if (section.dataset.crumb) parts.push([section.dataset.crumb, `#${section.id}`]);
    const key = parts.map((p) => p[0]).join('>');
    if (key === lastPath) return;
    lastPath = key;

    crumbs.textContent = '';
    parts.forEach(([label, href], i) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      if (i === parts.length - 1) a.setAttribute('aria-current', 'location');
      li.append(a);
      crumbs.append(li);
    });
  }

  function updateBar() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    if (mVp) mVp.textContent = `${window.innerWidth} × ${window.innerHeight}`;
    if (mY) mY.textContent = `scrollY ${Math.round(window.scrollY)}px`;
    if (mPc) mPc.textContent = `${Math.round(ratio * 100)} %`;
    if (progress) progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    renderCrumbs(currentSection());
  }

  /* ---------- 4. Calques 3D autour de la photo ---------- */
  const layers = document.getElementById('layers');
  const stage = layers ? layers.parentElement : null;

  function updateLayers() {
    if (!layers || !stage) return;
    if (reduceMotion.matches) {
      layers.style.setProperty('--x', '0');
      layers.dataset.flat = 'true';
      return;
    }
    // On mesure le conteneur (non transformé) pour éviter tout effet de boucle
    const r = stage.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress3d = (r.top + r.height / 2 - vh * 0.5) / (vh * 0.55);
    const x = Math.min(1, Math.max(0, progress3d));
    layers.style.setProperty('--x', x.toFixed(3));
    layers.dataset.flat = x < 0.02 ? 'true' : 'false';
  }

  /* ---------- Boucle ---------- */
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      updateBar();
      updateLayers();
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  // Les autres scripts (projets, onglets) signalent un changement de fil d'Ariane
  document.addEventListener('eh:crumb', () => { lastPath = ''; onScroll(); });
  reduceMotion.addEventListener?.('change', onScroll);
  onScroll();
})();
