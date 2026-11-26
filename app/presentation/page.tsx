import type { Metadata } from "next"

import { Deck } from "./_components/deck"
import type { DeckSlide } from "./_components/slide"
import { FEATURES, PURCHASING } from "./_content/deck-content"
import { BusinessModelSlide, CompetitionSlide, GoToMarketSlide, MarketSlide } from "./_slides/business"
import { AskSlide, ClosingSlide, MilestonesSlide } from "./_slides/company"
import { CoverSlide, CurrentToolsSlide, PainsSlide, ProblemSlide, SolutionSlide } from "./_slides/opening"
import { FeatureSlide, ProofSlide, PurchasingSlide } from "./_slides/product"
import {
  AmbitionSlide,
  CycleSlide,
  FamilySlide,
  FlywheelSlide,
  HorizonsSlide,
  PlatformSlide,
  RoadmapSlide,
  VisionSlide,
  WhyStockSlide,
} from "./_slides/vision"

/**
 * Présentation de Kreskala (D61), temporaire : tout tient dans app/presentation et
 * public/presentation, à supprimer d'un bloc avec l'exclusion du service worker (app/serwist).
 * Publique mais hors des moteurs de recherche : on la partage par lien.
 */
export const metadata: Metadata = {
  title: "La vision",
  description: "Kreskala, le logiciel de gestion des PME d’Afrique francophone, en commençant par leur stock.",
  robots: { index: false, follow: false },
}

/** Les diapositives, dans l'ordre du récit : problème, produit, marché, vision, entreprise. */
const SLIDES: DeckSlide[] = [
  { id: "couverture", chapter: "Kreskala", label: "Couverture", tone: "brand", bare: true, content: <CoverSlide /> },
  { id: "probleme", chapter: "Le problème", label: "Il en reste combien ?", content: <ProblemSlide /> },
  { id: "ce-que-ca-coute", chapter: "Le problème", label: "Ce que ça coûte", content: <PainsSlide /> },
  { id: "outils-actuels", chapter: "Le problème", label: "Les outils actuels", content: <CurrentToolsSlide /> },
  { id: "solution", chapter: "Le produit", label: "Kreskala Stock", content: <SolutionSlide /> },
  ...FEATURES.map(
    (feature): DeckSlide => ({ id: feature.slug, chapter: "Le produit", label: feature.title, content: <FeatureSlide feature={feature} /> })
  ),
  { id: "achats", chapter: "Le produit", label: PURCHASING.title, content: <PurchasingSlide /> },
  { id: "deja-construit", chapter: "Le produit", label: "Déjà construit", content: <ProofSlide /> },
  { id: "marche", chapter: "Le marché", label: "Le marché", content: <MarketSlide /> },
  { id: "modele-economique", chapter: "Le marché", label: "Le modèle économique", content: <BusinessModelSlide /> },
  { id: "concurrence", chapter: "Le marché", label: "La concurrence", content: <CompetitionSlide /> },
  { id: "conquete", chapter: "Le marché", label: "La conquête des clients", content: <GoToMarketSlide /> },
  { id: "vision", chapter: "La vision", label: "Notre vision", tone: "brand", content: <VisionSlide /> },
  { id: "pourquoi-le-stock", chapter: "La vision", label: "Pourquoi le stock d’abord", content: <WhyStockSlide /> },
  { id: "famille", chapter: "La vision", label: "La famille Kreskala", content: <FamilySlide /> },
  { id: "cycle", chapter: "La vision", label: "Une donnée, saisie une fois", content: <CycleSlide /> },
  { id: "plateforme", chapter: "La vision", label: "La plateforme commune", content: <PlatformSlide /> },
  { id: "cercle-vertueux", chapter: "La vision", label: "De la gestion au financement", content: <FlywheelSlide /> },
  { id: "horizons", chapter: "La vision", label: "Trois horizons", content: <HorizonsSlide /> },
  { id: "ambition", chapter: "La vision", label: "L’ambition", content: <AmbitionSlide /> },
  { id: "feuille-de-route", chapter: "La vision", label: "Feuille de route", content: <RoadmapSlide /> },
  { id: "avancement", chapter: "L’entreprise", label: "Où nous en sommes", content: <MilestonesSlide /> },
  { id: "financement", chapter: "L’entreprise", label: "Ce que nous recherchons", content: <AskSlide /> },
  { id: "merci", chapter: "L’entreprise", label: "Merci", tone: "brand", bare: true, content: <ClosingSlide /> },
]

export default function PresentationPage() {
  return <Deck slides={SLIDES} />
}
