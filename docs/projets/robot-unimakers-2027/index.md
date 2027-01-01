---
layout: projet
title: Robot Unimakers 2027
resume: Le robot principal de l’association Unimakers Amiens pour la Coupe de France de robotique 2027. Je dirige l’équipe et j’ai conçu toute sa base roulante, hors code.
photo: base-roulante-3d.png
photo_description: Modèle 3D de la base roulante, avec son châssis rouge, ses moteurs, ses roues et le mât du LiDAR
photo_entiere: true
categories: [Robotique, Électronique]
ordre: 3
faits:
  Statut: En cours, la base roule
  Type: Robot autonome de compétition
  Cerveau: ESP32-S3
  Alimentation: Batterie d’outillage Parkside 24 V, amovible
  Encombrement: 34 × 17,5 cm au sol, 43 cm de haut avec le mât
  Mon rôle: Chef d’équipe, mécanique et électronique de la base roulante
  Compétition: Du 5 au 8 mai 2027, La Roche-sur-Yon
---

# Partie 1 : le robot en bref

## Le défi

À la Coupe de France de robotique, les robots jouent **seuls** : personne ne les pilote pendant le match. Ils doivent se repérer sur une table de 3 m sur 2 m, éviter le robot adverse et marquer des points.

Le thème 2027 est la légende de Camelot. Notre robot joue le roi Arthur et construit son château avec de grosses « pierres » en carton. Trois pierres empilées font un mur, une pierre debout fait une tour. À la fin du match, de petits robots autonomes, les PAMI, partent à l’assaut du château adverse.

![Une pierre en carton ouverte, posée sur la table de jeu](pierre-en-carton.jpg)
*Une des 13 pierres que j’ai fabriquées pour nos essais : carton découpé au laser, plié puis collé.*

## Ce que j’ai fait

Je me suis occupé de **toute la base roulante, sauf le code** : la structure qui porte le robot, ses moteurs, son panneau de commande et sa carte électronique. Un coéquipier écrit le programme et m’assiste dans la gestion de l’association.

## Où en est le robot

Début décembre 2026, le robot a roulé seul. Il démarre quand on retire une tirette, parcourt un carré et **s’arrête devant un obstacle**, puis repart quand la voie est libre.

{% comment %}
PHOTO À AJOUTER : dépose la photo dans ce dossier, puis supprime les lignes « comment » et « endcomment ».
![Le robot réel, entier, vu de trois quarts](robot-reel.jpg)
*Écris ici la légende.*
{% endcomment %}

Il reste à terminer l’actionneur, le mécanisme qui attrapera les pierres. J’y travaille avec un coéquipier.

## Diriger l’association

Unimakers Amiens est l’association de robotique d’UniLaSalle Amiens. J’en suis codirecteur, et chef de l’équipe qui construit ce robot.

- **Organiser l’équipe** : répartir les rôles, fixer les objectifs de l’année.
- **Trouver des moyens** : appeler des entreprises, monter les dossiers de subvention et les conventions. Une entreprise nous soutient cette année à hauteur de 1 000 €.
- **Former les nouveaux** : j’ai animé des séances sur la conception 3D, l’électronique et la fabrication pour les étudiants de première année.

Pour ces séances, j’ai conçu un petit robot d’entraînement, simple à reproduire et à améliorer.

![Modèle 3D du petit robot d’initiation, avec deux capteurs à ultrasons à l’avant](robot-initiation-3d.jpg)
*Le robot d’initiation : des plaques découpées, des pièces imprimées en 3D, une carte et deux capteurs à ultrasons.*

# Partie 2 : conception technique

Cette partie s’adresse à des lecteurs du métier. La mécanique et l’électronique de la base sont mon travail. Le firmware est écrit par le responsable logiciel de l’équipe : j’en cite des extraits pour montrer comment il exploite la carte.

## Architecture

| Fonction | Solution | Interface |
|---|---|---|
| Calcul | ESP32-S3-DevKitC-1, double cœur | — |
| Propulsion | Deux roues motrices, moteurs pas à pas NEMA 23 (23HS20-2004S), pilotes TMC2209 | STEP/DIR |
| Actionneurs | 32 sorties servo ou commande de pompe, 2 × PCA9685 | I2C, 0x40 et 0x41 |
| Interrupteurs | 5 entrées sur PCF8574T | I2C, 0x20 |
| Tirette et boutons | 3 entrées directes, contact à la masse | GPIO 21, 48 et 47 |
| Détection | LiDAR LD06 | UART, 230 400 bauds |
| Affichage | Connecteur pour écran TFT | SPI |

## Carte principale

![Routage de la carte principale : pilotes moteurs à droite, sorties servo en haut à gauche, alimentation en bas](carte-principale-routage.png)
*Routage de la carte principale. En rouge la face supérieure, en bleu la face inférieure. Les deux plans internes ne sont pas affichés.*

{% comment %}
PHOTO À AJOUTER : dépose la photo dans ce dossier, puis supprime les lignes « comment » et « endcomment ».
![La carte principale assemblée](carte-assemblee.jpg)
*Écris ici la légende.*
{% endcomment %}

La carte mesure 99 × 146 mm, sur quatre couches de cuivre de 35 µm :

| Couche | Rôle |
|---|---|
| Face supérieure | Signaux, puissance et composants |
| Interne 1 | Plan de masse |
| Interne 2 | Plan 3,3 V |
| Face inférieure | Signaux, doublage du 24 V, zone 5 V logique |

### Chaîne d’alimentation

```text
Batterie d’outillage Parkside 24 V (XT60)
   └─ Fusible F2
        └─ Relais K2, Omron G2RL-1-E  ◄── bobine commandée par l’arrêt d’urgence
             └─ +24 V
                  ├─ 4 × TMC2209 (100 µF par pilote)
                  ├─ Traco TEN 50-2411   → +5 V puissance, 10 A max (servos, pompes)
                  ├─ Traco TSR 1-2450E   → +5 V logique (ESP32 via SS14, LiDAR, écran)
                  └─ Traco TSR 1-2433E   → +3,3 V (bus I2C, logique des pilotes)
```

- **Sécurité positive.** L’arrêt d’urgence ferme le retour à la masse de la bobine de K2. Un appui, un fil coupé ou un connecteur débranché ouvre le relais et coupe toute la branche 24 V.
- **Deux rails 5 V.** Les appels de courant des servos et des pompes restent séparés de la logique. Le rail de puissance s’active par GPIO 2.
- **Diagnostic.** Chaque rail a sa LED, ce qui permet de localiser un défaut avant de sortir le multimètre.

### Choix de routage

- Le 24 V circule dans une zone de cuivre **doublée sur les deux faces externes**, cousue par des vias de 2 mm percés à 1 mm. Cette solution remplace les pistes de 8 mm de ma première version.
- Les signaux STEP/DIR partent en nappe vers les quatre pilotes. J’ai **réaffecté les GPIO d’après le routage** pour éviter les croisements.
- Chaque sortie servo a son condensateur de 10 µF au plus près du connecteur.
- Les adresses I2C et le micropas se règlent par ponts de soudure, sans modifier la carte.

### Erreurs corrigées avant fabrication

| Première version | Problème | Correction |
|---|---|---|
| Servos pilotés par un PCF8574 | Expandeur d’entrées-sorties sans PWM matériel : mouvements saccadés | PCA9685, 16 canaux PWM |
| LiDAR sur des broches réservées à la mémoire | Risque de perturber la mémoire flash du module | UART1 sur GPIO 8 et 9 |
| Manque de broches libres | Interrupteurs câblés directement sur l’ESP32 | PCF8574 dédié aux interrupteurs |

## Interface entre la carte et le firmware

Le fichier `board_pins.h` reprend le schéma KiCad. Il isole le code des changements de la carte et refuse de compiler si deux composants partagent une adresse I2C.

```cpp
// Extrait de board_pins.h
#define MOTORS_EN_PIN 1            // ~EN commun aux 4 pilotes
#define MOTORS_EN_ACTIVE_LOW true
#define EN_5VP_PIN 2               // marche/arrêt du convertisseur 5 V puissance
#define PCA_OE_PIN 15              // ~OE, pull-up 10k : sorties coupées au démarrage

static_assert(PCF_ADDR != PCA_1_ADDR && PCF_ADDR != PCA_2_ADDR && PCF_ADDR != 0x70,
              "The PCF8574 shares its I2C address with a PCA9685, check the solder jumpers");
```

L’adresse 0x70 est exclue, car tous les PCA9685 y répondent après la mise sous tension (*all-call*).

Côté matériel, la résistance de tirage sur `~OE` garde les 32 sorties inactives tant que le firmware ne les a pas libérées.

## Propulsion

La base est à entraînement différentiel : deux roues motrices indépendantes, et une rotation sur place quand elles tournent en sens opposés. Les TMC2209 fonctionnent en mode autonome, au 1/8 de pas.

| Grandeur | Valeur |
|---|---|
| Diamètre de roue *d* | 79 mm, pneu compris |
| Entraxe *L* | 315 mm |
| Résolution moteur | 200 pas × 8 = 1 600 micropas par tour |
| Résolution au sol | 1 600 / (π × 79) ≈ 6,45 micropas/mm, soit 0,16 mm par micropas |
| Vitesse maximale réglée | 4 494 micropas/s ≈ 700 mm/s |
| Accélération réglée | 7 490 micropas/s² ≈ 1 160 mm/s² |
| Rotation de 90° | (π/2) × (*L*/2) ≈ 248 mm par roue, soit environ 1 600 micropas |

Ces valeurs sont calculées d’après la CAO, sans tenir compte du glissement ni de l’écrasement du pneu. Les constantes de diamètre et d’entraxe du firmware sont encore provisoires et seront étalonnées sur le robot. Le code applique directement ces relations :

```cpp
// Extrait du programme d’essai « carré »
static long distanceToSteps(float distanceMm)
{
  const float stepsPerMm =
      stepperSlotStepsPerRev(LEFT_WHEEL_SLOT) / (PI * WHEEL_DIAMETER_MM);
  return lroundf(distanceMm * stepsPerMm);
}

static long angleToSteps(float angleDeg)
{
  return distanceToSteps(angleDeg * PI / 180.0f * (WHEEL_BASE_MM / 2.0f));
}
```

## Détection d’obstacles

Le LD06 balaie 360° environ dix fois par seconde. Sa lecture occupe une tâche FreeRTOS sur le cœur 0, pendant que les déplacements s’exécutent sur le cœur 1. Un mutex protège le dernier balayage.

Trois points à moins de 300 mm suffisent pour déclarer un obstacle, ce qui filtre le bruit d’un point isolé. À la vitesse d’essai d’environ 350 mm/s, la distance de freinage théorique est *v*²/2*a* ≈ 52 mm.

L’absence de données est traitée comme un danger :

```cpp
// Extrait de lidar.cpp
bool Lidar::isObstacleDetected(ObstacleDirection direction, float stopDistance_mm) {
    if (direction == ObstacleDirection::None) return false;
    if (!isScanning()) return true; // blind: safer to stop than to drive into something
    float nearest, angle;
    return countPoints(direction, stopDistance_mm, nearest, angle) >= OBSTACLE_MIN_POINTS;
}
```

Après un arrêt, le robot reprend son segment vers la **cible absolue** mémorisée en micropas. L’interruption n’ajoute donc pas d’erreur de consigne :

```cpp
// Extrait du programme d’essai « carré », état MOVING
if (blocked) {
  if (!moveInterrupted) {
    leftWheel->stopMove();       // arrêt avec rampe de décélération
    rightWheel->stopMove();
    moveInterrupted = true;
  }
} else if (moveInterrupted) {
  if (!wheelsRunning()) {
    leftWheel->moveTo(targetLeft);   // même cible qu’avant l’arrêt
    rightWheel->moveTo(targetRight);
    moveInterrupted = false;
  }
}
```

## Mécanique

Le règlement limite le robot à **1 200 mm de périmètre au départ** et à **350 mm de hauteur**, sans compter le mât qui porte la balise et les capteurs placés dessous. L’arrêt d’urgence doit se trouver au sommet et s’actionner d’un geste vertical ; il peut monter jusqu’à 375 mm.

| Cote relevée sur la CAO | Valeur |
|---|---|
| Emprise au sol | 341 × 175 mm |
| Périmètre de l’enveloppe convexe | environ 960 mm |
| Plaque supérieure | 332 mm du sol |
| Sommet du mât du LiDAR (en cours de révision) | 431 mm du sol |

- **Structure** : profilés MakerBeam en aluminium de 10 × 10 mm, fermés par des plaques de 3 mm.
- **Batterie** : modèle d’outillage Parkside dans un boîtier amovible, sorti par une ouverture dans la plaque latérale.
- **Panneau de commande** : bois de 3 mm découpé au laser. L’arrêt d’urgence est à une extrémité, dégagé du mât du LiDAR. La tirette est juste à côté et la prise USB prolonge celle de l’ESP32.
- **Accès à la carte** : un support pivotant permet de la basculer pour intervenir, puis de la bloquer par vis.
- **Centre du châssis** : laissé libre pour l’ascenseur et le bras à ventouses.

![Le panneau de commande en bois avec l’arrêt d’urgence rouge, les interrupteurs et la prise USB](panneau-de-controle.jpg)
*Le panneau de commande monté sur le robot.*

## Mise en service : trois pannes

### 1. Aucun rail alimenté

- **Symptôme** : alimentation de laboratoire à 24 V, 0 A. Seule la LED batterie s’allume.
- **Analyse** : la bobine de K2 devrait consommer 16 à 20 mA. Le contact de l’arrêt d’urgence est bon au multimètre, mais son câblage ramène du +24 V sur la borne négative de la bobine. La tension à ses bornes est nulle.
- **Correction** : câblage de l’arrêt d’urgence repris, pour relier cette borne à la masse en position marche.

### 2. Court-circuit en position marche

- **Symptôme** : l’alimentation passe en limitation de courant, uniquement quand l’arrêt d’urgence est en position marche.
- **Analyse** : aucun défaut en aval du contact de K2. Le composant fautif est donc en parallèle de la bobine, et la diode de roue libre D6 devient suspecte. Une fois retirée, le défaut disparaît : je l’avais soudée à l’envers.
- **Correction** : cathode côté +24 V. La carte seule consomme alors 79 mA sous 24 V.

### 3. Condensateur détruit

- **Symptôme** : un condensateur de 100 µF explose près d’un TMC2209 pendant l’essai des moteurs.
- **Analyse** : tension nominale de 25 V sur un rail de 24 V, sans marge pour les surtensions.
- **Correction** : tous remplacés par des modèles 50 V.

Deux jours plus tard, la base exécutait le carré complet, avec arrêt et reprise sur obstacle.

## Limites et prochaine version

- Ajouter des condensateurs en entrée des trois convertisseurs, absents de cette version.
- Dévier la piste qui passe sous le boîtier métallique du TEN 50-2411, déconseillée par le fabricant.
- Ajouter une résistance de tirage sur `~EN` : la ligne est flottante jusqu’à l’initialisation du firmware.
- Câbler l’UART des TMC2209, pour régler le courant et lire les diagnostics par logiciel.

## Travaux en cours

- **Actionneur** : bras à ventouses, une pompe par pierre, rotation par servomoteur. Je conçois l’ascenseur, sur rail et moteur pas à pas. Il doit monter pendant la rotation, sinon les pierres de 320 mm heurtent la table.
- **Localisation** : l’équipe logicielle prépare une triangulation au LiDAR sur trois balises réfléchissantes, fusionnée avec la position estimée par les déplacements.

## Fichiers

- [Dépôt GitHub de l’équipe](https://github.com/Unimakers/CDR-2027)
- [Projet KiCad de la carte principale](https://github.com/Unimakers/CDR-2027/tree/main/project/ecad/carte-principale)
- [Firmware du robot principal](https://github.com/Unimakers/CDR-2027/tree/main/project/firmware/Firmware_Robot_Principale)
- [Site de documentation du projet](https://unimakers.fr/CDR-2027/)
