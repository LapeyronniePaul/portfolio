---
layout: projet
title: Pion Dame
resume: Une pièce d'échecs mécanique pensée pour se déployer toute seule en dame quand on la pose sur du métal.
photo: pion-ferme-3d.png
photo_entiere: true
photo_description: Le modèle 3D de la pièce fermée, en forme de pion
categories: [Mécanique, Impression 3D]
ordre: 4
faits:
  Statut: En pause
---

# Partie 1 : Pion Dame en bref

## C'est quoi ?

Aux échecs, un pion qui atteint la dernière rangée peut devenir une dame. L'idée de ce projet est que la pièce se transforme réellement : posée sur du métal, elle se déploie toute seule. Le projet est entièrement mécanique.

## D'où vient l'idée

Le projet s'inspire de la vidéo [« Building a REAL pawn that transforms into a queen (automatically) »](https://www.youtube.com/watch?v=CSOnnle3zbA) de la chaîne YouTube Works By Design. L'idée d'origine est la sienne. Comme ses fichiers ne sont pas gratuits, j'ai refait ma propre version à partir des explications de la vidéo.

## Où j'en suis

Ma première version ne fonctionne pas comme je le voudrais : ses mécanismes demandent des pièces plus précises que celles que je fabrique. J'ai mis le projet en pause, puis j'ai eu de nouvelles idées, complètement différentes de la vidéo.

# Partie 2 : conception et bilan de la première version

## Architecture

La pièce est entièrement mécanique et modélisée sous Onshape, en 31 pièces. Fermée, elle mesure 102 mm de haut pour un socle de 60 mm de diamètre. La tête et le socle sont construits en symétrie d'ordre 5 : leur coque est découpée en cinq segments identiques, répartis tous les 72°.

![Vue en coupe du modèle 3D](vue-en-coupe-3d.png)
*Coupe dans le plan médian. L'axe central relie le verrou, dans le socle, au mécanisme de la couronne, dans la tête.*

| Sous-ensemble | Construction |
|---|---|
| Axe central | 82,6 mm de long, avec une gorge à sa base et une portion à rainures hélicoïdales de 12,5 mm, au pas de 25 mm |
| Verrou magnétique | Deux leviers opposés de 4 mm d'épaisseur, logés dans le socle au niveau de la gorge de l'axe |
| Colonne | Trois tronçons coniques emboîtés, avec des ergots répartis tous les 90° |
| Disque à rainures | 25 mm de diamètre, 2 mm d'épaisseur, cinq rainures en spirale de 2 mm de large |
| Socle | Cinq segments, portant chacun un pion de 1,5 mm de diamètre |
| Tête | Cinq segments de coque autour du mécanisme de la couronne |

![Les pièces du modèle 3D, séparées](pieces-eclatees-3d.png)
*Les pièces séparées. À droite, l'axe central et sa portion hélicoïdale ; à gauche, le disque à rainures en spirale.*

## Cinématique

1. **Déclenchement.** Au repos, les deux leviers du socle retiennent l'axe central par sa gorge. Sur du métal, leurs aimants sont attirés vers le bas : les leviers basculent et libèrent l'axe.
2. **Montée.** L'axe libéré monte et entraîne le mécanisme de la tête.
3. **Ouverture du socle.** En montant, la portion hélicoïdale de l'axe fait tourner le disque à rainures. Les pions des segments suivent les spirales du disque, ce qui écarte les cinq segments en même temps.
4. **Ouverture de la couronne.** La montée de l'axe doit faire coulisser les segments de la tête vers le haut et vers l'extérieur. Le guidage est à deux étages : les pétales coulissent dans la pièce à encoches fixée en haut de l'axe, et les segments de coque coulissent à leur tour. Les deux courses s'ajoutent, pour que les segments montent plus haut.

## Fabrication et tolérances

Toutes les pièces sont imprimées en 3D, avec une précision d'environ 0,2 mm. Le socle fonctionne avec cette précision. Ses pions de 1,5 mm de diamètre se déplacent dans des rainures de 2 mm, soit 0,5 mm de jeu total.

La couronne est plus exigeante. Ses segments sont guidés par des glissières en queue d'aronde :

| Cote de la queue d'aronde | Rail | Rainure |
|---|---|---|
| Largeur du petit côté | 3,0 mm | 3,4 mm |
| Hauteur du profil | 3,8 mm | 4,05 mm |
| Angle des flancs | 69° | 69° |

Le jeu nominal est donc d'environ 0,2 mm par côté, soit l'ordre de grandeur de l'erreur d'impression. Selon les pièces, la glissière se bloque ou prend trop de jeu. Comme les deux étages se suivent, leurs défauts se cumulent.

## Résultats des essais

| Fonction | État | Constat |
|---|---|---|
| Verrouillage magnétique | Fonctionne | Les leviers retiennent l'axe, puis le libèrent sur du métal |
| Ouverture du socle | Fonctionne | Le socle s'ouvre et se ferme correctement |
| Montée de la pièce | À reprendre | Réalisable avec un ressort aux bonnes dimensions |
| Ouverture de la couronne | Ne fonctionne pas | Les glissières ne coulissent pas correctement, et la couronne casse au déclenchement |

## Pistes pour la prochaine version

- **Énergie de la montée :** remplacer le ressort par un élastique. Un ressort aux dimensions précises compliquerait la reproduction du projet.
- **Couronne :** remplacer les glissières en queue d'aronde par un principe qui supporte l'imprécision de l'impression 3D.
