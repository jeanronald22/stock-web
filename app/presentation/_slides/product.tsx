import Image from "next/image"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

import { FeatureVideo } from "../_components/feature-video"
import { SLIDE_FIGURE, SlideLead, SlideTitle } from "../_components/slide"
import { DECK_MEDIA_ROOT, type FeatureVideo as Feature, PROOF, PURCHASING } from "../_content/deck-content"

/** Le texte à gauche, la démonstration à droite sur l'essentiel de la largeur, lisible à l'écran. */
const DEMO_GRID = "grid grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)] items-center gap-12"

function FeatureText({ title, promise, points }: Pick<Feature, "title" | "promise" | "points">) {
  return (
    <div>
      <SlideTitle className="text-[44px]/[1.07]">{title}</SlideTitle>
      <SlideLead className="text-[20px]/[1.5]">{promise}</SlideLead>
      <ul className="mt-8 space-y-4 text-[18px]">
        {points.map((point) => (
          <li key={point} className="flex gap-3">
            <Check className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
            <span className="text-pretty">{point}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Une fonctionnalité : ce qu'elle promet, à gauche, et sa démonstration, à droite. */
export function FeatureSlide({ feature }: { feature: Feature }) {
  return (
    <div className={DEMO_GRID}>
      <FeatureText title={feature.title} promise={feature.promise} points={feature.points} />
      <FeatureVideo slug={feature.slug} description={`Démonstration : ${feature.title}`} />
    </div>
  )
}

export function PurchasingSlide() {
  return (
    <div className={DEMO_GRID}>
      <FeatureText title={PURCHASING.title} promise={PURCHASING.promise} points={PURCHASING.points} />
      <Image
        src={`${DECK_MEDIA_ROOT}/captures/commandes.webp`}
        alt="Nouvelle commande fournisseur avec les suggestions de réapprovisionnement."
        width={2880}
        height={1800}
        sizes="66vw"
        loading="eager"
        className="w-full rounded-[14px] border shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-24px_rgb(0_0_0/0.25)]"
      />
    </div>
  )
}

export function ProofSlide() {
  return (
    <>
      <SlideTitle>Pas une maquette&nbsp;: un logiciel qui tourne, testé à chaque version.</SlideTitle>
      <dl className="mt-16 grid grid-cols-4 gap-x-10">
        {PROOF.stats.map((stat) => (
          <div key={stat.label} className="border-t pt-6">
            <dt className="sr-only">{stat.label}</dt>
            <dd className={cn(SLIDE_FIGURE, "text-[80px]")}>{stat.value}</dd>
            <dd className="mt-4 max-w-[18rem] text-[17px] text-muted-foreground">{stat.label}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-16 grid grid-cols-2 gap-x-12 gap-y-4 text-[18px]">
        {PROOF.stack.map((item) => (
          <li key={item} className="flex gap-3 text-muted-foreground">
            <Check className="mt-1 size-5 shrink-0 text-primary" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </>
  )
}
