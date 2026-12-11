# Portfolio — borisdemay.com

Code source de [www.borisdemay.com](https://www.borisdemay.com) : mon portfolio de développeur, en français et en anglais, avec thème clair et sombre.

## Stack

- **React 18 + TypeScript + Tailwind**, rendu côté serveur (SSR) avec Vite et Express (`server.js`), pour des pages indexables et rapides au premier affichage.
- **i18n** maison (`src/i18n.ts`, `src/assets/translations.json`) : routes `/` en français, `/en` en anglais, balises `hreflang` et `sitemap.xml` générés.
- **Docker** : l'image de production tourne sur un NAS personnel, derrière un tunnel Cloudflare.

## Haute disponibilité

Quand le NAS ne répond pas, un **Cloudflare Worker** (`failover-worker/`) bascule sur une copie statique du site hébergée sur Cloudflare Pages. La copie est régénérée par Cloudflare Pages, relié à ce repo, à chaque push sur `main` : le build enregistre les réponses du vrai serveur SSR (`scripts/build-fallback.mjs`), dans les deux thèmes. Détails : [FAILOVER.md](FAILOVER.md).

```
visiteur → Worker ──▶ NAS (SSR)                 si réponse < 500 en moins de 5 s
                 └──▶ copie statique (Pages)    sinon
```

## CI

`.github/workflows/ci.yml`, sur les runners hébergés par GitHub, à chaque push et pull request : tests du Worker, build SSR et build de la copie statique.

La CI n'a **aucun secret** : la publication de la copie est faite par Cloudflare Pages lui-même (intégration Git sur `main`, sans preview), donc aucun token Cloudflare n'existe côté GitHub ni pendant le build.

## Développement

```bash
npm install
npm run dev          # serveur SSR de développement sur http://localhost:5173
npm test             # tests du Worker de secours
npm run build        # build client + serveur
```

Production locale : `docker compose up -d --build portfolio` (écoute sur `127.0.0.1:5173` ; `BIND_ADDR` dans un `.env` pour une autre adresse).

## Déploiement

Le NAS n'est pas joignable par GitHub et la CI n'y a aucun accès : c'est le serveur qui vient chercher les mises à jour. Une tâche planifiée sur le NAS, hors du repo, surveille `main` (prod) et `dev` (préprod) chaque minute. Quand une branche avance, elle :

1. vérifie que le commit est signé par une clé de confiance. La liste des clés est rangée sur le serveur, pas sur GitHub : un compte GitHub compromis ne suffit pas à faire tourner du code sur le serveur ;
2. attend que la CI GitHub du commit soit verte ;
3. refuse tout changement de `docker-compose.yml` qui n'a pas été approuvé sur le serveur (un push ne peut pas donner plus de droits au conteneur). Compose est lancé avec ce seul fichier : un `compose.yaml` ou un fichier d'override ajouté au repo est ignoré ;
4. reconstruit le service, puis vérifie que le site répond ;
5. revient à l'image précédente s'il ne répond pas.

Il n'y a ni token, ni runner, ni port ouvert. `./deploy.sh prod|preprod` reste disponible pour un déploiement à la main.
