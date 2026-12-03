/* =========================================================
   case.js — pages des projets (« Ce portfolio », Matchigo)
   1. Le sommaire suit la lecture : la partie affichée est mise en évidence.
   2. Les captures s'agrandissent au clic (fenêtre qui se ferme avec ×,
      la touche Échap ou un clic à côté).
   ========================================================= */

/* ---------- 1. Sommaire ---------- */
(() => {
  const links = [...document.querySelectorAll('.toc a[href^="#"]')];
  if (!links.length) return;

  const items = links
    .map((link) => ({ link, section: document.getElementById(link.getAttribute('href').slice(1)) }))
    .filter((item) => item.section);
  let current = null;

  function update() {
    const line = window.innerHeight * 0.35;
    let active = items[0];
    items.forEach((item) => {
      if (item.section.getBoundingClientRect().top <= line) active = item;
    });
    // Tout en bas de la page : la dernière partie
    const doc = document.documentElement;
    if (window.innerHeight + window.scrollY >= doc.scrollHeight - 4) active = items[items.length - 1];
    if (active === current) return;
    current = active;
    items.forEach((item) => {
      if (item === active) item.link.setAttribute('aria-current', 'location');
      else item.link.removeAttribute('aria-current');
    });
  }

  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
})();

/* ---------- 2. Agrandissement des captures ---------- */
(() => {
  const dialog = document.getElementById('lightbox');
  // Sans <dialog> (vieux navigateur), le lien ouvre simplement l'image
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const img = document.getElementById('lightbox-img');
  const caption = document.getElementById('lightbox-caption');
  const body = dialog.querySelector('.lightbox-body');
  const closeBtn = dialog.querySelector('.lightbox-close');

  document.querySelectorAll('a[data-lightbox]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const thumb = link.querySelector('img');
      img.src = link.getAttribute('href');
      img.alt = thumb ? thumb.alt : '';
      caption.textContent = link.dataset.caption || '';
      // Capture de téléphone (data-lightbox="phone") : fenêtre plus étroite, à la forme de l'écran
      dialog.classList.toggle('is-phone', link.dataset.lightbox === 'phone');
      dialog.showModal();
      body.scrollTop = 0;
    });
  });

  closeBtn.addEventListener('click', () => dialog.close());
  // Un clic sur le fond sombre (en dehors de l'image) ferme la fenêtre
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
})();
