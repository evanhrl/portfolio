/* =========================================================
   hero.js — le nom se met en forme sous les yeux du visiteur
   Au chargement, le h1 démarre « brut » puis chaque propriété
   CSS du panneau Styles s'applique l'une après l'autre.
   Le visiteur peut ensuite cocher / décocher chaque propriété.
   ========================================================= */
(() => {
  const root = document.documentElement;
  const nom = document.getElementById('nom');
  const counter = document.getElementById('name-count');
  const replayBtn = document.querySelector('.replay:not(#accent-reset)');
  const colorValue = document.getElementById('col-val');
  const boxes = [...document.querySelectorAll('.props input[data-prop]')];
  if (!nom || !boxes.length) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FIRST_DELAY = 700; // ms avant la 1re propriété
  const STEP = 550;        // ms entre deux propriétés
  let timers = [];

  function updateCounter() {
    const n = boxes.filter((b) => b.checked).length;
    if (counter) counter.textContent = `styles appliqués : ${n}/${boxes.length}`;
  }

  function apply(box, on) {
    box.checked = on;
    nom.classList.toggle(`off-${box.dataset.prop}`, !on);
    updateCounter();
  }

  function stop() {
    timers.forEach(clearTimeout);
    timers = [];
  }

  function play() {
    stop();
    boxes.forEach((b) => apply(b, false));
    if (reduceMotion) {
      boxes.forEach((b) => apply(b, true));
      return;
    }
    boxes.forEach((b, i) => {
      timers.push(setTimeout(() => apply(b, true), FIRST_DELAY + i * STEP));
    });
  }

  boxes.forEach((b) => {
    b.addEventListener('change', () => {
      stop();
      apply(b, b.checked);
    });
  });
  if (replayBtn) replayBtn.addEventListener('click', play);

  // La valeur « color » du panneau suit la couleur choisie à la pipette
  function syncColor() {
    if (!colorValue) return;
    const value = getComputedStyle(root).getPropertyValue('--accent').trim();
    if (value) colorValue.textContent = value.toUpperCase();
  }
  document.addEventListener('eh:accent', syncColor);
  syncColor();

  play();
})();
