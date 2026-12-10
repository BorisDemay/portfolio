# Secours quand le NAS est down

Quand le NAS ne répond pas, `www.borisdemay.com` est servi par une copie statique hébergée sur **Cloudflare Pages**, mise à jour à chaque push sur `main`. Elle a donc toujours le même contenu que la prod, CV compris.

## Fonctionnement

```
visiteur → Worker « portfolio-failover » (route www.borisdemay.com/*)
             ├─ NAS via le tunnel (origin.example.com) répond < 500 en moins de 5 s
             │    → réponse du NAS            (X-Failover-Source: nas)
             └─ sinon (tunnel coupé = 530, 502, 504, timeout…)
                  → copie statique sur borisdemay-portfolio.pages.dev
                                                (X-Failover-Source: pages)
```

`www.borisdemay.com` est un domaine personnalisé du projet Pages `borisdemay-portfolio` : le Worker passe devant, et c'est lui qui va chercher le NAS sur `origin.example.com` (route du tunnel `nas-tunnel`). Ne supprime pas cette route.

> Avant décembre 2026, la copie Pages était publiée à la main et datait du 4 septembre : pendant une panne, le site servait l'ancien CV. Elle est maintenant republiée par la CI à chaque push sur `main`.

- **Copie statique** : `npm run build && npm run build:fallback` → `dist/static`.
  Le script `scripts/build-fallback.mjs` lance le vrai `server.js` et enregistre ses réponses. Chaque page existe en thème clair et en thème sombre (`/theme-dark/…`), et le Worker choisit selon le cookie `theme`.
- **Worker** : `failover-worker/` (tests : `npm test`). Il ne rejoue que les requêtes GET et HEAD. Il transmet au NAS la requête complète (méthode, cookies, corps) et ne rejoue sur la copie que les GET et HEAD. Les réponses de secours ne sont pas mises en cache.
- **CI** : le job `fallback` de `.github/workflows/deploy.yml` tourne sur les runners GitHub (pas sur le NAS), publie la copie puis déploie le Worker.

## Mise en place (une seule fois)

1. **Token API Cloudflare** (My Profile → API Tokens → Create Token → Custom), avec ces permissions :
   - Account → Cloudflare Pages → Edit
   - Account → Workers Scripts → Edit
   - Zone → Workers Routes → Edit (zone `borisdemay.com`)
2. Dans GitHub (repo → Settings → Secrets and variables → Actions) :
   - secret `CLOUDFLARE_API_TOKEN` = le token
   - variable `CLOUDFLARE_ACCOUNT_ID` = l'ID du compte (visible dans le dashboard Cloudflare, colonne de droite de la zone)
3. Pousser sur `main` (ou relancer le workflow). Le job publie la copie sur le projet Pages (il le crée s'il n'existe pas) et déploie le Worker.
4. Désactiver **Always Online** (dashboard → borisdemay.com → Caching → Configuration). Cloudflare ne servira plus la vieille copie d'archive.org.

## Tester

```bash
# La copie seule
curl -I https://borisdemay-portfolio.pages.dev/en/agora

# En prod, une réponse servie par le secours a cet en-tête
curl -sI https://www.borisdemay.com/ | grep -i x-failover-source
```

Pour simuler une panne : `docker stop portfolio` sur le NAS, vérifier que le site répond avec `x-failover-source: pages`, puis `docker start portfolio`.

## Limites

- Toutes les requêtes passent par le Worker (offre gratuite : 100 000 par jour).
- Sans cookie de thème, la page arrive en clair puis bascule en sombre si le système est en sombre, comme en prod.
