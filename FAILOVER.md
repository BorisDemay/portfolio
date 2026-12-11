# Secours quand le NAS est down

Quand le NAS ne répond pas, `www.borisdemay.com` est servi par une copie statique hébergée sur **Cloudflare Pages**, construite et publiée par Cloudflare à chaque push sur `main`. Le NAS, lui, se met à jour avec `deploy.sh` : lancer le déploiement après chaque push sur `main` pour que la prod et la copie restent identiques, CV compris.

## Fonctionnement

```
visiteur → Worker « portfolio-failover » (route www.borisdemay.com/*)
             ├─ NAS via le tunnel (NAS_ORIGIN) répond < 500 en moins de 5 s
             │    → réponse du NAS            (X-Failover-Source: nas)
             └─ sinon (tunnel coupé = 530, 502, 504, timeout…)
                  → copie statique sur portfolio-890.pages.dev
                                                (X-Failover-Source: pages)
```

`www.borisdemay.com` est un domaine personnalisé du projet Pages (portfolio-890.pages.dev) : le Worker passe devant, et c'est lui qui va chercher le NAS sur `NAS_ORIGIN`, une route du tunnel Cloudflare du NAS. Ce nom d'hôte n'est ni versionné ni affiché dans les logs de la CI : c'est un secret du Worker (`npx wrangler secret put NAS_ORIGIN` dans `failover-worker/`, une seule fois). Sans lui, le Worker ne sert que la copie et l'écrit dans ses logs.

> Avant décembre 2026, la copie Pages était publiée à la main et datait du 4 septembre : pendant une panne, le site servait l'ancien CV. Elle est maintenant reconstruite à chaque push sur `main`.

- **Copie statique** : `npm run build && npm run build:fallback` → `dist/static`.
  Le script `scripts/build-fallback.mjs` lance le vrai `server.js` et enregistre ses réponses. Chaque page existe en thème clair et en thème sombre (`/theme-dark/…`), et le Worker choisit selon le cookie `theme`.
- **Worker** : `failover-worker/` (tests : `npm test`). Il transmet au NAS la requête complète (méthode, cookies, corps) et ne rejoue sur la copie que les GET et HEAD. Les réponses de secours ne sont pas mises en cache.
- **Publication** : le projet Pages est relié à ce repo (intégration Git de Cloudflare, branche `main`, previews désactivées). Cloudflare lance `npm run build && npm run build:fallback` et publie `dist/static`. L'étape de build ne reçoit aucun token : il n'y a aucun secret Cloudflare ni dans GitHub ni dans le build.
- **CI GitHub** : `.github/workflows/ci.yml` ne fait que tester et construire, sans secret.

## Mise en place (une seule fois)

1. **Projet Pages** : Workers & Pages → Create → Pages → *Import an existing Git repository* → ce repo. Build command `npm run build && npm run build:fallback`, output `dist/static`, variable `NODE_VERSION` = contenu de `.nvmrc`. Dans Settings → Builds → Branch control : *Preview branches* = None. L'app GitHub de Cloudflare n'a accès qu'à ce repo.
2. **Worker** : il change rarement et se déploie à la main, depuis `failover-worker/` : `npx wrangler@4 deploy` (token avec Workers Scripts et Workers Routes). `NAS_ORIGIN` est un secret du Worker (`npx wrangler secret put NAS_ORIGIN`), `FALLBACK_ORIGIN` est dans `wrangler.toml`.
3. Laisser **Always Online** désactivé (dashboard → borisdemay.com → Caching → Configuration) : le Worker s'occupe des pannes.

## Tester

```bash
# La copie seule
curl -I https://portfolio-890.pages.dev/en/agora

# En prod, une réponse servie par le secours a cet en-tête
curl -sI https://www.borisdemay.com/ | grep -i x-failover-source
```

Pour simuler une panne : `docker stop portfolio` sur le NAS, vérifier que le site répond avec `x-failover-source: pages`, puis `docker start portfolio`.

## Limites

- Toutes les requêtes passent par le Worker (offre gratuite : 100 000 par jour).
- Sans cookie de thème, la page arrive en clair puis bascule en sombre si le système est en sombre, comme en prod.
