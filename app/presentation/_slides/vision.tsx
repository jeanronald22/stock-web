import { BadgeCheck, ChevronRight, Globe, KeyRound, type LucideIcon, Smartphone, Sparkles, WifiOff } from "lucide-react"

import { KreskalaLogo } from "@/components/brand/kreskala-logo"
import { cn } from "@/lib/utils"

import { FamilyShelf } from "../_components/family-shelf"
import { ProductChip } from "../_components/product-mark"
import { SLIDE_FIGURE, SlideLead, SlideSources, SlideTitle } from "../_components/slide"
import {
  AMBITION,
  BUSINESS_CYCLE,
  FAMILY,
  FLYWHEEL,
  HORIZONS,
  PLATFORM,
  type PlatformCapability,
  ROADMAP,
  VISION,
  WHY_STOCK,
} from "../_content/deck-content"

/** La vision en une phrase, sur le vert de la marque, et les convictions qui la portent. */
export function VisionSlide() {
  return (
    <>
      <p className="max-w-[72rem] text-[60px] leading-[1.1] font-semibold tracking-[-0.03em] text-balance">{VISION.statement}</p>
      <ul className="mt-20 grid grid-cols-3 gap-12">
        {VISION.beliefs.map((belief) => (
          <li key={belief.title} className="border-t border-emerald-300/30 pt-6">
            <h3 className="text-[26px] font-semibold tracking-[-0.015em]">{belief.title}</h3>
            <p className="mt-2 text-[19px] text-pretty text-emerald-100/80">{belief.text}</p>
          </li>
        ))}
      </ul>
    </>
  )
}

export function WhyStockSlide() {
  return (
    <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-20">
      <div>
        <SlideTitle className="text-[60px]/[1.07]">{WHY_STOCK.title}</SlideTitle>
        <SlideLead>{WHY_STOCK.lead}</SlideLead>
      </div>
      <dl className="grid grid-cols-2 gap-x-12 gap-y-12">
        {WHY_STOCK.reasons.map((reason) => (
          <div key={reason.title} className="border-t pt-6">
            <dt className="text-[26px] font-semibold tracking-[-0.015em]">{reason.title}</dt>
            <dd className="mt-2 text-[19px] text-pretty text-muted-foreground">{reason.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

export function FamilySlide() {
  return (
    <div className="grid grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-center gap-16">
      <div>
        <SlideTitle className="text-[48px]/[1.07]">Le stock d’abord, puis toute la gestion de la PME.</SlideTitle>
        <SlideLead className="text-[21px]/[1.5]">
          Chaque logiciel reste simple et se vend seul. Ensemble, ils partagent un compte, une entreprise vérifiée et une
          facture.
        </SlideLead>
        <p className="mt-8 max-w-[30rem] text-[17px] text-pretty text-muted-foreground">
          Noms provisoires. Kreskala Stock reste un outil de stock&nbsp;: la facturation et la paie sont des logiciels à
          part, qui s’y relient.
        </p>
      </div>
      <FamilyShelf products={FAMILY.products} platform={FAMILY.platform} />
    </div>
  )
}

/** La vie de la PME, d'acheter à financer : chaque étape a son logiciel, la donnée passe de l'un à l'autre. */
export function CycleSlide() {
  const { alongside } = BUSINESS_CYCLE
  return (
    <>
      <SlideTitle>{BUSINESS_CYCLE.title}</SlideTitle>
      <SlideLead>{BUSINESS_CYCLE.lead}</SlideLead>
      <ol className="mt-14 grid grid-cols-6 gap-5">
        {BUSINESS_CYCLE.steps.map((step, index) => (
          <li key={step.verb} className="relative flex flex-col">
            <span className="num text-[15px] text-muted-foreground">{index + 1}</span>
            <span className="mt-1 text-[26px] font-semibold tracking-[-0.015em]">{step.verb}</span>
            <ProductChip name={step.product} className="mt-4 self-start" />
            <p className="mt-4 text-[17px] leading-snug text-pretty text-muted-foreground">{step.text}</p>
            {index < BUSINESS_CYCLE.steps.length - 1 && (
              <ChevronRight className="absolute top-9 -right-[18px] size-5 text-muted-foreground/60" aria-hidden />
            )}
          </li>
        ))}
      </ol>
      <div className="mt-10 flex items-center gap-6 rounded-[14px] border border-dashed px-6 py-5">
        <ProductChip name={alongside.product} className="shrink-0" />
        <p className="text-[19px]">
          <span className="font-semibold">{alongside.verb}, tout au long.</span>{" "}
          <span className="text-muted-foreground">{alongside.text}</span>
        </p>
      </div>
    </>
  )
}

const CAPABILITY_ICONS: Record<PlatformCapability, LucideIcon> = {
  account: KeyRound,
  verified: BadgeCheck,
  country: Globe,
  offline: WifiOff,
  ai: Sparkles,
  billing: Smartphone,
}

/** Les produits posés sur la plateforme commune : ce qu'elle porte, chacun en profite sans le refaire. */
export function PlatformSlide() {
  return (
    <>
      <SlideTitle>{PLATFORM.title}</SlideTitle>
      <SlideLead>{PLATFORM.lead}</SlideLead>
      <figure className="mt-12" aria-label="Les logiciels de la famille, posés sur la plateforme Kreskala">
        <ul className="grid grid-cols-6 gap-4 px-6">
          {FAMILY.products.map((product) => (
            <li key={product.name}>
              <ProductChip name={product.name} className="w-full rounded-b-none border-b-0" />
            </li>
          ))}
        </ul>
        <figcaption className="rounded-[14px] bg-emerald-950 px-8 py-8 text-white">
          <span className="sr-only">La plateforme Kreskala</span>
          <ul className="grid grid-cols-3 gap-x-10 gap-y-7">
            {PLATFORM.capabilities.map((capability) => {
              const Icon = CAPABILITY_ICONS[capability.key]
              return (
                <li key={capability.key} className="flex gap-4">
                  <Icon className="mt-1 size-6 shrink-0 text-emerald-300" aria-hidden />
                  <div>
                    <span className="text-[20px] font-semibold">{capability.title}</span>
                    <p className="mt-1 text-[16px] leading-snug text-pretty text-emerald-100/80">{capability.text}</p>
                  </div>
                </li>
              )
            })}
          </ul>
        </figcaption>
      </figure>
    </>
  )
}

/** Géométrie du cercle vertueux, en pixels de la diapositive. */
const WHEEL = { width: 700, height: 620, radius: 215 }
/** Les étapes sont posées en haut, à droite, en bas, à gauche : le cercle tourne dans le sens des aiguilles. */
const WHEEL_SLOTS = [
  "left-1/2 top-0 -translate-x-1/2",
  "right-0 top-1/2 -translate-y-1/2",
  "left-1/2 bottom-0 -translate-x-1/2",
  "left-0 top-1/2 -translate-y-1/2",
]
/** Une flèche entre deux étapes, à mi-chemin (en degrés depuis le haut). */
const WHEEL_ARROWS = [45, 135, 225, 315]

export function FlywheelSlide() {
  const cx = WHEEL.width / 2
  const cy = WHEEL.height / 2
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-16">
      <div>
        <SlideTitle className="text-[50px]/[1.07]">{FLYWHEEL.title}</SlideTitle>
        <p className={cn(SLIDE_FIGURE, "mt-14 text-[88px]")}>
          {FLYWHEEL.informal.value}
          <sup className="ml-1 align-super text-[16px] font-normal text-muted-foreground">1</sup>
        </p>
        <p className="mt-4 max-w-[34rem] text-[20px] text-pretty text-muted-foreground">{FLYWHEEL.informal.text}</p>
        <SlideSources sources={[FLYWHEEL.informal.source]} className="mt-10" />
      </div>
      <figure className="relative" style={{ width: WHEEL.width, height: WHEEL.height }} aria-label="Le cercle vertueux de Kreskala">
        <svg className="absolute inset-0 text-primary" viewBox={`0 0 ${WHEEL.width} ${WHEEL.height}`} aria-hidden>
          <circle cx={cx} cy={cy} r={WHEEL.radius} fill="none" stroke="currentColor" strokeOpacity={0.35} strokeWidth={2} />
          {WHEEL_ARROWS.map((angle) => {
            const radians = (angle * Math.PI) / 180
            const x = cx + WHEEL.radius * Math.sin(radians)
            const y = cy - WHEEL.radius * Math.cos(radians)
            return (
              <path
                key={angle}
                d="M -8 -9 L 6 0 L -8 9"
                transform={`translate(${x} ${y}) rotate(${angle})`}
                fill="none"
                stroke="currentColor"
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            )
          })}
        </svg>
        <KreskalaLogo tone="brand" className="absolute top-1/2 left-1/2 h-9 -translate-x-1/2 -translate-y-1/2" />
        <ol>
          {FLYWHEEL.steps.map((step, index) => (
            <li key={step.title} className={cn("absolute w-[250px] rounded-[14px] border bg-background px-5 py-4 shadow-sm", WHEEL_SLOTS[index])}>
              <span className="num text-[14px] text-muted-foreground">{index + 1}</span>
              <h3 className="text-[19px] leading-snug font-semibold">{step.title}</h3>
              <p className="mt-1 text-[15px] leading-snug text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </figure>
    </div>
  )
}

export function HorizonsSlide() {
  return (
    <>
      <SlideTitle>Trois horizons, une même base de clients.</SlideTitle>
      <ol className="mt-20 grid grid-cols-3 gap-12">
        {HORIZONS.map((horizon, index) => (
          <li key={horizon.name} className="relative pt-10">
            <span className="absolute top-0 left-0 h-0.5 w-full bg-border" aria-hidden />
            <span
              className={cn(
                "absolute -top-[7px] left-0 size-4 rounded-full ring-4 ring-background",
                index === 0 ? "bg-primary" : "border-2 border-primary bg-background"
              )}
              aria-hidden
            />
            <span className="text-[16px] text-muted-foreground">{horizon.name}</span>
            <h3 className="mt-1 text-[28px] leading-tight font-semibold tracking-[-0.015em] text-balance">{horizon.title}</h3>
            <p className="mt-3 text-pretty text-muted-foreground">{horizon.text}</p>
          </li>
        ))}
      </ol>
    </>
  )
}

export function AmbitionSlide() {
  return (
    <>
      <SlideTitle className="text-[50px]/[1.07]">{AMBITION.title}</SlideTitle>
      <SlideLead className="text-[21px]/[1.5]">{AMBITION.lead}</SlideLead>
      <ol className="mt-12 grid grid-cols-3 gap-12">
        {AMBITION.steps.map((step, index) => (
          <li key={step.zone} className={cn("border-t-[3px] pt-5", index === 0 ? "border-primary" : "border-border")}>
            <h3 className="text-[32px] font-semibold tracking-[-0.02em]">{step.zone}</h3>
            <p className="mt-2 text-[18px] text-pretty text-muted-foreground">{step.detail}</p>
            {step.countries.length > 0 && <p className="mt-3 text-[17px]">{step.countries.join(", ")}</p>}
          </li>
        ))}
      </ol>
      <section aria-labelledby="ambition-commun" className="mt-12 rounded-[14px] bg-muted px-8 py-6">
        <h3 id="ambition-commun" className="text-[17px] font-medium text-muted-foreground">
          Ce qui ne change pas d’un pays à l’autre
        </h3>
        <ul className="mt-3 grid grid-cols-3 gap-10">
          {AMBITION.common.map((item) => (
            <li key={item.title}>
              <span className="font-semibold">{item.title}</span>
              <p className="text-[17px] text-muted-foreground">{item.text}</p>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export function RoadmapSlide() {
  return (
    <>
      <SlideTitle>Feuille de route</SlideTitle>
      <SlideLead>Proposition de calendrier, à valider avec le plan de financement.</SlideLead>
      <ol className="mt-16 grid grid-cols-4 gap-10">
        {ROADMAP.map((step, index) => (
          <li key={step.when} className={cn("border-t-[3px] pt-6", index === 0 ? "border-primary" : "border-border")}>
            <span className="text-[22px] font-semibold tracking-[-0.01em]">{step.when}</span>
            <ul className="mt-4 space-y-3">
              {step.items.map((item) => (
                <li key={item} className="text-pretty text-muted-foreground">
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </>
  )
}
