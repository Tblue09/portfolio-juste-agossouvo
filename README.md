# Portfolio

## Structure

- `index.html` : le contenu de la page (textes, sections des projets, contact)
- `css/style.css` : la mise en forme (couleurs, polices, marges)
- `js/script.js` : le dessin des graphiques interactifs (classement des modèles, courbes, etc.)
- `images/` : les figures des projets

## Images

| Fichier | Projet |
|---|---|
| databattle-seuil-confiance.jpg | Data Battle Météorage |
| databattle-shap.jpg | Data Battle Météorage |
| routiers-sarima.png | Risques routiers au Bénin |
| nba-acp-profils.jpg | Profils de joueurs NBA |
| cgan-entrainement.jpg | cGAN Fashion-MNIST |
| cgan-sacs-generes.png | cGAN Fashion-MNIST |

Pour remplacer une image, garder le même nom de fichier ou changer le `src` correspondant dans `index.html`.

## Graphiques

Les graphiques dessinés en SVG se trouvent dans `index.html` sous forme de balises `<svg id="...">` vides. Leurs données sont dans `js/script.js`, dans le bloc qui porte le même identifiant (`rank`, `km`, `delta`, `karno`, `vip`, `glarma`, `sens`, `vacc`).

## Voir le site

Ouvrir `index.html` dans un navigateur. Pour GitHub Pages, déposer tout le dossier à la racine du dépôt.
