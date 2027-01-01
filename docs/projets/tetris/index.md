---
layout: projet
title: Tetris
resume: Un Tetris programmé en C, avec un menu qui se joue comme un jeu de plateforme et deux modes à deux joueurs.
photo: tetris-intro.png
photo_description: L'écran de lancement du jeu, le mot TETRIS en blocs colorés et deux petits personnages
categories: [Programmation, Jeu vidéo]
ordre: 6
faits:
  Statut: Terminé
  Type: Jeu sur ordinateur
  Langage: C, avec la bibliothèque SDL 3
  Réalisation: À deux, en 3 mois, projet d'école noté
---

# Partie 1 : en bref

## C'est quoi ?

C'est un Tetris pour ordinateur : des pièces tombent, on les tourne et on les range pour compléter des lignes. Il reprend les règles du jeu classique et y ajoute deux façons de jouer à deux sur le même clavier.

![Une partie en solo](tetris-partie.gif)
*Une partie en solo. À gauche les pièces mises en réserve, à droite les suivantes.*

## Pourquoi je l'ai fait

C'est un projet noté de mon école d'ingénieur, réalisé avec un collègue en 3 mois. Nous avons tout fait à deux.

## Un menu qui se joue

Il n'y a pas de liste de boutons. On dirige un petit personnage qui saute de pièce en pièce, et on entre dans un portail pour lancer une partie, voir les scores ou ouvrir les réglages. À deux, un second personnage apparaît et un nouveau portail s'ouvre.

![Le menu du jeu](tetris-menu.png)
*Le menu à deux joueurs. Les plateformes sont de vraies pièces de Tetris.*

## Trois façons de jouer

**Solo.** On vise le meilleur score. Le jeu accélère tous les 1 000 points, avec trois niveaux de difficulté, et garde les dix meilleurs scores.

**1 contre 1.** Chacun a son plateau. Le premier bloqué a perdu.

![Le mode 1 contre 1](tetris-versus.png)
*Deux plateaux côte à côte, sur le même écran.*

**Duel.** Un joueur dirige les pièces, l'autre un personnage enfermé dans le plateau. Les pièces gagnent si elles écrasent le personnage. Le personnage gagne s'il survit jusqu'à ce que les blocs dépassent la ligne en pointillés. Les rôles s'échangent à chaque manche.

![Le mode duel](tetris-duel.png)
*Le personnage doit éviter les pièces et rester en vie.*

# Partie 2 : conception technique

Cette partie s'adresse à des lecteurs qui pratiquent le C. Les extraits viennent du code du jeu ; certains sont abrégés (`/* ... */`).

## Architecture

Environ 2 300 lignes de C en cinq modules, sans autre dépendance que SDL 3 et la bibliothèque standard. Le projet est développé sous Code::Blocks avec GCC (MinGW).

| Module | Responsabilité | Dépend de SDL pour |
|---|---|---|
| `main.c` | Fenêtre, événements, boucle principale | Fenêtre, clavier, horloge |
| `jeu.c` | Règles, score, physique, menu, modes à deux | Horloge, codes de touches, rectangles |
| `affichage.c` | Rendu de tous les écrans | `SDL_Renderer` |
| `structures.c` | Grille, file, pile, liste, persistance | Types seulement |
| `pieces.c` | Tables constantes de formes et de couleurs | Types seulement |

L'état complet d'une partie tient dans une structure `Jeu`, passée par pointeur : aucune variable globale modifiable. Le mode 1 contre 1 en découle directement, puisqu'il suffit d'instancier deux plateaux et de leur appliquer les mêmes fonctions.

```c
static Jeu plateaux[2];
/* ... */
jeu_mettre_a_jour(&plateaux[i], maintenant, touches[B[i]]);
```

L'affichage reçoit un `const Jeu *` : il lit l'état et ne peut pas le modifier.

## Boucle principale et machine à états

L'énumération `EtatJeu` compte onze états (introduction, menu, jeu, pause, saisie du pseudo, fin de partie, etc.). Chaque itération suit le même ordre :

1. vider la file d'événements SDL, pour les appuis ponctuels (rotation, réserve, pause) ;
2. lire `SDL_GetKeyboardState`, pour les touches maintenues ;
3. mettre à jour la logique avec l'horodatage `SDL_GetTicks()` ;
4. dessiner, puis attendre 16 ms.

La logique dépend de l'horloge et non du nombre d'images. La chute compare le temps écoulé à un intervalle :

```c
Uint64 rapide = jeu->modeDuel ? (Uint64)jeu->duelChuteMs : 50;
Uint64 intervalle = jeu->intervalleChute;
if (descenteRapide && rapide < intervalle) intervalle = rapide;

if (tempsActuel - jeu->dernierTempsChute >= intervalle) {
    /* descend d'une case si rien ne bloque */
    jeu->dernierTempsChute = tempsActuel;
}
```

Le rendu se fait dans un repère logique fixe de 1280 × 720, que SDL met à l'échelle avec des bandes noires (`SDL_LOGICAL_PRESENTATION_LETTERBOX`).

## Structures de données

Le cahier des charges imposait une matrice dynamique, une file, une pile et une liste chaînée.

| Structure | Usage | Insertion | Retrait |
|---|---|---|---|
| `int **grille` | Plateau 20 × 10, 0 = vide, sinon type + 1 | O(1) | O(lignes × colonnes) par ligne effacée |
| File chaînée, tête et queue | Trois pièces suivantes | O(1) | O(1) |
| Pile chaînée | Réserve de trois pièces | O(1) | O(1) |
| Liste triée décroissante | Dix meilleurs scores | O(n) | Troncature au-delà de 10 |

L'allocation de la grille libère ce qui a déjà été réservé si une ligne échoue :

```c
int **allouer_grille(int lignes, int colonnes) {
    int **g = (int **)malloc((size_t)lignes * sizeof(int *));
    if (!g) return NULL;
    for (int i = 0; i < lignes; i++) {
        g[i] = (int *)calloc((size_t)colonnes, sizeof(int));
        if (!g[i]) {
            for (int k = 0; k < i; k++) free(g[k]);
            free(g);
            return NULL;
        }
    }
    return g;
}
```

Sortir une pièce de la réserve combine les deux structures : la pièce en cours retourne en **tête** de file, et le sommet de la pile prend sa place.

```c
void jeu_sortir_reserve(Jeu *jeu) {
    if (pile_est_vide(&jeu->pileReserve)) return;
    file_enfiler_tete(&jeu->fileSuivantes, jeu->courante.type);
    jeu->courante.type = pile_depiler(&jeu->pileReserve);
    apparaitre_nouvelle_piece(jeu, false);
}
```

## Pièces et collisions

Les formes sont précalculées dans une table constante `[type][rotation][ligne][colonne]`. Une rotation n'est donc qu'un changement d'indice modulo 4, sans calcul matriciel.

```c
extern const int MATRICES_PIECES[NB_TYPES_PIECES][4][4][4];
```

Le test de collision reçoit une position et une rotation **candidates**. On valide le mouvement avant de l'appliquer, sans jamais devoir l'annuler.

```c
for (int r = 0; r < 4; r++) {
    for (int c = 0; c < 4; c++) {
        if (MATRICES_PIECES[type][rotation][r][c]) {
            int gx = x + c;
            int gy = y + r;
            if (gx < 0 || gx >= GRILLE_COLONNES || gy >= GRILLE_LIGNES) return true;
            if (gy >= 0 && jeu->grille[gy][gx] != 0) return true;
        }
    }
}
return false;
```

### Rotation contre un obstacle

Si la rotation échoue sur place, quatre décalages horizontaux sont essayés (*wall kick*). C'est une version simplifiée du système officiel SRS, qui utilise aussi des décalages verticaux propres à chaque pièce.

```c
int rotSuivante = (jeu->courante.rotation + sens + 4) % 4;
int decalages[5] = {0, -1, 1, -2, 2};
for (int i = 0; i < 5; i++) {
    if (!jeu_verifier_collision(jeu, jeu->courante.type,
                                jeu->courante.x + decalages[i], jeu->courante.y, rotSuivante)
        /* && pas de contact avec le personnage en duel */) {
        /* applique le décalage et la rotation */
        return;
    }
}
```

### Délai de verrouillage

Une pièce au sol se fixe après 500 ms (*lock delay*). Chaque déplacement ou rotation réussi relance ce délai, ce qui permet de la glisser sous un surplomb.

## Score et difficulté

La pose d'une pièce enchaîne quatre étapes : détection du T-spin, ancrage dans la grille, suppression des lignes, calcul des points. Le T-spin doit être détecté **avant** l'ancrage, car la règle porte sur les cases voisines. Elle demande que le dernier mouvement soit une rotation et qu'au moins trois des quatre coins autour du centre du T soient occupés (un mur compte).

```c
for (int i = 0; i < 4; i++) {
    int vx = cx + dx[i];
    int vy = cy + dy[i];
    if (vx < 0 || vx >= GRILLE_COLONNES || vy < 0 || vy >= GRILLE_LIGNES
        || jeu->grille[vy][vx] != 0) {
        coinsOccupes++;
    }
}
return coinsOccupes >= 3;
```

| Lignes effacées | Normal | T-spin | Bonus plateau vide |
|---|---|---|---|
| 0 | 0 | 400 | |
| 1 | 100 | 800 | + 800 |
| 2 | 300 | 1 200 | + 1 200 |
| 3 | 500 | 1 600 | + 1 800 |
| 4 | 800 | | + 2 000 |

Le total est multiplié par le niveau, qui vaut `1 + score / 1000`. L'intervalle de chute décroît linéairement avec le niveau, jusqu'à un plancher :

| Difficulté | Départ | Gain par niveau | Plancher | Plancher atteint |
|---|---|---|---|---|
| Facile | 1 000 ms | 60 ms | 120 ms | Niveau 16 |
| Normal | 800 ms | 75 ms | 70 ms | Niveau 11 |
| Difficile | 550 ms | 80 ms | 45 ms | Niveau 8 |

## Gestion du clavier

La répétition automatique du système est filtrée (`event.key.repeat`), car son rythme dépend des réglages de l'utilisateur. Le jeu applique la sienne : un premier pas immédiat, 120 ms d'attente (*DAS*), puis un pas toutes les 40 ms (*ARR*).

```c
while (maintenant >= prochainDeplacement) {
    jeu_deplacer(&jeu, dir, 0);
    dernierPas = maintenant;
    prochainDeplacement += arr;
}
```

L'échéance avance d'un pas fixe au lieu de repartir de l'instant courant : le retard d'une image est rattrapé et le rythme moyen reste exact.

Les touches sont lues par *scancode*, c'est-à-dire par position physique. ZQSD sur un clavier AZERTY et WASD sur un QWERTY fonctionnent donc sans réglage.

## Mode duel : deux physiques dans une grille

Les pièces se déplacent case par case, alors que le personnage a une position en nombres flottants, exprimée en cases. Il est traité comme une boîte de 0,70 × 0,90 case, testée contre la grille et contre la pièce qui tombe.

Le mouvement est intégré à chaque image, avec un pas de temps plafonné à 30 ms pour limiter l'effet d'un ralentissement ou d'une pause :

```c
if (dt > 0.03f) dt = 0.03f;
/* ... */
if (saut && !perso_libre(jeu, jeu->persoX, jeu->persoY + 0.02f)) jeu->persoVY = -PERSO_SAUT;
jeu->persoVY += PERSO_GRAVITE * dt;
float ny = jeu->persoY + jeu->persoVY * dt;
```

Avec une impulsion de 13,5 cases/s et une gravité de 40 cases/s², la hauteur de saut théorique vaut v² / 2g ≈ 2,3 cases : le personnage peut franchir deux blocs, pas trois.

Quand une pièce le recouvre, le jeu teste la position juste sous elle. Si elle est libre, le personnage est poussé, sinon il est écrasé :

```c
if (perso_libre(jeu, jeu->persoX, (float)bas)) {
    jeu->persoY = (float)bas;
    jeu->persoVY = 0.0f;
} else {
    jeu->vainqueur = 1;
    jeu->etat = ETAT_DUEL_FIN;
    return;
}
```

**Équilibrage.** La vitesse latérale des pièces est liée à leur vitesse de chute (six pas par case descendue), et celle du personnage vaut 1,25 fois cette vitesse. Le rapport de force reste donc constant quand le jeu accélère. Marteler la touche ne contourne pas cette limite, car le délai depuis le dernier pas est vérifié à chaque nouvel appui.

## Menu en plateformes

Les plateformes sont décrites par des données (type de pièce, rotation, colonne, ligne, condition d'affichage) et réutilisent `MATRICES_PIECES` pour le dessin comme pour les collisions. On les traverse par le dessous : l'atterrissage n'est accepté que si le personnage descend et si ses pieds étaient au-dessus du bloc à l'image précédente.

```c
if (a->vy >= 0 && piedsAvant <= ry + 0.5f && a->y + AVATAR_TAILLE >= ry &&
    a->x + AVATAR_TAILLE - 6 > rx && a->x + 6 < rx + rw) {
    a->y = ry - AVATAR_TAILLE;
    a->vy = 0;
    a->auSol = true;
}
```

## Persistance des scores

Les scores sont écrits en texte à côté de l'exécutable, au format `table;score;lignes;niveau;difficulte;pseudo`. Le pseudo est placé en dernier, et le caractère `;` est refusé à la saisie. À la lecture, la taille du pseudo est bornée et toute ligne mal formée est ignorée :

```c
if (sscanf(ligne, "%d;%d;%d;%d;%d;%20[^\r\n]",
           &t, &score, &lignes, &niveau, &diff, pseudo) == 6) {
    if (t < 0 || t >= nbTables) continue;
    /* ... */
    scores_ajouter(&tables[t], pseudo, score, lignes, niveau, diff);
}
```

## Vérifications

- Compilation avec GCC et `-Wall -Wextra` : aucun avertissement.
- Parties automatiques en solo, en 1 contre 1 et en duel sous AddressSanitizer, LeakSanitizer et UndefinedBehaviorSanitizer (Linux) : aucune fuite ni erreur signalée.

## Limites connues

- **Tirage des pièces.** `rand() % 7` est indépendant à chaque tirage : une même pièce peut manquer longtemps. Le tirage par « sac de 7 » des Tetris modernes garantirait chaque pièce une fois par série.
- **Réserve sans restriction.** On peut ranger et ressortir des pièces sans fin, ce qui replace à chaque fois la pièce en haut. Une seule utilisation par pièce posée corrigerait ce point.
- **Verrouillage repoussable.** Le délai de 500 ms est relancé sans limite de nombre par les déplacements et les rotations.
- **Descente rapide du personnage.** En duel, elle ajoute une vitesse fixe par image, sans tenir compte du temps écoulé. C'est la seule partie de la physique qui dépend de la fréquence d'affichage.
