import Image from "next/image"

import { KreskalaLogo } from "@/components/brand/kreskala-logo"
import { cn } from "@/lib/utils"

import { FeatureVideo } from "../_components/feature-video"
import { SLIDE_FIGURE, SlideLead, SlideTitle } from "../_components/slide"
import { CURRENT_TOOLS, DECK_MEDIA_ROOT, PILLARS, PROBLEM } from "../_content/deck-content"

export function CoverSlide() {
  return (
    <>
      <KreskalaLogo tone="on-brand" animated className="h-20 self-start" />
      <h1 className="mt-16 max-w-[66rem] text-[76px] leading-[1.04] font-semibold tracking-[-0.035em] text-balance">
        Le logiciel de gestion des PME d’Afrique francophone, en commençant par leur stock.
      </h1>
      <p className="mt-10 text-[24px] text-emerald-100/80">Novembre 2026</p>
      <p className="absolute bottom-0 left-0 text-[16px] text-emerald-100/60 print:hidden">Flèche droite ou barre d’espace pour avancer.</p>
    </>
  )
}

export function ProblemSlide() {
  return (
    <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-16">
      <div>
        <SlideTitle className="text-[64px]/[1.07]">{PROBLEM.question}</SlideTitle>
        <div className="mt-10 flex items-end gap-12">
          <Count value={PROBLEM.ledger.value} label={PROBLEM.ledger.label} />
          <Count value={PROBLEM.shelf.value} label={PROBLEM.shelf.label} tone="danger" />
        </div>
        <SlideLead className="mt-10 text-[21px]/[1.5]">{PROBLEM.story}</SlideLead>
      </div>
      <FeatureVideo slug="accroche" description="Le cahier annonce vingt cartons, le dépôt n’en a que huit." />
    </div>
  )
}

function Count({ value, label, tone }: { value: string; label: string; tone?: "danger" }) {
  return (
    <div>
      <div className={cn(SLIDE_FIGURE, "text-[96px]", tone === "danger" && "text-destructive-muted-foreground")}>{value}</div>
      <div className="mt-3 text-[17px] text-muted-foreground">{label}</div>
    </div>
  )
}

export function PainsSlide() {
  return (
    <>
      <SlideTitle>Une erreur de stock se paie en ventes perdues et en marchandise disparue.</SlideTitle>
      <dl className="mt-16 grid grid-cols-2 gap-x-16 gap-y-12">
        {PROBLEM.pains.map((pain) => (
          <div key={pain.title} className="border-t pt-6">
            <dt className="text-[26px] font-semibold tracking-[-0.015em]">{pain.title}</dt>
            <dd className="mt-2 text-muted-foreground">{pain.text}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-14 text-[16px] text-muted-foreground">{PROBLEM.field}</p>
    </>
  )
}

export function CurrentToolsSlide() {
  return (
    <>
      <SlideTitle>Aujourd’hui, le commerçant choisit entre l’à-peu-près et l’usine à gaz.</SlideTitle>
      <div className="mt-16 grid grid-cols-2 gap-16">
        {CURRENT_TOOLS.map((tool) => (
          <div key={tool.name}>
            <h3 className="text-[28px] font-semibold tracking-[-0.015em]">{tool.name}</h3>
            <p className="mt-1 text-muted-foreground">{tool.verdict}</p>
            <ul className="mt-6 space-y-4">
              {tool.limits.map((limit) => (
                <li key={limit} className="flex gap-4 border-t pt-4">
                  <span className="mt-3 size-2 shrink-0 rounded-full bg-destructive-muted-foreground" aria-hidden />
                  {limit}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </>
  )
}

export function SolutionSlide() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-center gap-16">
      <div>
        <SlideTitle className="text-[48px]/[1.07]">Kreskala Stock&nbsp;: le stock juste, sur le téléphone de chaque magasinier.</SlideTitle>
        <dl className="mt-12 space-y-6">
          {PILLARS.map((pillar) => (
            <div key={pillar.title} className="grid grid-cols-[15rem_minmax(0,1fr)] gap-6">
              <dt className="font-semibold">{pillar.title}</dt>
              <dd className="text-[18px] text-muted-foreground">{pillar.text}</dd>
            </div>
          ))}
        </dl>
      </div>
      <ProductPair />
    </div>
  )
}

/** L'ordinateur du gérant et le téléphone du magasinier : le même stock, deux usages. */
function ProductPair() {
  return (
    <div className="relative pr-20 pb-12">
      <Image
        src={`${DECK_MEDIA_ROOT}/captures/tableau-de-bord.webp`}
        alt="Tableau de bord du gérant de Bâti Plus : valeur du stock, entrées, sorties, casse et écarts."
        width={2880}
        height={1800}
        sizes="60vw"
        loading="eager"
        className="w-full rounded-[14px] border shadow-[0_24px_48px_-24px_rgb(0_0_0/0.3)]"
      />
      <Image
        src={`${DECK_MEDIA_ROOT}/captures/stock-telephone.webp`}
        alt="Écran Stock sur le téléphone d’un magasinier."
        width={780}
        height={1688}
        sizes="20vw"
        loading="eager"
        className="absolute right-0 bottom-0 w-[28%] rounded-[24px] border-[5px] border-foreground/90 shadow-[0_24px_48px_-16px_rgb(0_0_0/0.45)]"
      />
    </div>
  )
}
