# Portfolio — Evan Harel

Portfolio d'Evan Harel, étudiant en BUT MMI 3e année, développeur web front-end.
Le site se visite comme on inspecte une page web.

En ligne : https://evanhrl.github.io/portfolio/

## Ce qu'on peut y faire

- **Accueil** : le nom se met en forme propriété CSS par propriété CSS ; le panneau Styles permet de les cocher / décocher.
- **Présentation** : la photo est au centre d'un box model en vue 3D qui s'aplatit au scroll. Une pipette lit les couleurs de la photo : la couleur choisie devient l'accent de tout le site (ajustée pour garder un contraste lisible).
- **Projets** : défilement horizontal piloté par le scroll, façon onglet Performance (règle en ms, tête de lecture).
- **Compétences** : un tableau simple (nom, explication, domaine, projets où la compétence a servi), avec des onglets par domaine et une recherche.
- **Console** : on peut taper des commandes (`help()`, `evan.stage`, `evan.contact()`…).
- **Barre du bas** : fil d'Ariane façon DevTools qui suit la section affichée.
- **Mode inspecteur** : étiquettes au survol des éléments qui ont un attribut `data-i`.

## Fichiers

| Fichier | Rôle |
| --- | --- |
| `index.html` | Page principale |
| `projet.html` | Le projet « Ce portfolio » expliqué simplement |
| `matchigo.html` | Le projet Matchigo (site du club de foot du FAR) |
| `style.css` | Tout le style |
| `js/inspector.js` | Bouton Mode inspecteur |
| `js/hero.js` | Panneau Styles du nom |
| `js/scroll.js` | Apparitions au scroll, calques 3D, barre DevTools |
| `js/film.js` | Défilement horizontal des projets |
| `js/picker.js` | Pipette, palette, contraste de la couleur d'accent |
| `js/skills.js` | Filtres du tableau des compétences |
| `js/console.js` | Console interactive |
| `js/case.js` | Sommaire des pages projet et agrandissement des captures |
| `img/evan.png` | Photo détourée, fond transparent (provisoire, à remplacer) |
| `img/projet-portfolio/` | Captures du design du portfolio (aperçu + image en entier) |
| `img/matchigo/` | Captures de Matchigo sur téléphone (aperçu, image en entier, et petites images pour la couverture) |
| `cv.pdf` | CV à télécharger |
| `favicon.svg` | Icône de l'onglet |

HTML, CSS et JavaScript, sans framework ni étape de build. Hébergé sur GitHub Pages.
Les animations respectent le réglage « réduire les animations » du système.

## À compléter

Chercher `TODO` dans les fichiers :

- remplacer `img/evan.png` par ta photo détourée : PNG à fond transparent, format portrait (idéalement 800 × 1000 px), même nom ;
- ajouter les prochains projets à la place de la frame « La suite arrive » (frame 02 dans `index.html`), puis remettre leurs liens dans le tableau des compétences ;
- ajuster la liste des compétences, leurs explications et leurs projets (« Cours de BUT MMI » quand il n'y a pas de projet) ;
- relire le texte de présentation ;
- les captures de Matchigo ont été faites avec un club de test (« TEST Portfolio FC », joueurs et clubs adverses inventés) : tu peux le supprimer de Matchigo, ou le garder pour refaire des captures plus tard.

La pipette ne lit les couleurs de la photo qu'une fois le site en ligne : en ouvrant `index.html` directement depuis l'ordinateur, le navigateur bloque la lecture des pixels (la loupe et la palette par défaut fonctionnent quand même).
