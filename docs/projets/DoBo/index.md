---
layout: projet
title: DoBo
resume: Un robot roulant en forme de donut, pensé pour accueillir n'importe quelle extension sur le dessus. Mon premier robot avec ma propre carte électronique.
photo: cao-dobo-ensemble.png
photo_entiere: true
photo_description: Modèle 3D de DoBo vu de trois quarts, plaque centrale en place
categories: [Robotique, Électronique]
ordre: 2
faits:
  Statut: Terminé et fonctionnel
  Type: Robot roulant à deux roues
  Cerveau: XIAO ESP32-S3 Plus
  Pilotage: Bluetooth, RemoteXY
  Taille: 20 cm de diamètre, 8 cm de haut
  Carte électronique: Conçue sous KiCad
  Réalisation: Seul, en environ 2 mois
  Prochaine étape: Robot aspirateur autonome
---

# Partie 1 — Présentation (pour tout le monde)

## C'est quoi, Dobo ?

Dobo est un **petit robot roulant** en forme de disque, d'environ 20 cm de diamètre pour 8 cm de haut. Il se pilote depuis un téléphone avec un joystick : on pousse vers l'avant, il avance, on pousse sur le côté, il tourne. C'est un peu le cousin d'un robot aspirateur… mais **sans l'aspiration**, pour l'instant.

Le nom vient de sa forme :

- **Do** comme *donut* : le dessus est creux au centre, comme un beignet ;
- **Bo** comme *bot*.

![Modèle 3D de DoBo sans sa plaque centrale : le trou laisse voir les moteurs et la batterie](cao-dobo-trou-central.jpg)

## Pourquoi je l'ai fait

Deux raisons, qui se complètent :

1. **Apprendre à concevoir une carte électronique.** Je n'en avais jamais dessiné. Je savais utiliser KiCad, mais je n'avais jamais fait fabriquer une vraie carte. Dobo est mon terrain d'entraînement.
2. **Avoir une base roulante réutilisable.** Plutôt que de refaire un robot à chaque idée, je voulais un « châssis » sur lequel poser ce que je veux : un ventilateur, un plateau, un futur module d'aspirateur, éventuellement un bras.

Et puis, je trouve la forme jolie.

## Ce qui le rend spécial : la modularité

Le trou au milieu n'est pas là pour faire joli. C'est **la prise d'extension** :

- une plaque (ou n'importe quel projet) se pose **par-dessus** le robot ;
- elle porte des **petits crochets** en dessous ;
- on la **tourne** de 30° et elle se verrouille sous les **3 crans** du robot ;
- pour la changer, on tourne dans l'autre sens et on la retire.

Aucune vis, aucun outil : on **échange les extensions en quelques secondes**.

![Modèle 3D : une plaque d'extension au-dessus du robot, puis verrouillée après rotation](cao-extension-avant-apres.jpg)

Chaque extension peut aussi utiliser le robot comme source d'énergie et de commande : elle accède à **l'alimentation**, à **4 broches d'entrée-sortie** et à **un bus I2C**. Si elle a besoin de davantage, elle peut embarquer son propre microcontrôleur, branché en « esclave » sur le principal, ou même fonctionner totalement seule avec sa propre alimentation et communiquer en Bluetooth.

| Module | Statut |
|---|---|
| Ventilateur (mini ventilateur 5 V) | ✅ réalisé |
| Plaque de finition (acrylique) | ✅ réalisée |
| Aspirateur | 🔜 prévu (prochain projet) |
| Bras robot | ⚠️ prévu au départ, peu probable maintenant |

![Dobo avec le module ventilateur fixé sur le dessus](dobo-module-ventilo.jpg)

## Comment ça marche, en simple

- **Le cerveau** : une petite carte de la taille d'un pouce (XIAO ESP32-S3) qui reçoit les ordres du téléphone par Bluetooth.
- **Les muscles** : deux moteurs pas à pas, un par roue. Un moteur pas à pas tourne par petits « pas » précis, ce qui rend le robot très régulier.
- **Les interprètes** : deux petits circuits (TMC2209) qui transforment les ordres du cerveau en courant pour les moteurs, et qui les rendent silencieux.
- **L'énergie** : une batterie externe USB de 20 000 mAh, cachée dans le robot.

```mermaid
flowchart LR
    T[📱 Téléphone<br/>appli RemoteXY] -- Bluetooth --> C[🧠 XIAO ESP32-S3]
    C -- STEP / DIR --> D1[Driver TMC2209 gauche]
    C -- STEP / DIR --> D2[Driver TMC2209 droit]
    D1 --> M1[Moteur gauche + roue]
    D2 --> M2[Moteur droit + roue]
    B[🔋 Batterie USB 5 V] --> C
    B --> D1
    B --> D2
    C -. 4 GPIO + I2C + alim .-> E[🧩 Extension sur le dessus]
```

## L'anecdote

La première fois que Dobo a roulé au joystick, j'étais tellement fatigué et désespéré de me battre avec le code que je n'y croyais plus. Puis il s'est mis à bouger exactement comme je le voulais. J'ai joué avec pendant **3 heures d'affilée** : voir ce petit cercle aller où je lui disais, c'était hypnotisant.

## En chiffres

| | |
|---|---|
| Diamètre | 20 cm |
| Hauteur | 8 cm |
| Masse | ≈ 700 g |
| Charge tractable (total moteurs) | ≈ 2,5 kg (donc ≈ 2 kg de marge pour les extensions) |
| Portée Bluetooth testée | 15 m |
| Temps de réalisation | ≈ 2 mois |

---

# Partie 2 — Documentation technique

Cette partie s'adresse à des lecteurs du métier. Les cotes viennent du modèle Onshape et les données de la carte viennent du projet KiCad. Les valeurs calculées sont signalées comme telles, et les mesures sont regroupées au point [2.5](#25-tests-et-performances).

## 2.1 Architecture générale

DoBo est une base à **entraînement différentiel** : deux roues motrices coaxiales, quatre patins de glisse, aucune roue directrice. La commande est en **boucle ouverte** : il n'y a ni codeur, ni centrale inertielle, et la position n'est connue que par le nombre de pas envoyés.

| Fonction | Composant | Interface |
|---|---|---|
| Microcontrôleur | Seeed Studio **XIAO ESP32-S3 Plus** | — |
| Étage de puissance | 2 × **TMC2209** (modules *SilentStepStick*) | STEP/DIR par driver, EN commun |
| Moteurs | 2 × **NEMA17** bipolaires, montés **dos à dos** | 4 fils, Molex KK 2,54 mm |
| Transmission | Prise directe, roue sur l'arbre moteur | rapport 1:1 |
| Appuis | 4 patins en **PTFE** | — |
| Commande | Application **RemoteXY**, appareil `DOBO` | Bluetooth Low Energy |
| Alimentation | Batterie externe USB **20 000 mAh**, 5 V | XT30, interrupteur en série |
| Extensions | Trou central, fixation à baïonnette | 5 V, 3,3 V, GPIO, I2C, SPI, UART |
| Capteur | Ultrason, soudé aux broches du 2×7 | **non exploité** dans le code |
| Signalisation | 2 LED (5 V et 3,3 V), buzzer | buzzer non utilisé dans le code |

### Trajet de l'énergie

```mermaid
flowchart LR
    BAT[Batterie USB 5 V] --> J9[J9 XT30]
    J9 --> SW[J5 interrupteur]
    SW --> V5((+5V))
    V5 --> VM[VM des 2 TMC2209]
    V5 --> J3[J3 sortie 5 V]
    V5 --> D3[D3 SS14]
    D3 --> XIAO[VBUS du XIAO]
    XIAO --> V3((+3V3))
    V3 --> VIO[VIO des 2 TMC2209]
    V3 --> J4[J4 sortie 3,3 V]
```

L'interrupteur coupe tout le robot, moteurs compris. Le 3,3 V provient du régulateur du XIAO : la sortie J4 partage donc son courant avec le microcontrôleur et la logique des drivers.

## 2.2 La carte électronique

Conçue **entièrement sous KiCad 9**, fabriquée par **JLCPCB**. C'était ma toute première carte.

![Rendu 3D de la carte nue, vue du dessus](pcb-nue.jpg)

![Rendu 3D de la carte nue, vue du dessous](pcb-nue-dessous.jpg)

![Carte assemblée avec les deux TMC2209, le XIAO et les connecteurs](pcb-assemblee.jpg)

### Schéma

![Schéma complet de la carte sous KiCad](schema-kicad.png)

[Ouvrir le schéma en grand](schema-kicad.png)

| Bloc | Contenu |
|---|---|
| **Drivers moteurs** | 2 × TMC2209 (U1 gauche, U2 droit), 2 connecteurs Molex KK 4 points (J1 `STEPPER G`, J7 `STEPPER D`), 2 condensateurs de découplage de VM (C1, C3) |
| **Micropas** | 2 cavaliers à souder par driver (JP1/JP2 et JP3/JP4), qui relient MS1 et MS2 au 3,3 V |
| **Alimentation** | XT30 batterie (J9), XT30 interrupteur (J5), 2 XT30 de sortie : 5 V (J3) et 3,3 V (J4) |
| **Protection** | Diode Schottky SS14 (D3) entre le +5 V et VBUS |
| **Témoins** | LED 5 V (D4) et LED 3,3 V (D5), résistances de 1 kΩ (R4, R5) |
| **Buzzer** | BZ1 sur D0 (GPIO1) |
| **Extension** | Connecteur 2×7 (J2) : GPIO libres, I2C, UART, SPI |
| **Fixation** | 4 trous M3 reliés à la masse (H1 à H4) |

**Rôle de D3.** L'anode est sur le +5 V et la cathode sur VBUS. Quand le XIAO est branché à un ordinateur pour être programmé, la diode empêche l'USB d'alimenter les moteurs et les extensions, ou de débiter dans la batterie. En contrepartie, le XIAO reçoit le 5 V diminué de la chute de tension de la diode.

### Routage

| Caractéristique | Valeur |
|---|---|
| Dimensions | 80 × 59 mm, épaisseur 1,6 mm |
| Couches | 2, composants sur la face supérieure |
| Pistes +5 V, GND et phases moteur | **2 mm** |
| Pistes 3,3 V | 1 mm (0,5 mm sur un court tronçon) |
| Pistes de signal | 0,5 mm |
| Masse | 1 zone de cuivre par face, environ 540 mm² dessus et 440 mm² dessous, isolement de 1 mm |
| Vias | **Aucun** : les changements de face passent par les pastilles traversantes |

Les phases moteur sont très courtes, environ 5 mm entre chaque driver et son connecteur, ce qui limite la surface des boucles où le courant est découpé.

### Brochage

| Signal | Broche XIAO | GPIO | Remarque |
|---|---|---|---|
| STEP gauche | pastille supplémentaire | **GPIO39** | |
| DIR gauche | D2 | **GPIO3** | broche de *strapping* |
| STEP droit | pastille supplémentaire | **GPIO38** | |
| DIR droit | D1 | **GPIO2** | |
| EN | D8 | **GPIO7** | commun aux 2 drivers, actif à l'état bas |
| Buzzer | D0 | GPIO1 | non utilisé dans le code |
| I2C (extensions) | D4 / D5 | GPIO5 (SDA) / GPIO6 (SCL) | |

Le connecteur J2 expose les GPIO 4, 5, 6, 8, 9, 10, 11, 12, 13, 40, 41, 42, 43 et 44. Sur la carte montée, **aucun connecteur n'est soudé sur J2** : les fils le sont directement.

Comme EN est commun, les deux moteurs sont toujours alimentés ou libérés ensemble. Quand EN est à l'état haut, les sorties sont en haute impédance et les roues tournent librement.

### Configuration des TMC2209

Les drivers fonctionnent en mode autonome, sans liaison UART. Les micropas dépendent donc seulement de l'état de MS1 et MS2 à l'alimentation :

| MS2 | MS1 | Micropas |
|---|---|---|
| **0** | **0** | **1/8 (réglage de DoBo)** |
| 0 | 1 | 1/32 |
| 1 | 0 | 1/64 |
| 1 | 1 | 1/16 |

Les cavaliers sont restés ouverts et les entrées MS1 et MS2 ont un rappel interne à la masse : le driver est en **1/8 de pas**. Il interpole ensuite chaque micropas en 256 positions en interne, ce qui donne un mouvement silencieux sans augmenter la fréquence STEP demandée au microcontrôleur.

### Alimentation des moteurs en 5 V

Une seule tension alimente tout le robot : pas de convertisseur, et une batterie USB du commerce suffit. Ce choix a deux conséquences :

- **Marge de tension faible.** Le TMC2209 est donné pour un minimum de **4,75 V** sur VM. Il ne reste que 0,25 V pour les pertes dans le câble, les connecteurs, l'interrupteur et les pistes, lors des appels de courant.
- **Couple limité à haute vitesse.** La force contre-électromotrice augmente avec la vitesse. Avec 5 V, le courant n'a plus le temps de s'établir dans les bobines, et le couple chute plus tôt qu'avec 12 ou 24 V.

C1 et C3 valent **100 nF** sur le schéma. Ils filtrent les fronts rapides, mais ne fournissent pas l'énergie des appels de courant : le fabricant recommande au moins **100 µF** à faible résistance série, près du driver. Cette correction est prévue sur la V2.

## 2.3 La mécanique

### Cotes principales

| Grandeur | Valeur (modèle 3D) |
|---|---|
| Diamètre de la coque | 206 mm |
| Hauteur totale, roues comprises | 76 mm |
| Entraxe des roues (voie) | **112 mm** |
| Diamètre de roue | jante de 60 mm, **67 mm** avec le silicone |
| Largeur de roue | 20 mm |
| Garde au sol sous la plaque | 5,2 mm |
| Plaque de base | 3 mm |
| Ouverture centrale | Ø 100 mm |

### Structure

| Pièce | Matériau | Fabrication |
|---|---|---|
| Plaque de base | Acrylique | Découpe laser (≈ 30 s) |
| Cercle latéral | PLA | Impression 3D (≈ 8 h) |
| Chapeau arrondi | PLA | Impression 3D (≈ 8 h) |
| Plaque centrale (bouche le trou) | Acrylique | Découpe laser |
| Roues | Jante imprimée en 3D + silicone | Silicone coulé dans un moule imprimé en 3D |
| Patins (×4) | PTFE | — |

![Vue éclatée du modèle 3D : plaque centrale, chapeau, cercle latéral, moteurs et carte, plaque de base](cao-dobo-eclate.jpg)

La plaque de base porte tous les éléments lourds : moteurs, batterie et carte. Le cercle et le chapeau ne servent que d'enveloppe et de support pour les extensions. On peut donc ouvrir le robot sans toucher à la transmission.

Les deux moteurs sont **dos à dos**, arbres vers l'extérieur et roues sur le diamètre du robot. Le centre de rotation est ainsi au centre du disque : DoBo pivote sur place sans presque dépasser son propre diamètre.

**Imprimantes :** les mêmes que pour Minitto (Bambu Lab A1 mini).

![Modèle 3D de DoBo sans le chapeau : roues, moteurs dos à dos, batterie et emplacement de la carte](cao-dobo-interieur.jpg)

![Intérieur de Dobo sans le chapeau : moteurs, carte, batterie dans son compartiment](dobo-interieur.jpg)

### La fixation à baïonnette

| Élément | Valeur (modèle 3D) |
|---|---|
| Crans sur le robot | **3**, répartis tous les 120° |
| Dimensions d'un cran | secteur de 20°, 5 mm de profondeur radiale, 3 mm d'épaisseur |
| Encoches d'entrée de la plaque | 3 secteurs de 20° |
| Gorge de verrouillage | 5 mm de haut, secteurs de 50° |
| Rotation pour verrouiller | **30°** |
| Passage des câbles | par l'ouverture centrale |

La plaque d'extension est un empilement de trois couches : l'anneau du bas porte les encoches d'entrée, l'anneau du milieu forme la gorge, et la plaque du dessus ferme l'ensemble. Les encoches passent autour des crans, puis la rotation amène l'anneau du bas sous eux. La course est égale à la largeur de la gorge moins celle du cran, soit 50° − 20° = **30°**, et le bout de la gorge sert de butée.

Le cran de 3 mm dans une gorge de 5 mm laisse 2 mm de jeu vertical dans le modèle. L'effort d'arrachement est repris par les crans ; rien ne bloque en revanche la rotation inverse, à part le frottement.

![Modèle 3D : les ergots du chapeau et les encoches sous une plaque d'extension](cao-ergots-encoches.jpg)

### Les roues

Les premières roues étaient imprimées d'un bloc en PLA : **elles patinaient**. En boucle ouverte, tout glissement devient une erreur de position que rien ne corrige, donc l'adhérence compte autant que la précision des moteurs.

La version finale associe une **jante** rigide et une bande de roulement en **silicone** (celui qu'on utilise pour les moules à plâtre), épaisse de 3,5 mm. La jante est placée dans un **moule** imprimé en 3D, fait d'un fond et de six parois démontables, puis le silicone est coulé directement dessus. Les encoches en périphérie de la jante retiennent mécaniquement le silicone, qui colle mal au plastique.

![Modèle 3D : roue de test imprimée d'un seul bloc, et roue finale avec sa jante et son silicone](cao-roues-comparaison.jpg)

![Modèle 3D : le moule de la roue ouvert autour de la jante, et la roue terminée](cao-roue-moule.jpg)

## 2.4 Le code

Fichier : `bodo.ino`, écrit dans l'Arduino IDE. Bibliothèques : **RemoteXY** pour la liaison BLE et l'interface, **AccelStepper** pour la génération des pas.

### Structure

Tout s'exécute dans une boucle unique et **non bloquante** :

```
loop()
 ├── RemoteXYEngine.handler()        ← lit le téléphone
 ├── calculerVitessesCibles()        ← joystick → vitesses voulues (G/D)
 ├── appliquerRampeAcceleration()    ← rapproche doucement la vitesse réelle de la cible
 └── entrainerMoteurs()              ← envoie les pas aux moteurs
```

`entrainerMoteurs()` appelle `runSpeed()` pour chaque moteur. Cette fonction émet **au plus un pas par appel**, si l'échéance est passée. À 4 000 pas/s, la boucle entière doit donc durer moins de **250 µs**. Tout traitement plus long, par exemple un échange BLE, retarde un pas et crée une irrégularité de vitesse.

### Réglages

```cpp
const float MOTOR_D_INVERT = -1.0;    // moteurs dos à dos : le droit tourne à l'envers
const float MAX_SPEED      = 4000.0;  // pas/s, joystick à fond
const float MAX_SPEED_ABS  = 4500.0;  // limite de sécurité
const float TURN_RATIO     = 0.6;     // part de la vitesse consacrée au virage
const float ACCEL_STEP     = 20.0;    // pas/s gagnés à chaque tour de loop() (douceur de la rampe)
```

`TURN_RATIO` et `ACCEL_STEP` ont été choisis **par essais**.

### Mélange différentiel

Le joystick 02 donne l'avance (axe Y) et le virage (axe X). Le mélange les combine en une vitesse par roue :

```cpp
vitesseCibleG = limiterVitesse(MAX_SPEED * (avance + virage * TURN_RATIO));
vitesseCibleD = limiterVitesse(MAX_SPEED * (avance - virage * TURN_RATIO) * MOTOR_D_INVERT);
```

- **Avance seule** : les deux roues ont la même vitesse, le robot va droit.
- **Virage seul** : vitesses opposées, le robot pivote sur place, à 60 % de la vitesse maximale.
- **Mélange** : trajectoire en arc de cercle, de rayon `R = (L / 2) × (vG + vD) / (vG − vD)`, avec `L` = 112 mm. Ici, `vD` est la vitesse de la roue droite avant l'inversion de sens.

**Effet de la saturation.** Joystick à fond dans les deux axes, la roue extérieure demanderait 6 400 pas/s et `limiterVitesse()` la ramène à 4 500, alors que la roue intérieure reste à 1 600. Le rapport des vitesses change : le rayon calculé passe de 93 à 118 mm, et le virage est plus large que demandé. Réduire les deux vitesses dans le même rapport conserverait la courbure.

### Rampe d'accélération

Un moteur pas à pas décroche si on lui impose une vitesse trop élevée d'un coup. La vitesse appliquée se rapproche donc de la cible par incréments :

```cpp
float rampeVersCible(float actuelle, float cible, float pas) {
  if (actuelle < cible)      { actuelle += pas; if (actuelle > cible) actuelle = cible; }
  else if (actuelle > cible) { actuelle -= pas; if (actuelle < cible) actuelle = cible; }
  return actuelle;
}
```

Le test après chaque incrément évite de dépasser la cible et d'osciller autour. De l'arrêt à 4 000 pas/s, il faut **200 tours de boucle**. L'incrément étant appliqué par tour et non par unité de temps, l'accélération réelle dépend de la durée de la boucle : tout ajout de code la modifie.

### Cinématique théorique

| Grandeur | Calcul | Valeur |
|---|---|---|
| Pas par tour de roue | 200 × 8 | 1 600 |
| Avance par micropas | π × 67 mm / 1 600 | 0,13 mm |
| Rotation par micropas des deux roues, sur place | 2 × 0,13 / 112 rad | 0,13° |
| Vitesse maximale en ligne droite | 4 000 / 1 600 × π × 67 mm | ≈ 53 cm/s |
| Vitesse de rotation sur place | à 2 400 pas/s | ≈ 320 °/s, soit 0,9 tour/s |

> ⚠️ Valeurs calculées avec les cotes du modèle 3D, sans glissement. La vitesse maximale n'a **jamais été mesurée**.

### Liaison BLE

```cpp
#define REMOTEXY_MODE__ESP32CORE_BLE
#define REMOTEXY_BLUETOOTH_NAME "DOBO"
#define REMOTEXY_ACCESS_PASSWORD "VOTRE_MOT_DE_PASSE"   // à personnaliser
```

L'interface RemoteXY contient deux joysticks et un sélecteur. Seul le joystick 02 est utilisé ; les autres commandes sont réservées à de futures extensions.

## 2.5 Tests et performances

| Test | Résultat |
|---|---|
| Portée BLE | **15 m** testés |
| Régularité | Mouvements constants et fiables |
| Précision | Le robot avance toujours à la **même distance** et au **même angle** (vérifié par des tests avec marquage au sol) |
| Vitesse maximale | Non testée |
| Autonomie | Non mesurée (usage ≈ 1 fois par semaine, pas rechargé depuis 4 mois) |
| Bugs détectés | Aucun en fonctionnement normal |

![Marquage au sol utilisé pour les tests de précision, avec le robot au point de départ](dobo-test-precision.jpg)

---

# Partie 3 — Guide de construction

## 3.1 Matériel

### Électronique

| Quantité | Élément | Remarque |
|---|---|---|
| 1 | Carte électronique Dobo | fabriquée par JLCPCB (fichiers KiCad fournis) |
| 1 | Seeed Studio XIAO ESP32-S3 Plus | |
| 2 | Modules TMC2209 SilentStepStick | |
| 2 | Moteurs NEMA17 | |
| 2 | Connecteurs Molex KK 4 points (J1, J7) | pour les moteurs |
| 4 | Connecteurs XT30 | batterie, interrupteur, sorties 5 V et 3,3 V |
| 1 | Interrupteur marche/arrêt | |
| 1 | Buzzer | |
| 1 | Capteur ultrason | optionnel |
| 2 | LED CMS 1206 + 2 résistances 1 kΩ 1206 | témoins |
| 1 | Diode SS14 | |
| 2 | Condensateurs de découplage | |
| 1 | Batterie externe USB 20 000 mAh | |

### Mécanique

| Quantité | Élément |
|---|---|
| 1 | Plaque acrylique de base (découpe laser) |
| 1 | Cercle latéral PLA (≈ 8 h) |
| 1 | Chapeau PLA (≈ 8 h) |
| 1 | Plaque acrylique centrale |
| 2 | Roues Ø 67 mm : jante de 60 mm imprimée en 3D et silicone coulé |
| 4 | Patins PTFE |
| — | Visserie M3 |

### Outils

Fer à souder, imprimante 3D, découpeuse laser, câble USB-C, téléphone avec l'application RemoteXY.

![Tout le matériel posé à plat sur une table, avant montage](dobo-materiel.jpg)

## 3.2 Étapes

### Étape 1 — Faire fabriquer la carte

1. Récupérer les fichiers Gerber dans `dobo-kicad.zip`, ou les générer depuis `robot aspi.kicad_pcb` dans KiCad.
2. Les envoyer chez JLCPCB (2 couches, 1,6 mm).
3. Attendre la livraison.

![Capture de la commande JLCPCB ou des fichiers Gerber](etape1-jlcpcb.jpg)

### Étape 2 — Imprimer et découper

1. Imprimer le cercle latéral et le chapeau en PLA (≈ 8 h chacun).
2. Découper les deux plaques acryliques au laser (≈ 30 s).

![Les pièces PLA et acryliques côte à côte à la sortie des machines](etape2-pieces.jpg)

### Étape 3 — Souder la carte

1. Souder les composants CMS (LED, résistances, diode).
2. Souder les connecteurs XT30 et Molex.
3. Monter les supports des TMC2209 et du XIAO.
4. Souder les condensateurs de découplage.
5. Souder le buzzer.
6. Laisser **JP1 et JP2 ouverts** (1/8 de pas).

![Carte pendant la soudure : composants CMS](etape3-soudure-cms.jpg)

![Carte finie vue du dessus et du dessous](etape3-carte-finie.jpg)

### Étape 4 — Installer moteurs et roues

1. Fixer les NEMA17 **dos à dos** sur la plaque de base.
2. Monter les roues directement sur les arbres.
3. Fixer les 4 patins PTFE.

![Moteurs fixés dos à dos sur la plaque acrylique](etape4-moteurs.jpg)

![Roues montées et patins en place](etape4-roues.jpg)

### Étape 5 — Câbler

1. Brancher les moteurs sur J1 (gauche) et J7 (droit).
2. Brancher la batterie sur le XT30 BAT et l'interrupteur sur le XT30 dédié.
3. Placer la batterie dans son compartiment.

![Câblage complet vu du dessus, avec la batterie dans son compartiment](etape5-cablage.jpg)

### Étape 6 — Assembler le châssis

1. Fixer la carte sur la plaque de base.
2. Poser le cercle latéral, puis le chapeau.
3. Vérifier que les connecteurs d'extension sont accessibles par le trou central.

![Assemblage du cercle latéral puis du chapeau](etape6-chassis.jpg)

### Étape 7 — Programmer

1. Installer dans l'Arduino IDE les bibliothèques **RemoteXY** et **AccelStepper**.
2. Ouvrir `bodo.ino` et remplacer le mot de passe BLE par le vôtre.
3. Choisir la carte **XIAO ESP32-S3**, puis téléverser.

### Étape 8 — Configurer RemoteXY

1. Dans l'application, ouvrir le projet **Dobo** (2 joysticks + 1 sélecteur).
2. Se connecter à l'appareil Bluetooth `DOBO`.
3. Utiliser le **joystick 02**.

![Capture d'écran de l'interface RemoteXY de Dobo](etape8-remotexy.png)

### Étape 9 — Premiers tests

1. Allumer le robot, vérifier que les deux **LED témoin** s'allument.
2. Pousser doucement le joystick vers l'avant : les deux roues doivent avancer dans le **même sens**.
3. Si une roue tourne à l'envers, vérifier `MOTOR_D_INVERT`.
4. Tester le pivot sur place, puis les courbes.

> 💡 **Astuce** : lancer le joystick **trop vite juste après l'allumage** peut provoquer des mouvements étranges. Laisser le robot démarrer une seconde avant de le piloter.

---

# Limites connues et améliorations

## Ce qui n'est pas parfait

| Constat | Détail |
|---|---|
| **Mouvements étranges au démarrage** | Si une action est lancée trop vite après l'allumage, le robot peut faire des mouvements imprévus. Cause non investiguée. |
| **Pas d'arrêt sur perte de connexion** | Quand le téléphone se déconnecte, le robot **continue souvent dans son dernier état**. Le code n'utilise pas le drapeau `connect_flag`. |
| **Erreurs de conventions** | Quelques erreurs de conventions de placement des pistes et des composants, et dans le schéma : ma première carte, sans tous les repères. |
| **Carte trop petite** | Une V2 est prévue pour le robot aspirateur. |
| **Capteur ultrason non exploité** | Câblé mais pas utilisé : le robot est piloté à la main. |

## Pistes pour corriger

**1. Arrêter le robot à la déconnexion** (une ligne à ajouter dans `calculerVitessesCibles()`) :

```cpp
if (!RemoteXY.connect_flag) {   // téléphone déconnecté → on s'arrête
  vitesseCibleG = 0;
  vitesseCibleD = 0;
  return;
}
```

**2. Comprendre le comportement au démarrage.** Deux pistes à tester :

- **GPIO3 (DIR gauche) est une broche de *strapping*** de l'ESP32-S3 : son niveau au démarrage influence la configuration de la puce. Une V2 devrait l'éviter pour une sortie critique.
- L'entrée **EN** des drivers n'est pilotée qu'à la fin de l'initialisation : avant ça, les drivers sont actifs alors que les broches STEP/DIR flottent. C'est une hypothèse, non vérifiée.

**3. Pour la V2 de la carte :**

- plus grande, pour accueillir les modules d'extension et l'aspirateur ;
- découplage complet de VM : **chimique d'au moins 100 µF** et céramique, au plus près de chaque driver ;
- éloigner du bord les pistes `STEP G`, `DIR G` et une partie de la masse : sur la V1, elles affleurent le contour de la carte, sous la distance de 0,5 mm fixée dans les règles du projet ;
- connecteur propre pour le capteur ultrason, plutôt que des fils soudés ;
- vérifier les broches de strapping ;
- relire les conventions de schéma et de placement.

**4. Pour le programme** (propositions, pas encore testées sur le robot) :

Conserver la courbure quand une roue sature, en réduisant les deux vitesses dans le même rapport :

```cpp
float g = MAX_SPEED * (avance + virage * TURN_RATIO);
float d = MAX_SPEED * (avance - virage * TURN_RATIO);
float maxi = max(fabsf(g), fabsf(d));
if (maxi > MAX_SPEED_ABS) {          // une roue dépasse la limite
  g *= MAX_SPEED_ABS / maxi;         // même rapport pour les deux :
  d *= MAX_SPEED_ABS / maxi;         // le rayon du virage ne change pas
}
vitesseCibleG = g;
vitesseCibleD = d * MOTOR_D_INVERT;
```

Rendre l'accélération indépendante de la durée de la boucle, en calculant l'incrément à partir du temps écoulé :

```cpp
static uint32_t dernier = micros();
uint32_t maintenant = micros();
float dt = (maintenant - dernier) * 1e-6f;   // secondes depuis le dernier passage
dernier = maintenant;
float pas = ACCELERATION * dt;               // ACCELERATION en pas/s², à régler par essais
```

## Évolutions prévues

- 🌀 **Module aspirateur** et passage en robot aspirateur ;
- 🤖 **Mode autonome** avec le capteur ultrason ;
- 📡 Extensions avec microcontrôleur esclave ou module Bluetooth autonome ;
- 🔋 Mesure de l'autonomie et de la vitesse maximale.

---

# Fichiers du projet

Le projet KiCad est à télécharger ci-dessous. Le programme et les pièces 3D arriveront bientôt.

| Fichier | Contenu |
|---|---|
| `bodo.ino` | Firmware (Arduino IDE) |
| [`dobo-kicad.zip`](dobo-kicad.zip){: download="dobo-kicad.zip"} | Projet KiCad complet (schéma, routage) et fichiers Gerber envoyés à JLCPCB |
| `dobo-stl.zip` | Pièces 3D au format STL : coque, supports, roues et leur moule, base d'extension |
