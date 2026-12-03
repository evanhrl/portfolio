/* =========================================================
   console.js — une vraie petite console
   On tape une commande (ou on clique une suggestion) et elle répond.
   Aucune commande n'est exécutée comme du vrai JavaScript (pas d'eval) :
   chaque commande connue a sa réponse, le reste renvoie une erreur
   façon DevTools.
   ========================================================= */
(() => {
  const form = document.getElementById('repl-form');
  const input = document.getElementById('repl-cmd');
  const log = document.getElementById('repl-log');
  if (!form || !input || !log) return;

  const LINKEDIN = 'https://www.linkedin.com/in/evan-harel-a94551359/';
  const EMAIL = 'evan.harel2306@gmail.com';

  const history = [];
  let historyIndex = 0;

  /* ---------- Petits constructeurs d'affichage ---------- */
  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  const str = (text) => el('span', 'str', `"${text}"`);
  const num = (text) => el('span', 'num', String(text));
  const key = (text) => el('span', 'key', text);
  function link(text, href, options = {}) {
    const a = el('a', '', text);
    a.href = href;
    if (options.download) a.setAttribute('download', '');
    if (options.external) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  }
  function commandButton(cmd) {
    const b = el('button', 'cmd', cmd);
    b.type = 'button';
    b.addEventListener('click', () => run(cmd));
    return b;
  }
  function line(parts, className) {
    const p = el('p', `repl-line${className ? ` ${className}` : ''}`);
    (Array.isArray(parts) ? parts : [parts]).forEach((part) => {
      p.append(typeof part === 'string' ? document.createTextNode(part) : part);
    });
    log.append(p);
  }

  /* ---------- Les commandes ---------- */
  const HELP = [
    ['evan', 'le résumé'],
    ['evan.formation', 'mon parcours'],
    ['evan.stage', 'le stage que je cherche'],
    ['evan.projets', 'la liste des projets'],
    ['evan.competences', 'mes outils'],
    ['evan.contact()', 'me contacter'],
    ['evan.cv()', 'télécharger mon CV'],
    ['clear()', 'vider la console'],
  ];

  const COMMANDS = {
    'help()': () => {
      line('Commandes disponibles :', 'muted');
      HELP.forEach(([cmd, desc]) => line([commandButton(cmd), `  // ${desc}`]));
    },
    evan: () => {
      line(['{ ', key('nom'), ': ', str('Evan Harel'), ', ', key('formation'), ': ', str('BUT MMI 3'), ', ',
        key('priorite'), ': ', str('dev web front-end'), ', ', key('stage'), ': ', str('février 2027'), ' }']);
    },
    'evan.nom': () => line(str('Evan Harel')),
    'evan.formation': () => {
      line(str('BUT MMI — 3e année'));
      line(str('Bac STI2D, spécialité ITEC'));
    },
    'evan.stage': () => {
      line(['{ ', key('duree'), ': ', str('12 à 16 semaines'), ', ', key('debut'), ': ', str('février 2027'), ' }']);
      line(['{ ', key('zone'), ': ', str('Rouen / Eure'), ', ', key('domaine'), ': ', str('développement web en priorité'), ' }']);
      line(['→ ', commandButton('evan.contact()')], 'muted');
    },
    'evan.projets': () => {
      // La liste suit les projets de la page : un projet ajouté apparaît ici tout seul
      const frames = [...document.querySelectorAll('#film-track .frame:not(.frame-soon)')];
      line(['Array(', num(frames.length), ')'], 'muted');
      frames.forEach((frame, i) => {
        const title = frame.querySelector('.frame-title');
        const slug = (title ? title.textContent : frame.id).trim().toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        line(['  ', num(i), ': ', link(slug, `#${frame.id}`)]);
      });
    },
    'evan.competences': () => {
      const total = document.querySelectorAll('#skills-table tbody tr[data-cat]').length;
      line(['Array(', num(total), ') — la liste est dans la partie ', link('Compétences', '#competences'), '.']);
    },
    'evan.contact()': () => {
      line(['mail     ', link(EMAIL, `mailto:${EMAIL}`)]);
      line(['linkedin ', link('LinkedIn', LINKEDIN, { external: true })]);
    },
    'evan.cv()': () => line(['↓ ', link('Télécharger cv.pdf', 'cv.pdf', { download: true })]),
    'clear()': () => {
      log.textContent = '';
      line('Console vidée.', 'muted');
    },
    'document.title': () => line(str(document.title)),
    'window.innerwidth': () => line(num(window.innerWidth)),
    'cafe()': () => line('Café en préparation… le code sera prêt juste après.', 'muted'),
  };

  const ALIASES = {
    help: 'help()', '?': 'help()', clear: 'clear()', cls: 'clear()',
    'evan.contact': 'evan.contact()', 'contact()': 'evan.contact()', contact: 'evan.contact()',
    'evan.cv': 'evan.cv()', 'cv()': 'evan.cv()', cv: 'evan.cv()',
    'coffee()': 'cafe()', 'café()': 'cafe()',
  };

  function resolve(raw) {
    let k = raw.trim().replace(/;+$/, '').trim().toLowerCase();
    if (ALIASES[k]) k = ALIASES[k];
    if (COMMANDS[k]) return COMMANDS[k];
    if (k.endsWith('()') && COMMANDS[k.slice(0, -2)]) return COMMANDS[k.slice(0, -2)];
    if (COMMANDS[`${k}()`]) return COMMANDS[`${k}()`];
    return null;
  }

  function run(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    history.push(cmd);
    historyIndex = history.length;
    line([el('span', 'p', '>'), cmd], 'echo');

    const fn = resolve(cmd);
    const lower = cmd.toLowerCase();
    if (fn) {
      fn();
    } else if (lower.startsWith('sudo')) {
      line('Permission refusée. Mais un stage, ça se négocie : evan.contact()', 'warn');
    } else {
      const name = cmd.replace(/[;\s]+$/, '').replace(/\(.*$/, '');
      line(`Uncaught ${cmd.includes('(') ? `TypeError: ${name} is not a function` : `ReferenceError: ${name} is not defined`}`, 'error');
      line(['Tape ', commandButton('help()'), ' pour voir les commandes.'], 'muted');
    }
    log.scrollTop = log.scrollHeight;
  }

  /* ---------- Saisie ---------- */
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    run(input.value);
    input.value = '';
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
    } else if (e.key === 'ArrowDown' && history.length) {
      e.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] || '';
    } else if (e.key === 'Tab' && input.value.trim()) {
      // Complétion, comme dans la vraie console
      const start = input.value.trim().toLowerCase();
      const match = Object.keys(COMMANDS).find((c) => c.startsWith(start) && c !== start);
      if (match) {
        e.preventDefault();
        input.value = match;
      }
    }
  });

  document.querySelectorAll('.repl-suggest [data-cmd]').forEach((b) => {
    b.addEventListener('click', () => run(b.dataset.cmd));
  });
})();
