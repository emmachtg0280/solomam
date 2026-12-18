# Design system Solomam

Source de vérité : le fichier Figma (pages Fondations, Ton & vocabulaire, Composants, Maquettes). Ce document reprend ses règles pour le code. En cas d’écart, Figma l’emporte. Mise à jour : 18 décembre 2026.

## Couleurs : règle 60-30-10

Le fond crème (`#fbf6ee`) ne compte pas. Sur ce qui est posé dessus :

- **60 % brun** : titres, textes, cartes, rubriques Aides & budget et Vie quotidienne.
- **30 % bleu clair** : suggestions, étiquettes, filtres, rubrique Accompagnement.
- **10 % bleu roi** : ce qui fait agir (bouton Rechercher, liens, favori). Jamais en fond de section ni sur un titre.

| Jeton | Valeur | Usage |
|---|---|---|
| brun/50 | `#f8f2ec` | fond doux Vie quotidienne |
| brun/100 | `#f0e4d8` | rubrique Vie quotidienne, cartes aides |
| brun/300 | `#cfae90` | lignes |
| brun/600 | `#79513a` | couleur de marque, texte secondaire, logo |
| brun/700 | `#5f3c2c` | titres, texte principal, rubrique Aides & budget |
| brun/900 | `#211b18` | texte très foncé |
| bleu/50 | `#f3f6ff` | fond doux Accompagnement |
| bleu/100 | `#e7eeff` | suggestions, étiquettes, sélecteur de territoire, rubrique Accompagnement |
| bleu roi | `#165dff` | actions |
| bleu/700 | `#0e45c4` | survol des actions, texte sur bleu clair |

Pas d’autre couleur : le jaune, le corail, l’abricot et les accents poudre, paille et pêche sont abandonnés.

## Rubriques

Une couleur par rubrique, la même partout (carte de l’accueil, en-tête de page, onglet actif) :

| Rubrique | Couleur | Texte dessus |
|---|---|---|
| Aides & budget | brun/700 | crème |
| Accompagnement | bleu/100 | brun/700 |
| Vie quotidienne | brun/100 | brun/700 |

L’en-tête d’une page rubrique est un bloc arrondi en aplat de cette couleur, sans photo.

## Typographie

- **Anton** : titres, en capitales (Display 64/76, H1 56/64, H2 32/40, H3 24/32).
- **Montserrat** : tout le reste (carte 18/24 SemiBold, intro 16/24, corps 14/24, légende 12/16, libellés et boutons 12 en capitales espacées).
- **Lora** : uniquement le logo « solomam ».
- **Sacramento** : accent manuscrit sur deux ou trois mots (ex. « sans compte »), petit, incliné, sous un titre. Jamais une phrase entière.

## Formes

- Arrondi par défaut : cartes, photos, blocs, en-tête de navigation (28 px).
- Pilule : barre de recherche, boutons, étiquettes, suggestions, sélecteur de territoire.
- Seule exception presque carrée : le bouton Rubrique (2 px).

## Photos

Moments de détente nets et lumineux (terrasse, piscine, palmiers, copines au soleil). Pas de filtre rétro, pas de portrait posé, pas d’enfant au centre. Les photos vont sur l’accueil et sur les cartes ; les en-têtes de rubrique n’en ont pas. Crédits regroupés dans une seule section.

## Cartes

- Carte aide : étiquette, titre, une phrase. Fond uni de la rubrique.
- Carte service : photo en haut, type (étiquette bleu clair), favori, nom, courte description.
- Toute la carte est cliquable, pas de bouton.

## Ton

Tutoiement, direct, sans jugement, entre adultes. Pas de slogan, pas de répétition, pas de long tiret, pas de flèche dans les boutons. Pas d’accent mis sur les enfants.
