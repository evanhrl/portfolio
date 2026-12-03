/* =========================================================
   film.js — les projets défilent à l'horizontale
   Sur grand écran, la section reste collée en haut de l'écran
   et le scroll vertical fait avancer la « bande » de projets,
   comme l'enregistrement de l'onglet Performance des DevTools.
   Sur mobile (ou avec les mouvements réduits) : simple glissement
   horizontal au doigt.
   ========================================================= */
(() => {
  const section = document.getElementById('projets');
  const sticky = document.getElementById('film-sticky');
  const viewport = document.getElementById('film-viewport');
  const track = document.getElementById('film-track');
  const ruler = document.getElementById('film-ruler');
  const playhead = document.getElementById('playhead');
  const timeEl = document.getElementById('playhead-time');
  const countEl = document.getElementById('film-count');
  if (!section || !sticky || !viewport || !track) return;

  const frames = [...track.querySelectorAll('.frame')];
  const head = section.querySelector('.film-head');
  const mq = window.matchMedia('(min-width: 900px) and (min-height: 700px) and (prefers-reduced-motion: no-preference)');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const MS_PER_PX = 2; // échelle « temps » de la règle
  let horizontal = false;
  let travel = 0;
  let offset = 0;
  let active = -1;

  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const ms = (px) => `${Math.round(px * MS_PER_PX).toLocaleString('fr-FR')} ms`;

  function alignPadding() {
    // La bande commence sous le titre, quelle que soit la largeur de l'écran
    const left = head ? Math.max(16, Math.round(head.getBoundingClientRect().left)) : 16;
    track.style.paddingLeft = `${left}px`;
    track.style.paddingRight = `${left}px`;
    track.style.scrollPaddingLeft = `${left}px`;
  }

  function buildRuler(width) {
    if (!ruler) return;
    ruler.textContent = '';
    ruler.style.width = `${width}px`;
    for (let x = 0; x < width; x += 200) {
      const tick = document.createElement('span');
      tick.style.left = `${x}px`;
      tick.textContent = ms(x);
      ruler.append(tick);
    }
  }

  // La tête de lecture glisse du centre de la 1re frame (début) au centre de la dernière (fin) :
  // chaque frame passe donc exactement sous elle, une à une.
  let headX = 0;
  function centers() {
    const first = frames[0];
    const last = frames[frames.length - 1];
    return {
      c0: first.offsetLeft + first.offsetWidth / 2,
      cN: last.offsetLeft + last.offsetWidth / 2,
    };
  }

  function playheadX() {
    return horizontal ? headX : viewport.clientWidth * 0.3;
  }

  function setActive(i) {
    if (i === active) return;
    active = i;
    frames.forEach((f, j) => {
      f.classList.toggle('is-active', j === i);
      if (j === i) f.classList.add('is-seen');
    });
    if (countEl) countEl.textContent = `frame ${i + 1} / ${frames.length}`;
    section.dataset.crumb = `article.frame-${String(i).padStart(2, '0')}`;
    document.dispatchEvent(new CustomEvent('eh:crumb'));
  }

  function detectActive() {
    const vp = viewport.getBoundingClientRect();
    const x = vp.left + playheadX();
    let best = 0;
    let bestDist = Infinity;
    frames.forEach((f, i) => {
      const r = f.getBoundingClientRect();
      const d = x < r.left ? r.left - x : x > r.right ? x - r.right : 0;
      if (d < bestDist) { bestDist = d; best = i; }
    });
    if (timeEl) timeEl.textContent = ms(offset + playheadX());
    setActive(best);
  }

  function update() {
    if (!horizontal) return;
    const top = section.getBoundingClientRect().top;
    const p = travel > 0 ? clamp(-top / travel, 0, 1) : 0;
    offset = p * travel;
    const t = `translate3d(${-offset}px, 0, 0)`;
    track.style.transform = t;
    if (ruler) ruler.style.transform = t;
    const { c0, cN } = centers();
    headX = c0 + p * (cN - travel - c0);
    if (playhead) playhead.style.transform = `translateX(${headX.toFixed(1)}px)`;
    detectActive();
  }

  function measure() {
    alignPadding();
    horizontal = mq.matches;
    section.classList.toggle('is-horizontal', horizontal);
    if (!horizontal) {
      section.style.height = '';
      track.style.transform = '';
      if (ruler) ruler.style.transform = '';
      if (playhead) playhead.style.transform = '';
      detectActive();
      return;
    }
    travel = Math.max(0, track.offsetWidth - viewport.clientWidth);
    section.style.height = `${Math.round(travel + sticky.offsetHeight)}px`;
    buildRuler(track.offsetWidth);
    update();
  }

  /* Position de scroll qui amène une frame sous la tête de lecture */
  function scrollTargetFor(frame) {
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    const { c0, cN } = centers();
    const c = frame.offsetLeft + frame.offsetWidth / 2;
    const p = cN > c0 ? clamp((c - c0) / (cN - c0), 0, 1) : 0;
    return sectionTop + p * travel;
  }

  function flash(frame) {
    frame.classList.remove('is-flash');
    void frame.offsetWidth; // relance l'animation
    frame.classList.add('is-flash');
    setTimeout(() => frame.classList.remove('is-flash'), 2100);
  }

  /* Amène une frame à l'écran (utilisé par les liens #projet-XX) */
  function reveal(id) {
    const frame = document.getElementById(id);
    if (!frame || !frames.includes(frame)) return false;
    const behavior = reduceMotion.matches ? 'auto' : 'smooth';
    if (horizontal) {
      window.scrollTo({ top: scrollTargetFor(frame), behavior });
      setTimeout(() => flash(frame), behavior === 'smooth' ? 650 : 0);
    } else {
      section.scrollIntoView({ behavior, block: 'start' });
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      track.scrollTo({ left: frame.offsetLeft - pad, behavior });
      setTimeout(() => flash(frame), behavior === 'smooth' ? 500 : 0);
    }
    return true;
  }

  // Tous les liens vers un projet (#projet-01…) passent par reveal()
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#projet-"]');
    if (!link) return;
    if (reveal(link.getAttribute('href').slice(1))) e.preventDefault();
  });

  // Navigation au clavier : la frame qui reçoit le focus vient sous la tête de lecture
  track.addEventListener('focusin', (e) => {
    if (!horizontal) return;
    const frame = e.target.closest('.frame');
    if (frame) window.scrollTo({ top: scrollTargetFor(frame), behavior: 'instant' });
  });

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  track.addEventListener('scroll', () => { if (!horizontal) detectActive(); }, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  mq.addEventListener?.('change', measure);
  if ('ResizeObserver' in window) new ResizeObserver(() => measure()).observe(viewport);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

  window.EH = window.EH || {};
  window.EH.film = { reveal };

  measure();
  if (active === -1) setActive(0);
})();
