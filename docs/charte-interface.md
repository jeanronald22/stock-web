# Charte d'interface Kreskala

Comment on dessine un écran Kreskala. Référence validée le 2026-11-23 sur l'écran de connexion
(thème Keycloak, `stock-api/keycloak-extension`), à appliquer à toute l'application (D51).
Elle précise la charte de marque (D12) ; en cas d'écart, celle-ci l'emporte.

L'exigence : la finition d'un outil comme claude.ai. Calme, précis au pixel, rien qui ne serve
pas la tâche. L'identité reste celle de Kreskala : vert #007A55, neutres purs, Inter, symbole K.

## 1. Principes

- **Le contenu d'abord.** Pas de décor : ni dégradé, ni quadrillage, ni illustration qui
  occupe la place d'une information. Le vert sert à agir, pas à décorer.
- **Une action principale par écran**, en bouton plein. Le reste en contour, en lien ou dans « … ».
- **Ordre des actions d'un en-tête** : l'action principale d'abord, puis les boutons secondaires, puis le menu « ⋮ », **toujours en dernier**. Jamais de menu entre deux boutons. Une action rare ou sans retour (annuler, solder, archiver) va dans « ⋮ », confirmée.
- **Une colonne de lecture.** Les écrans d'entrée (connexion, création, invitation, messages
  pleine page) tiennent dans une colonne centrée de 360 px. Les formulaires de l'application
  ne dépassent pas 640 px de large.
- **Peu de niveaux.** Une hiérarchie se lit par la taille, la graisse et la couleur du texte,
  rarement par des cadres. Pas de carte dans une carte.
- **Pareil partout.** Même hauteur de contrôle, même rayon, mêmes espacements sur tous les
  écrans : c'est la régularité qui donne l'impression de soin.

## 2. Typographie

Inter, avec les variantes `cv11` (a simple) et `ss01` (chiffres ouverts). Geist Mono pour les
chiffres, quantités, références et numéros (classe `num`, D40). Chiffres tabulaires partout où
ils s'alignent ou changent (tableaux, compteurs, codes).

| Rôle | Taille | Graisse | Approche | Interligne |
| --- | --- | --- | --- | --- |
| Titre d'écran d'entrée | 26 px (28 px dès 640 px) | 600 | −0,022 em | 1,2 |
| Titre de page de l'application | 22 px (24 px dès 640 px) | 600 | −0,02 em | 1,25 |
| Titre de section, de panneau | 16 à 18 px | 600 | −0,01 em | 1,35 |
| Texte courant | 14 px (15 px sur les écrans d'entrée) | 400 | 0 | 1,5 |
| Libellé de champ, bouton, lien, onglet | 14 px | 500 | 0 | 1,4 |
| Aide, méta, texte secondaire | 13 px | 400 | 0 | 1,45 |
| Légende, mention légale, étiquette mono capitales | 12 px | 400 à 500 | 0 (capitales : +0,04 em) | 1,4 |
| Texte saisi dans un champ, sur téléphone | 16 px | 400 | 0 | — |

- **Graisses : 400, 500, 600.** Jamais 700 ni plus : le gras fait lourd à ces tailles.
- **Titres** : `text-wrap: balance` ; paragraphes : `text-wrap: pretty`.
- **16 px minimum dans un champ sur téléphone**, sinon iOS zoome à la saisie.
- Couleurs du texte : principal (`foreground`), secondaire (`muted-foreground`, environ #737373),
  discret (environ #A3A3A3) pour les mentions et les espaces réservés. Pas d'autre gris.

## 3. Espacement

Grille de 4 px. Valeurs permises : **4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64**.

- Libellé → champ : 6 px. Champ → champ : 16 px. Dernier champ → bouton : 24 px.
- Titre → sous-titre : 8 px. Bloc d'en-tête → contenu : 28 à 32 px.
- Marges latérales : 16 à 20 px sur téléphone, 24 à 32 px au-delà.

## 4. Contrôles

| | Ordinateur (application) | Téléphone, écrans d'entrée |
| --- | --- | --- |
| Hauteur des champs et boutons | 36 px | 44 px |
| Rayon des champs et boutons | 10 px | 10 px |
| Rayon des cartes, panneaux, dialogues | 14 px | 14 px |

- Un bouton et le champ à côté ont **toujours la même hauteur**.
- Bordure fine (`border`, environ #D4D4D4 sur un champ, #E5E5E5 sur une carte), ombre à peine
  visible (`0 1px 2px rgb(0 0 0 / 0.04)`) sur fond clair, aucune en sombre.
- **Focus** : bordure verte et anneau de 3 px à 18 % d'opacité. Jamais de contour bleu du navigateur.
- **Erreur** : bordure et texte rouges sous le champ, en 13 px graisse 500 ; le message dit quoi faire.
- Icônes Lucide de 16 px dans l'application (18 px dans les champs des écrans d'entrée), couleur
  discrète au repos, plus soutenue au focus.

## 5. Couleurs

- **Fond de page** neutre très clair (#FAFAFA) ; **surfaces** (cartes, champs, panneaux) blanches.
  En sombre : fond #0A0A0A, surfaces #171717, bordures #262626 à #404040.
- **Vert Kreskala #007A55** : bouton principal, liens, focus, états positifs. Survol #006045,
  appui #004F3B. En sombre, les liens passent en #34D399 pour rester lisibles ; le bouton garde
  #007A55 (texte blanc, contraste suffisant).
- **États** (stock bas, rupture, écart) : fond pâle, bordure légère et texte foncé de la même
  teinte, jamais un aplat saturé.
- **Mode sombre systématique** : tout écran se vérifie dans les deux modes.

## 6. Mouvement

- Survol et focus : 120 ms. Ouverture d'un panneau ou d'un menu : 200 ms. Apparition d'un écran :
  une seule, en fondu avec 4 px de montée, 240 à 320 ms.
- Courbe standard `cubic-bezier(.2, .8, .2, 1)`.
- **Pas de cascade ni de rebond** sur les écrans de travail. Le rebond « carton » reste réservé
  aux moments de marque (symbole, écran de bienvenue).
- `prefers-reduced-motion` respecté partout.

## 7. Textes

- Phrases courtes, à la deuxième personne du pluriel, qui parlent du travail et de l'équipe
  (« Connectez-vous pour reprendre là où votre équipe s’est arrêtée. »), pas de l'outil.
- Un titre dit où l'on est ou ce qu'on fait ; le sous-titre, ce qui se passe ensuite. Pas de
  phrase qui ne sert qu'à remplir.
- Apostrophe typographique (’), espace avant « ? », « ! », « : » en français.
- Toujours les deux langues (D2) : la phrase anglaise est écrite, pas traduite mot à mot.

## 8. Avant de livrer un écran

1. Capture à 1280 px et à 390 px de large, en clair et en sombre.
2. Vérifier : alignements sur la grille, hauteurs de contrôle identiques sur une même ligne,
   un seul bouton plein, aucun texte coupé en une ligne orpheline dans un titre.
3. Navigation au clavier : focus visible partout, ordre logique.
