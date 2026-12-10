# Secours quand le NAS est down

Quand le NAS ne répond pas, `www.borisdemay.com` est servi par une copie statique hébergée sur **Cloudflare Pages**, mise à jour à chaque push sur `main`. Elle a donc toujours le même contenu que la prod, CV compris.

## Fonctionnement

```
visiteur → Worker « portfolio-failover » (route www.borisdemay.com/*)
             ├─ NAS (tunnel) répond < 500 en moins de 8 s → réponse du NAS
             └─ sinon (tunnel coupé = 530, 502, 504, timeout…)
                  → copie statique sur portfolio-fallback.pages.dev
```

- **Copie statique** : `npm run build && npm run build:fallback` → `dist/static`.
  Le script `scripts/build-fallback.mjs` lance le vrai `server.js` et enregistre ses réponses. Chaque page existe en thème clair et en thème sombre (`/theme-dark/…`), et le Worker choisit selon le cookie `theme`.
- **Worker** : `failover-worker/` (tests : `npm test`). Il ne rejoue que les requêtes GET et HEAD. Les réponses de secours portent l'en-tête `x-served-by: fallback` et ne sont pas mises en cache.
- **CI** : le job `fallback` de `.github/workflows/deploy.yml` tourne sur les runners GitHub (pas sur le NAS), publie la copie puis déploie le Worker.

## Mise en place (une seule fois)

1. **Token API Cloudflare** (My Profile → API Tokens → Create Token → Custom), avec ces permissions :
   - Account → Cloudflare Pages → Edit
   - Account → Workers Scripts → Edit
   - Zone → Workers Routes → Edit (zone `borisdemay.com`)
2. Dans GitHub (repo → Settings → Secrets and variables → Actions) :
   - secret `CLOUDFLARE_API_TOKEN` = le token
   - variable `CLOUDFLARE_ACCOUNT_ID` = l'ID du compte (visible dans le dashboard Cloudflare, colonne de droite de la zone)
3. Pousser sur `main` (ou relancer le workflow). Le job crée le projet Pages s'il n'existe pas, publie la copie et installe le Worker.
4. Désactiver **Always Online** (dashboard → borisdemay.com → Caching → Configuration). Cloudflare ne servira plus la vieille copie d'archive.org.

## Tester

```bash
# La copie seule
curl -I https://portfolio-fallback.pages.dev/en/agora

# En prod, une réponse servie par le secours a cet en-tête
curl -sI https://www.borisdemay.com/ | grep -i x-served-by
```

Pour simuler une panne : `docker stop portfolio` sur le NAS, vérifier que le site répond avec `x-served-by: fallback`, puis `docker start portfolio`.

## Limites

- Toutes les requêtes passent par le Worker (offre gratuite : 100 000 par jour).
- Sans cookie de thème, la page arrive en clair puis bascule en sombre si le système est en sombre, comme en prod.
