# Site de WatchTogether J²

Site vitrine et de téléchargement : une page statique, sans dépendance ni étape de compilation.

```
website/
  index.html        page unique
  css/style.css     styles
  js/main.js        comportement + constante DOWNLOAD_URL
  assets/           logo, marque, icône
  downloads/        à remplir avec l'installateur
  latest.json       informations de version pour les mises à jour dans l'appli
```

## Héberger le site

N'importe quel hébergement statique convient : Netlify, Cloudflare Pages, GitHub Pages, ou un serveur web (Nginx, Apache…) avec un nom de domaine.

- Publiez le **contenu du dossier `website/`** (le dossier `website` est la racine du site).
- Activez HTTPS (automatique sur Netlify, Cloudflare Pages et GitHub Pages).
- Pour tester en local sans rien installer, ouvrez simplement `index.html` dans un navigateur.
- Attention : GitHub Pages et certains hébergeurs limitent la taille des fichiers (environ 100 Mo pour GitHub). L'installateur fait environ 82 Mo : c'est possible, mais vérifiez les limites de votre offre.

## Où mettre l'installateur

Déposez le fichier dans `downloads/` sous le nom exact `WatchTogether-J2-Setup-1.0.0.exe`.
Le lien est défini à un seul endroit, dans `js/main.js` :

```js
var DOWNLOAD_URL = 'downloads/WatchTogether-J2-Setup-1.0.0.exe';
```

Les attributs `href` du HTML contiennent le même chemin en repli (si JavaScript est désactivé). Si vous changez le nom du fichier, modifiez les deux.

## Calculer le SHA-256

Dans PowerShell :

```powershell
Get-FileHash .\downloads\WatchTogether-J2-Setup-1.0.0.exe -Algorithm SHA256
```

Copiez la valeur de la colonne `Hash` et remplacez `À_REMPLIR` dans `index.html` (section « Télécharger », balise `<code>`). Faites-le après chaque nouvelle version.

## Publier une nouvelle version

1. Déposez le nouvel installateur dans `downloads/` (par ex. `WatchTogether-J2-Setup-1.1.0.exe`).
2. Mettez à jour `DOWNLOAD_URL` dans `js/main.js` et les `href` de repli dans `index.html`.
3. Mettez à jour `latest.json` : `version`, `date` (AAAA-MM-JJ), `url` (adresse complète avec votre domaine), `notes` et `mandatory` (laissez `false` : la mise à jour reste facultative).
4. Dans `index.html`, mettez à jour : version, date, taille, SHA-256, la ligne « Version … · … Mo », et la section « Nouveautés ».
5. Republiez le site.

## Pages du site

`index.html` (accueil), `aide/` (sommaire + 5 guides : installer, salle, regarder, partage-ecran, depannage), `mentions-legales.html`, `confidentialite.html`. Tout le CSS est dans `css/style.css`. La navigation et le pied de page sont répétés dans chaque page : si vous les modifiez, faites-le dans toutes les pages.

## Tout ce qu'il faut remplacer avant la mise en ligne

- **Domaine** : `VOTRE-DOMAINE` dans `latest.json` (champ `url`) et dans les liens `mailto:` des fichiers HTML.
- **E-mail de contact** : `contact@VOTRE-DOMAINE` dans `index.html`, `aide/*.html`, `mentions-legales.html` et `confidentialite.html` (recherche globale : `contact@VOTRE-DOMAINE`).
- **SHA-256** : `À_REMPLIR` dans `index.html`.
- **Mentions légales** (`mentions-legales.html`) : tous les champs `[À COMPLÉTER : …]` (éditeur, adresse, e-mail, directeur de publication, hébergeur : nom, adresse, téléphone).
- **Confidentialité** (`confidentialite.html`) : le champ `[À COMPLÉTER : nom ou raison sociale de l'éditeur]`.
- Rechercher `À COMPLÉTER` dans tout le dossier pour ne rien oublier.

## À faire avant la mise en ligne

- Remplacer `VOTRE-DOMAINE` dans `latest.json`.
- Remplacer `À_REMPLIR` par le SHA-256 réel.
- Vérifier la taille annoncée (82 Mo) avec le fichier final.
- Pour un bon aperçu sur les réseaux sociaux, remplacer les chemins relatifs `og:image` par des URL absolues une fois le domaine connu.
