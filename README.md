# Salute! — Concept « BOTTEGA, Édition Villejuif »

Deuxième proposition de refonte, **volontairement à l'opposé** de la première
(`../redesign-concept/`, sombre & cinématographique). À présenter en parallèle du
site actuel (`../website/`) — rien n'est modifié ailleurs.

## L'idée

Le site pensé comme une **publication imprimée** sur une vraie épicerie italienne :
un éditorial d'*alimentari*. Fond papier crème, encre, **un seul** accent terracotta,
et un détail typographique en **monospace façon registre de comptoir** (catégories,
provenance, format « au poids / à la coupe / cuit sur place » — jamais de prix
inventés). Grille éditoriale asymétrique, filets fins, photographies cadrées comme
des planches légendées.

C'est un parti-pris de **design director** : fuir le « beau site IA » par défaut
(dark mode + serif + WebGL + curseur custom — devenu un template) et lui opposer
quelque chose de **lumineux, éditorial, retenu et utilisable**, parce que c'est un
site vitrine.

## Partis-pris

- **Lumière papier** au lieu du dark premium.
- **Système typographique à point de vue** : *Bricolage Grotesque* (titres) / *Newsreader*
  (lecture, italiques) / *Space Mono* (détail-registre : numéros, provenance, légendes).
- **La sélection = un index éditorial** (liste numérotée + photo qui se révèle dans un
  cadre fixe au survol), pas un carrousel de cartes.
- **Retrait assumé** : pas de curseur custom, pas de preloader à compteur, pas de
  glow/glass. Motion GSAP discrète et au service du contenu. Pas de WebGL — le concept
  ne le demande pas.
- Cadrage **masthead / colophon** de magazine (N°01, Édition Villejuif), grain papier.

## Stack

- **GSAP** (ScrollTrigger + SplitText) + **Lenis** — révélations sobres, transition de
  page, menu mobile, index→aperçu.
- **Aucun build**, HTML/CSS/JS statiques, librairies via CDN.
- Dégrade proprement : `prefers-reduced-motion` montre les états finaux, et tout le
  contenu reste lisible sans JS.

## Contenu

- `index.html` — couverture éditoriale, manifeste « Lunigiana », **index produits**
  (liste + aperçu), traiteur, avis 4,9/5, colophon/visite (horaires en direct).
- `epicerie.html` — le **catalogue** : 14 planches filtrables par rayon, avec
  transition de page depuis l'accueil.
- `assets/` — CSS, JS et **les photos existantes** (mêmes visuels que le site actuel,
  cadrés différemment).

## Comment l'ouvrir

```bash
cd redesign-bottega
python3 -m http.server 4322
# puis ouvrir http://localhost:4322
```

ou `npx serve redesign-bottega`. (Un serveur local suffit ; pas de dépendance WebGL ici,
donc l'ouverture directe du fichier fonctionne aussi, à l'exception du chargement des
polices/CDN qui nécessite une connexion.)

## Statut

Concept de démonstration (`noindex`). Si la direction est retenue, elle se réimplémente
dans la stack de production (Next.js + TinaCMS) en réutilisant les standards SEO /
RGPD / accessibilité du projet.
