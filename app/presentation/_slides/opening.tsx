import Image from "next/image"

import { KreskalaLogo } from "@/components/brand/kreskala-logo"

import { FeatureVideo } from "../_components/feature-video"
import { Slide, SlideLead, SlideTitle } from "../_components/slide"
import { CURRENT_TOOLS, DECK_MEDIA_ROOT, PILLARS, PROBLEM } from "../_content/deck-content"

export function CoverSlide() {
  return (
    <Slide id="couverture" chapter="Kreskala" label="Couverture" tone="brand">
      <KreskalaLogo tone="on-brand" animated className="h-14 sm:h-16" />
      <h1 className="mt-12 max-w-4xl text-4xl leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-5xl lg:text-6xl">
        Le logiciel de gestion des PME d’Afrique francophone, en commençant par leur stock.
      </h1>
      <p className="mt-8 max-w-xl text-lg leading-relaxed text-pretty text-emerald-100/80">
        Présentation aux investisseurs, novembre 2026. Document confidentiel.
      </p>
      <p className="mt-16 hidden text-sm text-emerald-100/60 md:block print:hidden">
        Flèches du clavier ou barre d’espace pour avancer.
      </p>
    </Slide>
  )
}

export function ProblemSlide() {
  return (
    <Slide id="probleme" chapter="Le problème" label="Le problème">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-14">
        <div>
          <SlideTitle className="lg:text-6xl">{PROBLEM.question}</SlideTitle>
          <div className="mt-8 flex items-end gap-8">
            <Count value={PROBLEM.ledger.value} label={PROBLEM.ledger.label} />
            <Count value={PROBLEM.shelf.value} label={PROBLEM.shelf.label} tone="danger" />
          </div>
          <SlideLead className="mt-8 lg:text-lg">{PROBLEM.story}</SlideLead>
        </div>
        <FeatureVideo slug="accroche" description="Le cahier annonce vingt cartons, le dépôt n’en a que huit." />
      </div>
    </Slide>
  )
}

function Count({ value, label, tone }: { value: string; label: string; tone?: "danger" }) {
  return (
    <div>
      <div className={tone === "danger" ? "num text-6xl font-medium text-destructive-muted-foreground lg:text-7xl" : "num text-6xl font-medium lg:text-7xl"}>
        {value}
      </div>
      <div className="mt-1 text-sm text-muted-foreground">{label}</div>
    </div>
  )
}

export function PainsSlide() {
  return (
    <Slide id="ce-que-ca-coute" chapter="Le problème" label="Ce que ça coûte">
      <SlideTitle>Une erreur de stock se paie en ventes perdues et en marchandise disparue.</SlideTitle>
      <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2">
        {PROBLEM.pains.map((pain) => (
          <div key={pain.title} className="border-t pt-5">
            <dt className="text-lg font-semibold tracking-[-0.01em]">{pain.title}</dt>
            <dd className="mt-1.5 text-muted-foreground">{pain.text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-12 text-sm text-muted-foreground">{PROBLEM.field}</p>
    </Slide>
  )
}

export function CurrentToolsSlide() {
  return (
    <Slide id="outils-actuels" chapter="Le problème" label="Les outils actuels">
      <SlideTitle>Aujourd’hui, le commerçant choisit entre l’à-peu-près et l’usine à gaz.</SlideTitle>
      <div className="mt-12 grid gap-10 md:grid-cols-2">
        {CURRENT_TOOLS.map((tool) => (
          <div key={tool.name}>
            <h3 className="text-xl font-semibold tracking-[-0.01em]">{tool.name}</h3>
            <p className="mt-1 text-muted-foreground">{tool.verdict}</p>
            <ul className="mt-5 space-y-3">
              {tool.limits.map((limit) => (
                <li key={limit} className="flex gap-3 border-t pt-3">
                  <span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-destructive-muted-foreground" aria-hidden />
                  {limit}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Slide>
  )
}

export function SolutionSlide() {
  return (
    <Slide id="solution" chapter="Le produit" label="La solution">
      <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <SlideTitle>Kreskala Stock&nbsp;: le stock juste, sur le téléphone de chaque magasinier.</SlideTitle>
          <dl className="mt-10 space-y-6">
            {PILLARS.map((pillar) => (
              <div key={pillar.title} className="grid gap-1 sm:grid-cols-[14rem_minmax(0,1fr)] sm:gap-6">
                <dt className="font-semibold">{pillar.title}</dt>
                <dd className="text-muted-foreground">{pillar.text}</dd>
              </div>
            ))}
          </dl>
        </div>
        <ProductPair />
      </div>
    </Slide>
  )
}

/** L'ordinateur du gérant et le téléphone du magasinier : le même stock, deux usages. */
function ProductPair() {
  return (
    <div className="relative pb-10 sm:pr-16">
      <Image
        src={`${DECK_MEDIA_ROOT}/captures/tableau-de-bord.webp`}
        alt="Tableau de bord du gérant de Bâti Plus : valeur du stock, entrées, sorties, casse et écarts."
        width={1440}
        height={900}
        sizes="(min-width: 1024px) 560px, 100vw"
        className="w-full rounded-[14px] border shadow-[0_24px_48px_-24px_rgb(0_0_0/0.3)]"
      />
      <Image
        src={`${DECK_MEDIA_ROOT}/captures/stock-telephone.webp`}
        alt="Écran Stock sur le téléphone d’un magasinier."
        width={390}
        height={844}
        sizes="(min-width: 1024px) 160px, 28vw"
        className="absolute right-0 bottom-0 w-[28%] rounded-[22px] border-4 border-foreground/90 shadow-[0_24px_48px_-16px_rgb(0_0_0/0.45)]"
      />
    </div>
  )
}
