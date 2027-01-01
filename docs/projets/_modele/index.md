---
layout: projet
title: Nom du projet
resume: Une ou deux phrases simples qui disent ce que c'est et à quoi ça sert.
photo: photo-principale.jpg
photo_description: Ce que l'on voit sur la grande photo
categories: [Robotique, Électronique]
ordre: 10
# Chiffres clés : ajoute, renomme ou supprime des lignes. Évite « : » dans le texte.
faits:
  Statut: En cours
  Type: Robot, carte électronique, objet
  Taille: Dimensions
  Réalisation: Seul ou en équipe, durée
---

# Partie 1 : en bref

Cette partie se lit sans connaissance technique. Explique le projet comme à un proche.

## C'est quoi ?

Deux ou trois phrases simples.

## Pourquoi je l'ai fait

L'envie ou le problème de départ.

## Ce que ça donne

Ce qui marche aujourd'hui, les résultats, ce dont tu es fier.

![Le projet en action](photo-1.jpg)
*La légende de la photo.*

# Partie 2 : comment ça marche

Cette partie s'adresse à des professionnels du domaine. Utilise les termes exacts, donne des valeurs avec leurs unités et justifie tes choix. Supprime les sections qui ne concernent pas le projet.

## Cahier des charges

| Exigence | Valeur visée | Valeur obtenue |
|---|---|---|
| Masse, vitesse, précision, autonomie | Avec l'unité | Mesurée, avec la méthode |

## Architecture

Les sous-systèmes, leurs interfaces (bus, protocoles, tensions, liaisons mécaniques) et le trajet des données ou de l'énergie. Un schéma-bloc aide beaucoup.

## Mécanique

Matériaux, procédés, jeux et tolérances, transmission, efforts. Explique les dimensionnements importants, avec le calcul.

![Vue en coupe ou éclatée du mécanisme](photo-2.jpg)
*Ce que la vue montre, avec les cotes utiles.*

## Électronique

| Élément | Référence | Rôle et raison du choix |
|---|---|---|
| Microcontrôleur | Référence exacte | Pourquoi celui-ci |
| Alimentation | Tension, courant maximal | Bilan de consommation |

Ajoute le schéma, le brochage et les choix de routage.

## Logiciel

Langage, bibliothèques et versions, organisation du code, boucle principale et périodes, machine à états, structures de données, algorithmes.

Montre un ou plusieurs extraits courts du vrai code, sans mot de passe. Avant chacun, dis quel problème il résout. Après, explique les points délicats.

```cpp
// Fichier et fonction d'où vient l'extrait
```

## Choix techniques

| Choix retenu | Autre solution étudiée | Raison |
|---|---|---|
| Solution | Solution écartée | Critère, mesure ou contrainte |

## Essais et mesures

Le protocole, les conditions, les résultats chiffrés et l'écart avec le cahier des charges.

## Difficultés rencontrées

Pour chacune : le symptôme, le diagnostic, la cause, la correction et la façon dont tu l'as vérifiée.

## Limites et améliorations

- Une limite connue, et la piste pour la lever
- Une autre limite

## Fichiers

- Lien vers le code, avec les étapes pour le compiler
- Lien vers les fichiers de CAO ou de carte électronique
