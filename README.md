# Mon portfolio

Site : <https://lapeyronniepaul.github.io/portfolio/>

Mes projets de robotique, d'électronique embarquée et de programmation, avec un journal de bord. Le site est construit par GitHub Pages avec Jekyll. Aucun programme à installer : tout s'écrit en Markdown, dans VS Code ou sur GitHub.

## Ajouter un projet

1. Dans `docs/projets/`, duplique le dossier `_modele` et renomme la copie, par exemple `catapulte` (sans espace ni accent).
2. Ouvre `index.md` dans ce nouveau dossier. Remplis l'en-tête entre les deux lignes `---`, puis remplace les textes.
3. Dépose tes photos **dans ce même dossier**, avec les noms utilisés dans le texte : `photo-principale.jpg`, `photo-1.jpg`...

C'est tout. La carte sur l'accueil, la page Projets, le sommaire et le lien « Projet suivant » se créent seuls. À partir de six projets, des boutons de tri par catégorie apparaissent.

| Ligne de l'en-tête | Rôle |
| --- | --- |
| `title`, `resume` | Nom et phrase de présentation |
| `photo` | Grande photo, aussi utilisée sur la carte |
| `photo_verticale: true` | À ajouter si la grande photo est prise en hauteur |
| `photo_entiere: true` | À ajouter pour montrer l'image sans la couper (rendu 3D, schéma) |
| `categories` | Entre crochets, séparées par des virgules |
| `ordre` | 1 = affiché en premier |
| `faits` | Chiffres clés du bandeau noir : une ligne `Nom: valeur` chacun |

Si un texte de l'en-tête contient « : », mets-le entre guillemets droits `"..."`.

## Ajouter une photo plus tard

Dépose le fichier dans le dossier du projet, avec le nom écrit dans la page : elle s'affiche toute seule. Tant qu'elle manque, rien ne s'affiche dans le texte. Pour voir ce qui manque, mets `photos_a_venir: true` dans `docs/_config.yml`.

Les majuscules comptent : `Photo-1.JPG` n'est pas `photo-1.jpg`. Vise moins de 1 Mo par photo.

## Ajouter une entrée au journal

Copie `docs/journal/_modele/2026-12-31.md` dans `docs/journal/` et donne-lui la date du jour, au format `AAAA-MM-JJ.md`. La liste se met à jour seule.

## Modifier le reste

| Ce que tu veux changer | Fichier |
| --- | --- |
| Nom, e-mails, GitHub, LinkedIn, CV | `docs/_config.yml` |
| Accroche, « À propos », centres d'intérêt | `docs/index.md` |
| Boîte à idées | `docs/projets/index.md` |
| Couleurs et mise en page | `docs/assets/css/style.css` |
| Structure des pages | `docs/_layouts/` |

## Mise en ligne

Le site se met à jour environ une minute après chaque envoi (*push*) sur la branche `main`. Réglage : *Settings > Pages > Deploy from a branch > `main` / `/docs`*.

## Prévisualiser sur ton ordinateur (optionnel, nécessite Ruby)

```bash
cd docs
bundle install
bundle exec jekyll serve
```
