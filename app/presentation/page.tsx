import type { Metadata } from "next"

import { Deck } from "./_components/deck"
import { FEATURES } from "./_content/deck-content"
import { AskSlide, ClosingSlide, TractionTeamSlide } from "./_slides/company"
import { BusinessModelSlide, CompetitionSlide, GoToMarketSlide, MarketSlide } from "./_slides/business"
import { CoverSlide, CurrentToolsSlide, PainsSlide, ProblemSlide, SolutionSlide } from "./_slides/opening"
import { FeatureSlide, ProofSlide, PurchasingSlide } from "./_slides/product"
import { FamilySlide, HorizonsSlide, RoadmapSlide } from "./_slides/vision"

/**
 * Présentation aux investisseurs (D61), temporaire : tout tient dans app/presentation et
 * public/presentation, à supprimer d'un bloc avec l'exclusion du service worker (app/serwist).
 * Publique mais hors des moteurs de recherche : on la partage par lien.
 */
export const metadata: Metadata = {
  title: "Présentation aux investisseurs",
  description: "Kreskala, le logiciel de gestion des PME d’Afrique francophone, en commençant par leur stock.",
  robots: { index: false, follow: false },
}

export default function InvestorDeckPage() {
  return (
    <Deck>
      <CoverSlide />
      <ProblemSlide />
      <PainsSlide />
      <CurrentToolsSlide />
      <SolutionSlide />
      {FEATURES.map((feature) => (
        <FeatureSlide key={feature.slug} feature={feature} />
      ))}
      <PurchasingSlide />
      <ProofSlide />
      <MarketSlide />
      <BusinessModelSlide />
      <CompetitionSlide />
      <GoToMarketSlide />
      <FamilySlide />
      <HorizonsSlide />
      <RoadmapSlide />
      <TractionTeamSlide />
      <AskSlide />
      <ClosingSlide />
    </Deck>
  )
}
