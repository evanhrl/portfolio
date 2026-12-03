/* =========================================================
   inspector.js — le bouton « Mode inspecteur »
   Quand il est sur ON, la classe .inspect-on est posée sur <html>.
   Le CSS affiche alors, au survol, le cadre et l'étiquette des
   éléments qui ont un attribut data-i (ex. data-i="article.projet-01").
   ========================================================= */
(() => {
  const STORAGE_KEY = 'eh-inspecteur';
  const root = document.documentElement;
  const toggles = document.querySelectorAll('.inspect-toggle');

  // État mémorisé d'une visite à l'autre (si le navigateur le permet)
  let isOn = true;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved !== null) isOn = saved === '1';
  } catch (e) { /* stockage indisponible : on garde ON */ }

  function setOn(value) {
    isOn = value;
    root.classList.toggle('inspect-on', isOn);
    toggles.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isOn));
      const state = btn.querySelector('.inspect-state');
      if (state) state.textContent = isOn ? 'ON' : 'OFF';
    });
    try { localStorage.setItem(STORAGE_KEY, isOn ? '1' : '0'); } catch (e) { /* rien */ }
  }

  toggles.forEach((btn) => btn.addEventListener('click', () => setOn(!isOn)));
  setOn(isOn);

  // Petit message pour ceux qui ouvrent la vraie console
  console.log(
    '%c<EH />%c Tu inspectes vraiment mon site ? On devrait travailler ensemble : evan.harel2306@gmail.com',
    'font: 700 16px monospace; color: #1765CC;',
    'font: 14px sans-serif;'
  );
})();
