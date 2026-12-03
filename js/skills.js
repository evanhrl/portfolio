/* =========================================================
   skills.js — le tableau des compétences
   Onglets par domaine + recherche, avec le nombre de
   compétences affichées. Les liens vers les projets
   (#projet-XX) sont gérés par film.js.
   ========================================================= */
(() => {
  const table = document.getElementById('skills-table');
  if (!table) return;

  const rows = [...table.querySelectorAll('tbody tr[data-cat]')];
  const empty = document.getElementById('skills-empty');
  const tabs = [...document.querySelectorAll('.skills-tabs button[data-cat]')];
  const search = document.getElementById('skills-search');
  const count = document.getElementById('skills-count');
  let category = 'all';

  // Les nombres des onglets se calculent tout seuls (si tu ajoutes une ligne, ils suivent)
  tabs.forEach((tab) => {
    const n = tab.querySelector('.n');
    if (!n) return;
    n.textContent = tab.dataset.cat === 'all'
      ? rows.length
      : rows.filter((r) => r.dataset.cat === tab.dataset.cat).length;
  });

  // Recherche sans tenir compte des accents ni des majuscules
  const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  function apply() {
    const query = normalize(search ? search.value.trim() : '');
    let visible = 0;
    rows.forEach((row) => {
      const okCategory = category === 'all' || row.dataset.cat === category;
      const okText = !query || normalize(row.textContent).includes(query);
      const show = okCategory && okText;
      row.hidden = !show;
      if (show) visible += 1;
    });
    if (empty) empty.hidden = visible > 0;
    if (count) {
      count.textContent = visible === rows.length
        ? `${rows.length} compétences`
        : `${visible} sur ${rows.length} compétences`;
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      category = tab.dataset.cat;
      tabs.forEach((t) => t.setAttribute('aria-pressed', String(t === tab)));
      apply();
    });
  });
  if (search) search.addEventListener('input', apply);

  apply();
})();
