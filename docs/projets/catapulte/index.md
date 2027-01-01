---
layout: projet
title: Baliste réglable
resume: Une mini-machine de siège à élastique, qui tourne sur 360° et propose 17 positions de réglage en hauteur, conçue pour un jeu d'adresse médiéval.
photo: baliste-ensemble.jpg
photo_description: La baliste noire sur son socle rouge et bois, vue de trois quarts
photo_verticale: true
categories: [Mécanique, Impression 3D]
ordre: 5
faits:
  Statut: Terminée et fonctionnelle
  Type: Baliste à élastique
  Résultat: 2e place au Medieval Challenge
  Projectile: Billes Nerf de 20 mm
  Taille: 17 × 17 × 12 cm
  Réglages: Rotation sur 360°, 17 positions en hauteur
  Fabrication: Imprimante 3D et découpeuse laser
  Pièces: 24 pièces et 29 vis
  Conception: Onshape
  Réalisation: En binôme, première année d'école d'ingénieur
---

# Partie 1 : en bref

## C'est quoi ?

Une petite **baliste**, c'est-à-dire une machine de siège qui ressemble à une grande arbalète posée sur un socle. Elle tient dans **17 × 17 × 12 cm**. Elle tire des **billes jaunes Nerf** de 20 mm de diamètre, propulsées par un **élastique**. La machine tourne **sur 360°** et propose **17 positions de réglage en hauteur**, ce qui permet de viser une cible précise.

## Pourquoi cette machine ?

Le projet est né en première année d'école d'ingénieur, au Makerspace d'UniLaSalle Amiens, pour un jeu appelé **Medieval Challenge** : il faut marquer un maximum de points en visant des éléments de jeu.

## Ce que ça donne

La baliste **fonctionne très bien** : elle a terminé **deuxième** du Medieval Challenge. La portée dépend de la tension donnée à l'élastique. Ses plans sont publiés sur [Printables](https://www.printables.com/model/1481261-adjustable-ballista).

# Partie 2 : conception technique

*Cette partie s'adresse à des lecteurs familiers de la conception mécanique.*

## Cahier des charges et choix d'architecture

Le Medieval Challenge est un jeu de visée : la machine doit atteindre des cibles différentes et reproduire le même tir. Trois critères ont été retenus : puissance, précision et constance de la trajectoire.

| Architecture | Source d'énergie | Évaluation |
|---|---|---|
| Catapulte | Bras en rotation | Écartée : peu modulable, notamment en hauteur de tir |
| Trébuchet | Contrepoids et fronde | Écarté : tirs jugés plus aléatoires |
| **Baliste** | **Élastique et propulseur guidé** | **Retenue : puissance moyenne, tir précis et constant** |

Dans une baliste, le projectile est guidé en translation dans un tube. La direction de départ dépend donc de l'orientation du tube, et non de l'instant où un bras lâche le projectile.

## Architecture mécanique

La machine se décompose en trois sous-ensembles empilés, avec deux réglages indépendants.

| Sous-ensemble | Pièces principales | Mouvement réglable |
|---|---|---|
| Socle | Plaque en bois, plaque pour engrenage, petit et grand engrenages, cran d'arrêt | Fixe, porte le train d'engrenages |
| Caisson tournant | Engrenage de sous-caisson, grille d'ajustement, 4 arêtes, plaque supérieure | Gisement : rotation de 360° autour de l'axe vertical |
| Plateau de tir | Plaque de levage, pied de levage, chambre de tir, arc, propulseur, gâchette | Site : 17 positions autour d'un axe horizontal |

![Le modèle 3D complet de la baliste](cao-assemblage.jpg)
*Le modèle Onshape. De bas en haut : le socle rouge et bois, le caisson tournant avec sa grille, puis le plateau de tir.*

L'ensemble occupe 170 × 170 × 115 mm plateau abaissé, d'après le modèle.

## Réglage en site : pied et grille crantée

La plaque de levage pivote à l'arrière du caisson. Un pied articulé sous l'avant de la plaque vient se loger dans l'une des 17 fentes de la grille, larges de 3 mm et espacées de 6 mm. L'ensemble plaque, pied et grille forme un triangle : changer de fente modifie un côté, donc l'angle.

![La baliste avec le tube de tir à plat](baliste-angle-bas.jpg)
*Plaque abaissée sur le caisson.*

![La baliste avec le tube de tir fortement incliné](baliste-angle-haut.jpg)
*Plaque relevée, pied en appui dans la grille.*

En négligeant les épaisseurs, l'angle se déduit du théorème d'Al-Kashi :

```text
D = √(d² + h²)
θ = arccos( (a² + D² − b²) / (2·a·D) ) − arctan(h / d)

θ : inclinaison de la droite pivot-articulation (3,5° de moins que la plaque)
a : distance entre le pivot de la plaque et l'articulation du pied
b : longueur du pied
d : distance horizontale entre le pivot et la fente choisie
h : hauteur du pivot au-dessus de la grille
```

| Cote relevée sur le modèle | Valeur |
|---|---|
| a | 90 mm |
| b | 98 mm |
| h | 30 mm |
| d, de la première à la dernière fente | 7,5 à 103,5 mm |

Avec la géométrie exacte du contact entre le pied et la fente, le calcul donne :

| Fente, depuis l'arrière | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 13 | 17 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Angle calculé | 21° | 30° | 37° | 42° | 46° | 49° | 51° | 52° | 52° | 51° | 46° |

Plateau abaissé, le tir est horizontal. L'angle passe par un maximum d'environ 52° vers le milieu de la grille, quand le pied est presque vertical, puis redescend.

Trois conséquences pour la conception :

- **Répétabilité** : la position est imposée par une butée géométrique, et non par un serrage. On retrouve le même angle en reprenant la même fente.
- **Résolution** : le réglage est discret. Le pas angulaire n'est pas constant : il vaut 9° entre les deux premières fentes et moins de 2° près du maximum.
- **Tenue au recul** : l'effort passe par le pied, qui travaille surtout en compression, puis par la grille.

## Réglage en gisement : train d'engrenages et cran d'arrêt

![Le modèle 3D du mécanisme de rotation](cao-rotation.jpg)
*Le petit engrenage reçoit la manivelle. Il entraîne le grand engrenage, qui entraîne celui du caisson.*

La rotation passe par un train simple de trois engrenages droits. Le grand engrenage est intermédiaire : il rapproche la manivelle du bord du socle sans modifier le rapport de réduction.

| Engrenage | Dents | Diamètre primitif |
|---|---|---|
| Petit engrenage (manivelle) | 10 | 20 mm |
| Grand engrenage (intermédiaire) | 23 | 46 mm |
| Engrenage de sous-caisson | 40 | 80 mm |

Tous ont un module de 2 mm, un angle de pression de 20° et une largeur de 5 mm. Les entraxes valent 33 mm et 63 mm.

```text
i = Z_caisson / Z_petit = 40 / 10 = 4
```

Un tour de manivelle fait donc tourner le caisson de 90°, et le couple est multiplié par 4, au rendement près. Le cran d'arrêt s'engage dans la denture du grand engrenage. Décaler le train d'une dent correspond à `360° / 40 = 9°` au caisson : c'est le pas de verrouillage. Le jeu entre dents s'y ajoute.

## Propulsion et déclenchement

L'élastique de 20 cm est tendu entre les extrémités de l'arc et le propulseur, qui coulisse dans la chambre de tir. L'arc, de 120 mm d'envergure, est en deux demi-pièces vissées autour du tube.

![Le modèle 3D du lanceur](cao-lanceur.jpg)
*Le tube, la gâchette à l'arrière, l'arc à l'avant et l'amortisseur en rouge.*

| Cote relevée sur le modèle | Valeur |
|---|---|
| Diamètre intérieur du tube | 25 mm, pour des billes de 20 mm |
| Diamètre extérieur du tube | 29 mm |
| Longueur du tube | 130 mm |
| Course du propulseur, de la gâchette à l'amortisseur | environ 90 mm |

Le propulseur est une barrette de 50 mm de large qui traverse le tube : deux rainures latérales la guident. La gâchette pivote à l'arrière du tube et retient le propulseur par deux crochets. L'amortisseur est une bague placée en fin de course, en appui contre l'arc.

![Deux mains manipulent le propulseur à l'arrière du tube de tir](baliste-armement.jpg)
*Le tube de tir, l'arc et l'élastique, vus du dessus.*

Séquence de tir :

1. Poser la baliste à plat.
2. Tirer le propulseur jusqu'à l'arrière : l'élastique emmagasine l'énergie.
3. Verrouiller le propulseur avec la gâchette.
4. Tirer la gâchette vers l'arrière : le propulseur est libéré.

La tension initiale de l'élastique est réglable et fixe la puissance. À tension donnée, la course d'armement reste la même, donc l'énergie fournie varie peu d'un tir à l'autre. Pour un élastique supposé linéaire, le bilan s'écrit :

```text
½ · (m + m_p) · v² = η · ½ · k · (x₁² − x₀²)
portée ≈ v² · sin(2θ) / g

m, m_p : masses du projectile et du propulseur
k : raideur de l'élastique
x₀ : allongement initial, réglé par la tension de l'élastique
x₁ : allongement une fois armé
η : rendement (frottements, hystérésis de l'élastique)
```

La portée est donnée sans frottement de l'air, pour un point de chute à la hauteur du départ. La distance se règle donc de deux façons : par la tension de l'élastique et par l'angle de site. Le modèle montre aussi l'intérêt d'un propulseur léger, puisque sa masse consomme une partie de l'énergie.

## Fabrication et assemblage

La conception a été faite sous Onshape, avec trois sous-assemblages : rotation, levage et tir. La fabrication combine impression 3D et découpe laser : dans le modèle, la plaque en bois du socle mesure 170 × 170 × 5 mm et la grille 110 × 130 × 3 mm. L'assemblage est entièrement vissé, donc démontable, avec presque uniquement du M4.

| Élément | Quantité |
|---|---|
| Vis M4 × 10 mm | 17 |
| Vis M4 × 20 mm | 7 |
| Vis M4 × 30 mm | 1 |
| Vis M3 × 20 mm | 4 |
| Élastique de 20 cm | 1 |

## Nomenclature

24 pièces, 19 références.

| Sous-ensemble | Pièce | Quantité |
|---|---|---|
| Lanceur | Gâchette | 1 |
| Lanceur | Propulseur | 1 |
| Lanceur | Chambre de tir | 1 |
| Lanceur | Arc, partie supérieure | 1 |
| Lanceur | Arc, partie inférieure | 1 |
| Lanceur | Amortisseur | 1 |
| Site | Plaque de levage | 1 |
| Site | Fixation de levage | 2 |
| Site | Pied de levage | 1 |
| Site | Grille d'ajustement | 1 |
| Caisson | Plaque supérieure de caisson | 1 |
| Caisson | Arête de caisson | 4 |
| Gisement | Engrenage de sous-caisson | 1 |
| Gisement | Grand engrenage | 1 |
| Gisement | Petit engrenage | 1 |
| Gisement | Cran d'arrêt | 1 |
| Gisement | Plaque pour engrenage | 1 |
| Commande | Manivelle | 2 |
| Socle | Plaque en bois | 1 |

## Fichiers

- [Fichiers de la baliste sur Printables (« Adjustable Ballista »)](https://www.printables.com/model/1481261-adjustable-ballista)

<small>Projet mené en binôme : conception de la baliste par mes soins, documentation Printables par mon coéquipier.</small>
