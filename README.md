# Green 2we Challenge — site vitrine (FR / EN)

Site statique bilingue du bureau d'études **Green 2we Challenge** (Tanger, Maroc) :
ingénierie, énergie, eau et environnement.

## Structure

```
/
├── index.html                  Accueil FR
├── interventions.html          Nos services FR
├── secteurs.html               Nos secteurs FR
├── confidentialite.html        Politique de confidentialité FR
├── 404.html                    Page d'erreur (FR)
├── styles.css                  Styles communs
├── interventions.css           Styles de la page Services
├── secteurs.css                Styles de la page Secteurs
├── en/                         Version anglaise
│   ├── index.html
│   ├── interventions.html
│   ├── secteurs.html
│   └── confidentialite.html
├── assets/
│   ├── main.js                 Scripts partagés (reveal, menu mobile, retour en haut)
│   ├── logo.svg                Logo vectoriel
│   ├── logos/                  15 logos clients
│   └── *.jpg                   Photos (héro, domaines, équipe)
├── vercel.json                 En-têtes de sécurité + cache (Vercel)
├── _headers / netlify.toml     Configuration Netlify (conservée, ignorée par Vercel)
├── robots.txt
└── sitemap.xml
```

## Aperçu local

```bash
python -m http.server 8000
```

Puis ouvrir http://localhost:8000/index.html
(La version anglaise : http://localhost:8000/en/index.html)

> Utilisez toujours `http://localhost` plutôt que `file://` : le comportement est
> identique à la production (en-têtes, polices, chemins).

## Déployer sur Vercel via GitHub

1. **Créer le dépôt** sur GitHub (public ou privé), sans README ni .gitignore.
2. **Pousser le projet** depuis ce dossier :

   ```bash
   git init
   git add .
   git commit -m "Site Green 2we Challenge (FR/EN)"
   git branch -M main
   git remote add origin https://github.com/<votre-compte>/<nom-du-depot>.git
   git push -u origin main
   ```

3. **Importer sur Vercel** : *Add New → Project → Import Git Repository*,
   sélectionner le dépôt, puis :
   - **Framework preset** : Other
   - **Build command** : vide
   - **Output directory** : `.`
4. Déployer. Chaque `git push` sur `main` redéploie automatiquement.

## Sécurité (vercel.json)

- `Content-Security-Policy` stricte (aucun script inline hors hash autorisé)
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`
- `Referrer-Policy`, `Permissions-Policy`
- Cache des ressources : `max-age=600, stale-while-revalidate=86400`

La page `404.html` est servie automatiquement par Vercel avec un statut **404**.

## À finaliser

- **Domaine** : `https://www.green2wechallenge.com/` (déjà présent dans `sitemap.xml`
  et les balises `hreflang`) à configurer dans Vercel → *Settings → Domains*.
- **Contenu** : le formulaire de contact a été remplacé par trois cartes
  (e-mail, téléphone, LinkedIn, WhatsApp) ; la politique de confidentialité
  mentionne ces canaux.

## Mise en production — à faire le jour J

1. **Retirer `"cleanUrls": true` de `vercel.json`** : les `canonical`, `hreflang` et le
   `sitemap` utilisent des URLs `.html` ; sans `cleanUrls`, elles répondent **200**
   directement (avec, elles passeraient par une redirection 308).
   Pendant les tests, `cleanUrls` reste utile : les URLs courtes (`/en`, `/interventions`)
   continuent de fonctionner pour les testeurs, sans impact SEO puisque `robots.txt` bloque
   l'exploration.
2. Passer `robots.txt` de `Disallow: /` à `Allow: /`.
3. Brancher le domaine `www.green2wechallenge.com` sur l'hébergeur.
4. Soumettre `sitemap.xml` dans la Search Console.
