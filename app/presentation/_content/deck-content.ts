/**
 * Textes de la présentation de Kreskala (D61). Les espaces insécables du français y sont écrits tels
 * quels (U+00A0 avant « ? ! : ; », U+202F entre les milliers). Aucun chiffre sans source : la vision
 * s'appuie sur les décisions du produit (DECISIONS.md), le marché sur des sources citées.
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
}

export type ProductStatus = "available" | "next" | "later"

export type ProductName = "Stock" | "Facture" | "RH & Paie" | "Compta" | "Pay" | "Capital"

export type FamilyProduct = { name: ProductName; text: string; status: ProductStatus }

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

/** L'état d'un produit de la famille, pour le dessiner partout de la même façon. */
export function productStatus(name: ProductName): ProductStatus {
  const product = FAMILY.products.find((candidate) => candidate.name === name)
  if (!product) throw new Error(`Produit inconnu : ${name}`)
  return product.status
}

/** La vision en une phrase, et les trois convictions qui la portent (D2, D21, D6). */
export const VISION = {
  statement:
    "Donner à chaque PME d’Afrique francophone les outils de gestion d’une grande entreprise, pensés pour son comptoir, son téléphone et son réseau.",
  beliefs: [
    {
      title: "Le logiciel s’adapte au terrain",
      text: "Hors ligne, en FCFA, en français et en anglais, payé en mobile money, partagé sur WhatsApp.",
    },
    {
      title: "Une donnée juste avant tout",
      text: "Chaque mouvement est signé, daté et ne s’efface jamais : c’est la base de tout le reste.",
    },
    {
      title: "La gestion ouvre le financement",
      text: "Une entreprise qui tient ses comptes peut prouver ce qu’elle vaut, et emprunter pour grandir.",
    },
  ],
}

/** Pourquoi le stock est la porte d'entrée de la famille (D1). */
export const WHY_STOCK = {
  title: "Pourquoi commencer par le stock ?",
  lead: "Pour un commerce, le stock est à la fois l’argent immobilisé et le premier geste de la journée.",
  reasons: [
    {
      title: "L’argent du commerce",
      text: "La marchandise immobilise la trésorerie : un carton perdu de vue, c’est de l’argent perdu.",
    },
    {
      title: "Un usage de chaque jour",
      text: "Chaque livraison et chaque sortie passent par l’application : l’habitude de toute l’équipe, pas seulement du gérant.",
    },
    {
      title: "Rien à remplacer",
      text: "La facturation déjà en place reste là (constaté sur le terrain) : Kreskala s’ajoute sans changer la caisse.",
    },
    {
      title: "La donnée de départ",
      text: "Achats, sorties, pertes, valeur du stock : ce dont la facturation, la comptabilité et le financement auront besoin.",
    },
  ],
}

/** Les étapes de la vie d'une PME, chacune couverte par un logiciel de la famille, dans l'ordre. */
export const BUSINESS_CYCLE = {
  title: "Une donnée saisie une fois, utilisée partout.",
  lead: "Chaque logiciel couvre une étape de la vie de la PME et passe le relais au suivant, sans ressaisie.",
  steps: [
    { verb: "Acheter", product: "Stock", text: "Commande au fournisseur, réception au carton près." },
    { verb: "Stocker", product: "Stock", text: "Dépôts, inventaires, alertes, valeur du stock." },
    { verb: "Vendre", product: "Facture", text: "La facture crée la sortie de stock." },
    { verb: "Encaisser", product: "Pay", text: "Le paiement mobile money se rapproche de sa facture." },
    { verb: "Comptabiliser", product: "Compta", text: "Écritures tirées des ventes, achats et stocks, au plan SYSCOHADA." },
    { verb: "Financer", product: "Capital", text: "L’historique fiable ouvre le crédit fournisseur." },
  ] satisfies { verb: string; product: ProductName; text: string }[],
  alongside: {
    verb: "Payer l’équipe",
    product: "RH & Paie",
    text: "Contrats, présences, bulletins : chaque paie devient une écriture comptable.",
  } satisfies { verb: string; product: ProductName; text: string },
}

/** Ce que la plateforme apporte à chaque produit de la famille (D3, D5, D6, D7, D39). */
export const PLATFORM = {
  title: "Ce que chaque nouveau logiciel hérite.",
  lead: "La plateforme est construite une fois. Chaque produit de la famille part de cette base au lieu de la refaire.",
  capabilities: [
    { key: "account", title: "Un seul compte", text: "Une connexion pour tous les logiciels de la famille." },
    {
      key: "verified",
      title: "Une entreprise vérifiée une fois",
      text: "Vérification progressive et non bloquante : une entreprise informelle commence tout de suite.",
    },
    {
      key: "country",
      title: "Un référentiel pays",
      text: "Langue, monnaie, identifiants et taxes sont des réglages : un nouveau pays, pas de réécriture.",
    },
    { key: "offline", title: "Hors ligne d’abord", text: "Le travail continue sans réseau et se synchronise sans doublon." },
    { key: "ai", title: "L’IA qui prépare", text: "La voix et la photo préparent la saisie ; l’humain valide toujours." },
    { key: "billing", title: "Un abonnement par produit", text: "Payé en mobile money, une seule facture pour toute la famille." },
  ],
} as const

export type PlatformCapability = (typeof PLATFORM.capabilities)[number]["key"]

/** Le cercle vertueux de la gestion au financement, dans l'ordre où il tourne (D6). */
export const FLYWHEEL = {
  title: "Un cercle vertueux : la gestion ouvre le financement.",
  steps: [
    { title: "Le commerçant gère", text: "Son stock, puis ses ventes et sa comptabilité, au quotidien." },
    { title: "Ses données deviennent fiables", text: "Mouvements signés, valeur du stock, historique complet." },
    { title: "Son entreprise est vérifiée", text: "RCCM et NIU validés, à son rythme." },
    { title: "Il accède au crédit", text: "Crédit fournisseur et financement du stock, avec des partenaires." },
  ],
  informal: {
    value: "85,4 %",
    text: "des entreprises camerounaises sont informelles. Kreskala les accepte dès le premier jour et les accompagne vers la vérification : c’est là que le financement devient possible.",
    source: {
      label: "INS, 3e recensement général des entreprises (RGE-3, 2023), cité par EcoMatin",
      href: "https://ecomatin.net/cameroun-les-cinq-lecons-du-recensement-general-des-entreprises",
    } satisfies Source,
  },
}

/** L'extension pays par pays, du Cameroun à l'Afrique francophone (D2, D3). */
export const AMBITION = {
  title: "L’ambition : le logiciel de gestion des PME d’Afrique francophone.",
  lead: "Le même produit s’étend pays par pays, parce que ce qui compte pour une PME y est partout le même.",
  steps: [
    {
      zone: "Cameroun",
      detail: "Le point de départ : Douala et Yaoundé, les commerces de matériaux, puis tout commerce qui tient un stock.",
      countries: [],
    },
    {
      zone: "CEMAC",
      detail: "Même franc CFA, mêmes usages : le référentiel pays suffit.",
      countries: ["Gabon", "Congo", "Tchad", "Centrafrique", "Guinée équatoriale"],
    },
    {
      zone: "UEMOA",
      detail: "Franc CFA de l’Ouest, autres identifiants fiscaux : un réglage, pas une réécriture.",
      countries: ["Côte d’Ivoire", "Sénégal", "et toute l’Afrique de l’Ouest francophone"],
    },
  ] satisfies { zone: string; detail: string; countries: string[] }[],
  common: [
    { title: "Un même droit des affaires", text: "L’OHADA : le RCCM, le plan comptable SYSCOHADA." },
    { title: "Une même façon de payer", text: "Le franc CFA et le mobile money." },
    { title: "Un même terrain", text: "Réseau instable, coupures de courant, WhatsApp partout." },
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

/** Ce qui est fait, daté d'après DECISIONS.md : le projet démarre le 12 octobre 2026. */
export const MILESTONES = {
  title: "En six semaines, du questionnaire terrain à un produit en ligne.",
  steps: [
    {
      when: "12 octobre 2026",
      text: "Cadrage sur le terrain avec le contrôleur de stock d’un commerce de matériaux à Douala. Marché, architecture et marque choisis.",
    },
    {
      when: "14 et 15 octobre",
      text: "Le cœur du stock : réceptions, sorties, transferts, casse, inventaires, lots et nuances, codes-barres, hors ligne.",
    },
    { when: "21 octobre", text: "En ligne sur un environnement de recette, mis à jour automatiquement à chaque version." },
    { when: "30 octobre au 3 novembre", text: "Audit de bout en bout sur ordinateur et téléphone, défauts corrigés." },
    { when: "23 et 24 novembre", text: "Valeur du stock, achats, suggestions de réapprovisionnement, finition de l’interface." },
  ],
}

export const FOUNDER = { name: "Jean Ronald Mboumgni", role: "Fondateur" }

export const ASK = {
  title: "Ce que nous recherchons : des partenaires pour passer de la recette au marché.",
  uses: [
    { title: "Produit", text: "IA, paiement mobile money, Kreskala Facture." },
    { title: "Commercial terrain", text: "Une équipe de démonstration à Douala et Yaoundé." },
    { title: "Exploitation", text: "Hébergement, support client, sécurité des données." },
  ],
}

export const CLOSING = {
  signature: "Votre stock, au carton près.",
  contact: {
    email: "jeroboumg@gmail.com",
    phone: { label: "+237 6 57 61 32 11", href: "tel:+237657613211" },
  },
}
