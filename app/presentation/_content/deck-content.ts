/**
 * Textes de la présentation aux investisseurs (D61). Les espaces insécables du français sont écrits
 * en échappement :   avant « ? ! : ; » et   entre les milliers.
 *
 * Ce qui reste à fournir par l'équipe est écrit en `todo` : la page l'affiche comme un repère
 * visible, à remplacer avant d'envoyer la présentation.
 */

export const DECK_MEDIA_ROOT = "/presentation"

export type Chapter = "Kreskala" | "Le problème" | "Le produit" | "Le marché" | "La vision" | "L’entreprise"

export type FeatureVideo = {
  /** Fichier de public/presentation/videos, sans extension (.mp4 et son affiche .jpg). */
  slug: string
  title: string
  promise: string
  points: string[]
}

/** Une scène du film Kreskala par fonctionnalité, rendue par video/ (Remotion). */
export const FEATURES: FeatureVideo[] = [
  {
    slug: "demarrer",
    title: "Prêt en une matinée",
    promise: "Le commerçant crée son entreprise, ses dépôts et son catalogue sans aide.",
    points: [
      "Dépôts, boutiques et chantiers, chacun avec son propre stock",
      "Catalogue importé depuis le fichier Excel qu’il tient déjà",
      "Étiquettes à code-barres pour les articles qui n’en ont pas",
    ],
  },
  {
    slug: "equipe",
    title: "Chacun son rôle, chacun ses dépôts",
    promise: "Le gérant invite son équipe par un lien : e-mail ou WhatsApp.",
    points: [
      "Gérant, contrôleur, magasinier : des droits différents",
      "Le magasinier ne voit que son magasin, le gérant voit tout",
      "Chaque bon porte le nom et la signature de son auteur",
    ],
  },
  {
    slug: "reception",
    title: "Recevoir au carton près",
    promise: "Une livraison se saisit en cartons, Kreskala tient le stock en m².",
    points: [
      "Lot, nuance et calibre notés à la réception",
      "Écart avec le bon de livraison enregistré, prêt pour le recours",
      "Bon numéroté, imprimé au nom de l’entreprise",
    ],
  },
  {
    slug: "sortie",
    title: "Des sorties sans mauvaise surprise",
    promise: "Le magasinier prépare la sortie au téléphone, le gérant la valide.",
    points: [
      "Alerte si deux nuances partent sur le même chantier",
      "Validation du gérant en un geste, avant que le stock bouge",
      "Impossible de sortir ce qui n’existe pas",
    ],
  },
  {
    slug: "hors-ligne",
    title: "Le réseau coupe, le travail continue",
    promise: "Coupures de courant et réseau instable sont la norme : l’application est faite pour.",
    points: [
      "Les bons restent sur le téléphone sans connexion",
      "Ils partent seuls au retour du réseau",
      "Aucun doublon, même après plusieurs tentatives",
    ],
  },
  {
    slug: "operations",
    title: "Chaque mouvement laisse une trace",
    promise: "Rien ne s’efface : toute correction passe par un nouveau bon.",
    points: [
      "Transferts entre dépôts, suivis jusqu’à leur réception",
      "Casse déclarée avec un motif et une photo",
      "Retours clients et fournisseurs rattachés au bon d’origine",
    ],
  },
  {
    slug: "inventaire",
    title: "Compter sans fermer la boutique",
    promise: "L’inventaire se fait allée par allée, au scan.",
    points: [
      "Feuille de comptage triée par emplacement",
      "Stock théorique caché jusqu’au comptage, pour un chiffre honnête",
      "Écarts ajustés en un seul bon à la clôture",
    ],
  },
  {
    slug: "alertes",
    title: "Prévenu avant la rupture",
    promise: "Kreskala surveille le stock et prévient la bonne personne.",
    points: [
      "Stock bas, rupture prévue, stock qui dort",
      "Casse anormale, fournisseur peu fiable",
      "Dans l’application et par e-mail, réglable par le gérant",
    ],
  },
  {
    slug: "tableau-de-bord",
    title: "L’essentiel, chaque matin",
    promise: "Le gérant sait ce que vaut son stock et ce qui attend sa décision.",
    points: [
      "Valeur du stock au coût moyen d’achat",
      "Ce qui va manquer, ce qui dort, qui fait quoi",
      "Rapports exportables en Excel",
    ],
  },
]

/** Les achats (D54, D55) sont arrivés après le film : la diapositive montre une capture. */
export const PURCHASING = {
  title: "Commander au bon moment",
  promise: "Kreskala propose quoi commander, à qui et combien, d’après les sorties réelles.",
  points: [
    "Articles sous le seuil ajoutés en un geste, arrondis au carton",
    "Bon de commande en PDF au nom de l’entreprise, à envoyer au fournisseur",
    "Réception préremplie, reste à livrer suivi ligne par ligne",
  ],
}

export const PROBLEM = {
  question: "Il en reste combien, vraiment ?",
  ledger: { label: "dans le cahier", value: "20" },
  shelf: { label: "au dépôt", value: "8" },
  story:
    "Un client attend douze cartons de carreaux 60×60. Le cahier en annonce vingt. Au dépôt, il en reste huit. La vente est perdue, et personne ne sait où sont passés les douze autres.",
  pains: [
    { title: "Écarts inexpliqués", text: "Entre le cahier, le tableur et l’étagère, trois chiffres différents." },
    { title: "Casse et vols invisibles", text: "Rien ne dit qui a sorti quoi, ni quand." },
    { title: "Ruptures découvertes trop tard", text: "On commande quand le client est déjà au comptoir." },
    { title: "Un stock qu’on ne sait pas chiffrer", text: "Le gérant ignore ce que vaut sa marchandise." },
  ],
  field:
    "Constaté sur le terrain auprès d’un commerce de matériaux de construction à Douala (questionnaire du contrôleur de stock).",
}

export const CURRENT_TOOLS = [
  {
    name: "Cahier et tableur",
    verdict: "Gratuits, mais faux dès le premier jour",
    limits: ["Rien n’empêche une erreur de saisie", "Aucune trace de qui a fait quoi", "Un seul exemplaire, au bureau"],
  },
  {
    name: "Logiciels de gestion importés",
    verdict: "Complets, mais pensés pour un autre contexte",
    limits: ["Connexion permanente supposée", "Prix et support en euros", "Facturation et comptabilité imposées avec le stock"],
  },
]

export const PILLARS = [
  { title: "Le stock, et seulement le stock", text: "Kreskala s’installe à côté de la facturation existante, sans la remplacer." },
  { title: "Hors ligne d’abord", text: "Installable sur le téléphone, utilisable sans réseau, synchronisé sans doublon." },
  { title: "Fait pour le Cameroun", text: "Français et anglais, FCFA, RCCM et NIU, WhatsApp, paiement mobile money." },
  { title: "L’IA propose, l’humain valide", text: "Saisie à la voix puis photo du bon de livraison : un brouillon, jamais un mouvement direct." },
]

export const PROOF = {
  stats: [
    { value: "64", label: "écrans livrés, sur ordinateur et téléphone" },
    { value: "200+", label: "tests automatisés, dont 32 parcours complets" },
    { value: "60", label: "décisions produit documentées depuis octobre 2026" },
    { value: "2", label: "langues dès le départ, français et anglais" },
  ],
  stack: [
    "Kotlin et Spring Boot pour l’API, PostgreSQL avec isolation stricte entre entreprises",
    "Application web installable (PWA), hors ligne d’abord",
    "Compte unique pour toute la famille de logiciels (OpenID Connect)",
    "En ligne en recette, déployée automatiquement à chaque version",
  ],
}

export type Source = { label: string; href: string }

export const MARKET = {
  figures: [
    { value: "430 011", label: "entreprises recensées au Cameroun en 2023", source: 0 },
    { value: "85,4 %", label: "sont informelles : Kreskala les accepte", source: 0 },
    { value: "140 000+", label: "entreprises à Douala, le tiers du pays", source: 0 },
    { value: "21 000+", label: "PME créées en 2024", source: 1 },
  ],
  sources: [
    { label: "INS, 3e recensement général des entreprises (RGE-3, 2023), cité par EcoMatin", href: "https://ecomatin.net/cameroun-les-cinq-lecons-du-recensement-general-des-entreprises" },
    { label: "Gouvernement du Cameroun, cité par EcoMatin", href: "https://ecomatin.net/cameroun-plus-de-21-000-pme-ont-ete-creees-en-2024-selon-le-gouvernement" },
  ] satisfies Source[],
  steps: [
    { zone: "Cameroun", detail: "Douala et Yaoundé d’abord, commerces de matériaux puis tout commerce qui tient un stock" },
    { zone: "CEMAC", detail: "Même monnaie, mêmes usages : le référentiel pays suffit, sans réécriture" },
    { zone: "UEMOA", detail: "Franc CFA de l’Ouest, autres identifiants d’entreprise, même produit" },
  ],
  todo: "taille du marché en FCFA (nombre de commerces ciblés × prix annuel)",
}

export const BUSINESS_MODEL = {
  steps: [
    { title: "Essai gratuit", text: "Inscription en deux minutes, sans papier : les entreprises informelles sont acceptées." },
    { title: "Abonnement par produit", text: "Payé en mobile money, rattaché à l’entreprise, pas à la personne." },
    { title: "Options", text: "Quotas d’IA selon la formule, dépôts et utilisateurs supplémentaires." },
  ],
  levers: [
    { title: "Abonnements Stock", text: "Le revenu récurrent de départ." },
    { title: "Vente des autres produits", text: "Facturation, RH, comptabilité, vendues à des clients déjà conquis." },
    { title: "Services financiers", text: "Commissions des partenaires sur le crédit aux entreprises vérifiées." },
  ],
  todo: "grille de prix (FCFA par mois et par formule)",
}

/** true : oui ; false : non ; un texte : la nuance. */
export type Verdict = boolean | string

export const COMPETITION = {
  columns: ["Cahier, tableur", "Logiciels importés", "Kreskala"],
  rows: [
    { need: "Fonctionne sans réseau, sur téléphone", values: [true, "rarement", true] },
    { need: "Prix en FCFA, payé en mobile money", values: ["gratuit", "rarement", true] },
    { need: "Pris en main en une journée", values: [true, false, true] },
    { need: "Lots, nuances et calibres", values: [false, "en option", true] },
    { need: "Qui a fait quoi, et quand", values: [false, true, true] },
    { need: "S’ajoute à la facturation existante", values: [true, false, true] },
  ] satisfies { need: string; values: Verdict[] }[],
  todo: "concurrents locaux et leur prix",
}

export type ProductStatus = "available" | "next" | "later"

export type FamilyProduct = { name: string; text: string; status: ProductStatus }

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  available: "Disponible",
  next: "Prochain",
  later: "Plus tard",
}

/** Noms provisoires : la famille partage un compte, l'entreprise vérifiée et la facturation (D7). */
export const FAMILY = {
  products: [
    { name: "Stock", text: "Dépôts, bons, inventaires, alertes, valeur du stock.", status: "available" },
    { name: "Facture", text: "Devis, factures, caisse. Une vente crée la sortie de stock.", status: "next" },
    { name: "RH & Paie", text: "Contrats, présences, congés, bulletins et déclarations sociales.", status: "next" },
    { name: "Compta", text: "Écritures tirées des ventes, achats et stocks, au plan SYSCOHADA.", status: "later" },
    { name: "Pay", text: "Encaissements et paiements mobile money, rapprochés tout seuls.", status: "later" },
    { name: "Capital", text: "Crédit fournisseur et financement du stock, avec des partenaires.", status: "later" },
  ] satisfies FamilyProduct[],
  platform: [
    "Un seul compte pour tous les logiciels",
    "Une entreprise vérifiée une fois, pour toute la famille",
    "Un abonnement par produit, une seule facture",
  ],
}

export const HORIZONS = [
  {
    name: "Horizon 1",
    title: "Le stock des commerces camerounais",
    text: "Kreskala Stock devient l’outil de référence des commerces de matériaux, puis de tout commerce qui tient un stock.",
  },
  {
    name: "Horizon 2",
    title: "La gestion complète de la PME",
    text: "Facture, RH & Paie et Compta s’ajoutent au même compte. Le référentiel pays ouvre la CEMAC puis l’UEMOA sans réécriture.",
  },
  {
    name: "Horizon 3",
    title: "L’accès au financement",
    text: "Un historique de stock fiable et une entreprise vérifiée (KYB) permettent aux partenaires financiers de prêter à des PME qu’ils ne savent pas évaluer aujourd’hui.",
  },
]

export const GO_TO_MARKET = {
  target:
    "Les commerces de matériaux de construction de Douala et Yaoundé : stock lourd, nombreux articles, lots et nuances, plusieurs dépôts. Là où une erreur de stock coûte le plus cher.",
  channels: [
    { title: "Démonstration en boutique", text: "Le catalogue importé et les étiquettes imprimées pendant la visite." },
    { title: "Bouche-à-oreille et WhatsApp", text: "Les invitations d’équipe et les bons partagés font connaître l’outil." },
    { title: "Partenaires", text: "Fournisseurs, associations de commerçants, cabinets comptables." },
  ],
}

export const ROADMAP = [
  { when: "Fin 2026", items: ["Application en recette", "Premiers clients pilotes"] },
  { when: "Début 2027", items: ["Lancement commercial au Cameroun", "Paiement mobile money", "Saisie à la voix (IA)"] },
  { when: "2027", items: ["Photo du bon de livraison (IA)", "Kreskala Facture", "Prévision des ruptures"] },
  { when: "2028", items: ["CEMAC puis UEMOA", "Kreskala RH & Paie", "Premiers partenaires financiers"] },
]

export const TEAM = {
  founder: { name: "Jean Ronald Mboumgni", role: "Fondateur" },
  todos: ["parcours du fondateur", "autres membres de l’équipe et conseillers"],
}

export const TRACTION = {
  facts: ["Application en ligne en recette, déployée à chaque version"],
  todos: ["clients pilotes et lettres d’intention", "retours chiffrés de la recette"],
}

export const ASK = {
  todo: "montant recherché",
  uses: [
    { title: "Produit", text: "IA, paiement mobile money, Kreskala Facture." },
    { title: "Commercial terrain", text: "Une équipe de démonstration à Douala et Yaoundé." },
    { title: "Exploitation", text: "Hébergement, support client, sécurité des données." },
  ],
  usesTodo: "répartition en pourcentage et jalons visés avec ce financement",
}

export const CLOSING = {
  signature: "Votre stock, au carton près.",
  todo: "adresse e-mail et téléphone de contact",
}
