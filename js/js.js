// Typewriter (texte dynamique dans le hero)
const words = ["Portfolio", "Designer", "Graphiste", "Développeur Web", "Étudiant MMI"];
let i = 0;                 // index du mot
let j = 0;                 // index de la lettre
let isDeleting = false;    // état : écriture ou suppression
const speed = 150;         // vitesse normale
const pause = 1000;        // pause après chaque mot

function typeWriter() {
  const dynamic = document.getElementById("dynamic");
  if (!dynamic) return;

  const currentWord = words[i];

  if (!isDeleting) {
    dynamic.textContent = currentWord.substring(0, j + 1);
    j++;

    if (j === currentWord.length) {
      isDeleting = true;
      setTimeout(typeWriter, pause);
      return;
    }
  } else {
    dynamic.textContent = currentWord.substring(0, j - 1);
    j--;

    if (j === 0) {
      isDeleting = false;
      i = (i + 1) % words.length;
    }
  }

  setTimeout(typeWriter, isDeleting ? speed / 2 : speed);
}

typeWriter();

// Année dans le footer
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Fermer le menu mobile après clic sur un lien
document.querySelectorAll(".navbar .nav-link").forEach((link) => {
  link.addEventListener("click", () => {
    const nav = document.getElementById("mainNav");
    if (!nav) return;

    // Si le menu est ouvert (mobile), on le referme
    const isShown = nav.classList.contains("show");
    if (isShown && window.bootstrap) {
      const collapse = window.bootstrap.Collapse.getOrCreateInstance(nav);
      collapse.hide();
    }
  });
});


/* ============================
   NAVBAR JS
   - Active link au scroll (ScrollSpy custom)
   - Ferme le menu mobile au clic
============================ */

document.addEventListener("DOMContentLoaded", () => {
  const nav = document.getElementById("mainNav");
  const navLinks = Array.from(document.querySelectorAll(".navbar .nav-link"));

  // Récupère toutes les sections correspondant aux liens du menu
  const sectionIds = navLinks
    .map((a) => a.getAttribute("href"))
    .filter((href) => href && href.startsWith("#") && href.length > 1);

  const sections = sectionIds
    .map((id) => document.querySelector(id))
    .filter(Boolean);

  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // --- 1) Fermer le menu mobile après clic sur un lien ---
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      // Si on est en mobile et que le menu est ouvert, on ferme
      if (!nav) return;
      const isShown = nav.classList.contains("show");

      if (isShown && window.bootstrap) {
        const collapse = window.bootstrap.Collapse.getOrCreateInstance(nav);
        collapse.hide();
      }
    });
  });

  // --- 2) Mettre le lien actif selon la section visible ---
  const setActiveLink = (id) => {
    navLinks.forEach((a) => {
      const href = a.getAttribute("href");
      a.classList.toggle("active", href === id);
    });
  };

  // Si IntersectionObserver dispo => super propre
  if ("IntersectionObserver" in window && sections.length > 0) {
    const navHeight = document.querySelector(".navbar")?.offsetHeight || 64;

    // On observe quand une section passe le "milieu" de l’écran
    const observer = new IntersectionObserver(
      (entries) => {
        // On prend l'entrée la plus visible
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        if (visible?.target?.id) {
          setActiveLink(`#${visible.target.id}`);
        }
      },
      {
        root: null,
        // Décale la zone d'observation (pour éviter la navbar fixe)
        rootMargin: `-${navHeight + 20}px 0px -45% 0px`,
        threshold: [0.15, 0.25, 0.35, 0.5, 0.65],
      }
    );

    sections.forEach((s) => observer.observe(s));

    // Active au chargement
    const initial = sections.find((s) => window.location.hash === `#${s.id}`);
    if (initial) setActiveLink(`#${initial.id}`);
  } else {
    // Fallback sans IntersectionObserver
    const navHeight = document.querySelector(".navbar")?.offsetHeight || 64;

    const onScroll = () => {
      const scrollPos = window.scrollY + navHeight + 60; // marge

      let currentId = `#${sections[0]?.id || ""}`;
      sections.forEach((sec) => {
        if (sec.offsetTop <= scrollPos) currentId = `#${sec.id}`;
      });

      setActiveLink(currentId);
    };

    window.addEventListener("scroll", prefersReducedMotion ? onScroll : throttle(onScroll, 100));
    onScroll();
  }

  // --- Utilitaire : throttle (évite trop d'appels scroll) ---
  function throttle(fn, wait) {
    let last = 0;
    return function (...args) {
      const now = Date.now();
      if (now - last >= wait) {
        last = now;
        fn.apply(this, args);
      }
    };
  }
});

/* ============================
   COMPÉTENCES
============================ */

document.addEventListener("DOMContentLoaded", () => {
  const skills = document.querySelector("#competences .skills");
  if (!skills) return;

  // Sur desktop tu passes en wrap => pas besoin du carrousel
  const isDesktop = () => window.matchMedia("(min-width: 992px)").matches;

  // Crée UI (flèches + progress) seulement si on est en mode scroll horizontal
  const createUI = () => {
    // Evite doublons
    if (skills.dataset.enhanced === "true") return;

    const section = document.getElementById("competences");
    if (!section) return;

    const prev = document.createElement("button");
    prev.type = "button";
    prev.className = "skills-nav prev";
    prev.setAttribute("aria-label", "Compétences précédentes");
    prev.innerHTML = `<i class="bi bi-chevron-left"></i>`;

    const next = document.createElement("button");
    next.type = "button";
    next.className = "skills-nav next";
    next.setAttribute("aria-label", "Compétences suivantes");
    next.innerHTML = `<i class="bi bi-chevron-right"></i>`;

    const progress = document.createElement("div");
    progress.className = "skills-progress";
    progress.setAttribute("aria-hidden", "true");
    progress.innerHTML = `<span></span>`;

    // Insère dans la section
    section.appendChild(prev);
    section.appendChild(next);
    skills.insertAdjacentElement("afterend", progress);

    skills.dataset.enhanced = "true";

    const bar = progress.querySelector("span");

    const update = () => {
      const max = skills.scrollWidth - skills.clientWidth;
      const ratio = max > 0 ? (skills.scrollLeft / max) : 0;
      if (bar) bar.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;

      // disable buttons aux extrêmes
      prev.disabled = skills.scrollLeft <= 2;
      next.disabled = skills.scrollLeft >= max - 2;
    };

    const scrollByCard = (dir) => {
      // “pas” = largeur d’une carte + gap
      const firstCard = skills.querySelector(".skill-card");
      const gap = 16; // approx, pas critique
      const step = firstCard ? firstCard.getBoundingClientRect().width + gap : 260;
      skills.scrollBy({ left: dir * step, behavior: "smooth" });
    };

    prev.addEventListener("click", () => scrollByCard(-1));
    next.addEventListener("click", () => scrollByCard(1));

    skills.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    requestAnimationFrame(update);

    // -------- Drag-to-scroll (souris) --------
    let isDown = false;
    let startX = 0;
    let startLeft = 0;

    const onDown = (e) => {
      if (isDesktop()) return; // desktop wrap
      isDown = true;
      skills.classList.add("is-dragging");
      startX = e.pageX;
      startLeft = skills.scrollLeft;
    };

    const onMove = (e) => {
      if (!isDown) return;
      const dx = e.pageX - startX;
      skills.scrollLeft = startLeft - dx;
    };

    const onUp = () => {
      isDown = false;
      skills.classList.remove("is-dragging");
    };

    skills.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);

    // Empêche le “ghost drag” des images
    skills.querySelectorAll("img").forEach((img) => {
      img.setAttribute("draggable", "false");
    });

    // -------- Clavier (quand la zone est focus/hover) --------
    skills.tabIndex = 0;
    skills.addEventListener("keydown", (e) => {
      if (isDesktop()) return;

      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollByCard(1);
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollByCard(-1);
      }
    });

    update();
  };

  const destroyUI = () => {
    // Retire UI si on passe en desktop
    const section = document.getElementById("competences");
    if (!section) return;

    section.querySelectorAll(".skills-nav").forEach((el) => el.remove());
    section.querySelectorAll(".skills-progress").forEach((el) => el.remove());
    skills.dataset.enhanced = "false";
    // remet scroll normal
    skills.removeAttribute("tabindex");
  };

  const syncMode = () => {
    if (isDesktop()) {
      destroyUI();
    } else {
      createUI();
    }
  };

  syncMode();
  window.addEventListener("resize", syncMode);
});

/* ============================
   CONTACT — Copier email + toast
============================ */

document.addEventListener("DOMContentLoaded", () => {
  const copyBtn = document.getElementById("copyEmailBtn");
  const toast = document.getElementById("copyToast");

  if (!copyBtn) return;

  const showToast = () => {
    if (!toast) return;
    toast.classList.add("is-show");
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => toast.classList.remove("is-show"), 1400);
  };

  const copyToClipboard = async (text) => {
    // méthode moderne
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    // fallback (si http / anciens navigateurs)
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    ta.style.top = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  };

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.getAttribute("data-email") || "";
    if (!email) return;

    try {
      await copyToClipboard(email);
      showToast();
    } catch (e) {
      // en cas d’échec, on affiche quand même un feedback minimal
      if (toast) {
        toast.textContent = "Impossible de copier ❌";
        showToast();
        setTimeout(() => (toast.textContent = "Email copié ✅"), 1500);
      }
    }
  });
});

/* ============================
   PROJETS — Filtre Web / Graphisme / Vidéo
   HTML attendu :
   - Boutons : .project-filters [data-filter="all|web|graphisme|video"]
   - Cartes : .project-tile   [data-category="web|graphisme|video"]
============================ */

document.addEventListener("DOMContentLoaded", () => {
  const filtersWrap = document.querySelector(".project-filters");
  const filterButtons = Array.from(document.querySelectorAll(".project-filters [data-filter]"));
  const projects = Array.from(document.querySelectorAll(".project-tile"));

  if (!filtersWrap || filterButtons.length === 0 || projects.length === 0) return;

  // Petit helper : récupérer le "tile" depuis n'importe quel élément cliqué
  const getTile = (el) => el?.closest?.(".project-tile");

  // Applique un filtre
  const applyFilter = (filter) => {
    // boutons
    filterButtons.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.filter === filter);
      btn.setAttribute("aria-pressed", btn.dataset.filter === filter ? "true" : "false");
    });

    // cartes
    projects.forEach((tile) => {
      const cat = (tile.dataset.category || "").toLowerCase();
      const show = filter === "all" || cat === filter;

      const col = tile.closest(".project-col") || tile.parentElement; // ton wrapper col
      if (!col) return;

      if (show) {
        // ré-affiche avec animation
        col.classList.remove("is-filtered-out");
        col.removeAttribute("aria-hidden");
      } else {
        col.classList.add("is-filtered-out");
        col.setAttribute("aria-hidden", "true");
      }
    });
  };

  // Click
  filtersWrap.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;

    e.preventDefault();
    const filter = (btn.dataset.filter || "all").toLowerCase();
    applyFilter(filter);
  });

  // Clavier (Enter / Space)
  filtersWrap.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;

    e.preventDefault();
    const filter = (btn.dataset.filter || "all").toLowerCase();
    applyFilter(filter);
  });

  // Init : "all"
  applyFilter("all");
});

/* ============================
   BACK TO TOP — show/hide on scroll
============================ */

document.addEventListener("DOMContentLoaded", () => {
  const btn = document.querySelector(".back-to-top");
  if (!btn) return;

  const threshold = 300;

  const update = () => {
    if (window.scrollY > threshold) {
      btn.classList.add("is-visible");
    } else {
      btn.classList.remove("is-visible");
    }
  };

  window.addEventListener("scroll", update, { passive: true });
  update();
});
