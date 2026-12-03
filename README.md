# La case manquante

Plateforme d'entraînement aux tests de logique et psychotechniques (conseil en stratégie, M&A).
HTML, CSS et JavaScript sans dépendance ni compilation.

## Lancer en local
Double-clique sur `index.html`.

## Mettre en ligne (GitHub Pages)
Settings > Pages > Build and deployment > Deploy from a branch > `main` / `(root)` > Save.
L'adresse est `https://TON-PSEUDO.github.io/NOM-DU-REPO/`.

## Structure
| Fichier | Rôle |
|---|---|
| `js/core.js` | tirage reproductible, banque, vérification des réponses |
| `js/gen-sequences.js` | suites, lettres, dominos, carrés, codes, données |
| `js/gen-visual.js` | figures, matrices, rotation, intrus, grilles, opérateurs |
| `js/bank-text.js` | déduction, verbal, énigmes (ajoute tes questions ici) |
| `js/levels.js` | niveaux, règles expertes (niveau 3), familles |
| `js/courses.js` | cours et panorama des tests |
| `js/app.js` | navigation, entraînement, tests blancs (formats dans `EXAMS`) |
| `js/stats.js` | analytics |
| `js/store.js` | sauvegarde dans le navigateur |

## Vérifier après une modification
    node tests/verify.js

## Données
La progression est stockée dans le navigateur de chacun. Page Analytics : export, import et comparaison.
Modifier les générateurs change le contenu de la banque ; l'historique des statistiques est conservé.
