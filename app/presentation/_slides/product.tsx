import Image from "next/image"
import { Check } from "lucide-react"

import { FeatureVideo } from "../_components/feature-video"
import { Slide, SlideLead, SlideTitle } from "../_components/slide"
import { DECK_MEDIA_ROOT, type FeatureVideo as Feature, PROOF, PURCHASING } from "../_content/deck-content"

/** Le texte à gauche, la démonstration à droite sur deux tiers de la largeur, lisible à l'écran. */
const DEMO_GRID = "grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12"

function FeatureText({ title, promise, points }: Pick<Feature, "title" | "promise" | "points">) {
  return (
    <div>
      <SlideTitle className="lg:text-[2.75rem]">{title}</SlideTitle>
      <SlideLead className="lg:text-lg">{promise}</SlideLead>
      <ul className="mt-8 space-y-3">
        {points.map((point) => (
          <li key={point} className="flex gap-3">
            <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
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
    <Slide id={feature.slug} chapter="Le produit" label={feature.title} width="wide">
      <div className={DEMO_GRID}>
        <FeatureText title={feature.title} promise={feature.promise} points={feature.points} />
        <FeatureVideo slug={feature.slug} description={`Démonstration : ${feature.title}`} />
      </div>
    </Slide>
  )
}

export function PurchasingSlide() {
  return (
    <Slide id="achats" chapter="Le produit" label={PURCHASING.title} width="wide">
      <div className={DEMO_GRID}>
        <FeatureText title={PURCHASING.title} promise={PURCHASING.promise} points={PURCHASING.points} />
        <Image
          src={`${DECK_MEDIA_ROOT}/captures/commandes.webp`}
          alt="Nouvelle commande fournisseur avec les suggestions de réapprovisionnement."
          width={1440}
          height={900}
          sizes="(min-width: 1024px) 66vw, 100vw"
          className="w-full rounded-[14px] border shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-24px_rgb(0_0_0/0.25)]"
        />
      </div>
    </Slide>
  )
}

export function ProofSlide() {
  return (
    <Slide id="deja-construit" chapter="Le produit" label="Ce qui est déjà construit">
      <SlideTitle>Pas une maquette&nbsp;: un logiciel qui tourne, testé à chaque version.</SlideTitle>
      <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
        {PROOF.stats.map((stat) => (
          <div key={stat.label} className="border-t pt-5">
            <dt className="sr-only">{stat.label}</dt>
            <dd className="num text-5xl font-medium tracking-[-0.02em] lg:text-6xl">{stat.value}</dd>
            <dd className="mt-2 max-w-[16rem] text-sm text-muted-foreground">{stat.label}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-12 grid gap-x-10 gap-y-3 md:grid-cols-2">
        {PROOF.stack.map((item) => (
          <li key={item} className="flex gap-3 text-muted-foreground">
            <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
            {item}
          </li>
        ))}
      </ul>
    </Slide>
  )
}
