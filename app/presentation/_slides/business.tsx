import { Check, Minus } from "lucide-react"

import { cn } from "@/lib/utils"

import { Slide, SlideLead, SlideSources, SlideTitle } from "../_components/slide"
import { ToComplete } from "../_components/to-complete"
import { BUSINESS_MODEL, COMPETITION, GO_TO_MARKET, MARKET, type Verdict } from "../_content/deck-content"

export function MarketSlide() {
  return (
    <Slide id="marche" chapter="Le marché" label="Le marché">
      <SlideTitle>Des centaines de milliers de commerces, presque tous sans outil de stock.</SlideTitle>
      <dl className="mt-12 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
        {MARKET.figures.map((figure) => (
          <div key={figure.label} className="border-t pt-5">
            <dt className="sr-only">{figure.label}</dt>
            <dd className="num text-4xl font-medium tracking-[-0.02em] lg:text-5xl">
              {figure.value}
              <sup className="ml-1 align-super text-xs font-normal text-muted-foreground">{figure.source + 1}</sup>
            </dd>
            <dd className="mt-2 max-w-[15rem] text-sm text-muted-foreground">{figure.label}</dd>
          </div>
        ))}
      </dl>
      <ol className="mt-14 grid gap-6 md:grid-cols-3">
        {MARKET.steps.map((step, index) => (
          <li key={step.zone} className="relative pt-6">
            <span className={cn("absolute top-0 left-0 h-0.5 w-full", index === 0 ? "bg-primary" : "bg-border")} aria-hidden />
            <span className="font-semibold">{step.zone}</span>
            <p className="mt-1 text-sm text-pretty text-muted-foreground">{step.detail}</p>
          </li>
        ))}
      </ol>
      <div className="mt-10">
        <ToComplete>{MARKET.todo}</ToComplete>
      </div>
      <SlideSources sources={MARKET.sources} />
    </Slide>
  )
}

export function BusinessModelSlide() {
  return (
    <Slide id="modele-economique" chapter="Le marché" label="Le modèle économique">
      <SlideTitle>Un abonnement par produit, payé en mobile money.</SlideTitle>
      <ol className="mt-12 grid gap-8 md:grid-cols-3">
        {BUSINESS_MODEL.steps.map((step, index) => (
          <li key={step.title} className="border-t pt-5">
            <span className="num text-sm text-muted-foreground">{index + 1}</span>
            <h3 className="mt-2 text-lg font-semibold tracking-[-0.01em]">{step.title}</h3>
            <p className="mt-1.5 text-pretty text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
      <h3 className="mt-14 text-sm font-medium text-muted-foreground">Trois sources de revenus, dans cet ordre</h3>
      <ul className="mt-4 grid gap-4 md:grid-cols-3">
        {BUSINESS_MODEL.levers.map((lever, index) => (
          <li
            key={lever.title}
            className={cn("rounded-[14px] border p-5", index === 0 && "border-primary/40 bg-success-muted")}
          >
            <span className="font-semibold">{lever.title}</span>
            <p className="mt-1 text-sm text-pretty text-muted-foreground">{lever.text}</p>
          </li>
        ))}
      </ul>
      <div className="mt-10">
        <ToComplete>{BUSINESS_MODEL.todo}</ToComplete>
      </div>
    </Slide>
  )
}

const KRESKALA_COLUMN = COMPETITION.columns.length - 1

function VerdictMark({ value }: { value: Verdict }) {
  if (value === true) return <Check className="mx-auto size-4 text-primary" aria-label="oui" />
  if (value === false) return <Minus className="mx-auto size-4 text-muted-foreground/70" aria-label="non" />
  return <span className="text-xs text-muted-foreground sm:text-sm">{value}</span>
}

export function CompetitionSlide() {
  return (
    <Slide id="concurrence" chapter="Le marché" label="La concurrence">
      <SlideTitle>La seule offre pensée pour le comptoir africain, sans renoncer au sérieux d’un vrai logiciel.</SlideTitle>
      {/* Sur téléphone, les colonnes se resserrent : la colonne Kreskala reste à l'écran. */}
      <div className="mt-10 overflow-x-auto">
        <table className="w-full border-separate border-spacing-0 text-left">
          <thead>
            <tr>
              <th scope="col" className="w-[44%] border-b pb-3 text-xs font-medium text-muted-foreground sm:w-[40%] sm:text-sm">
                Ce que demande le commerçant
              </th>
              {COMPETITION.columns.map((column, index) => (
                <th
                  key={column}
                  scope="col"
                  className={cn(
                    "border-b px-1.5 pb-3 text-center text-xs font-medium sm:px-4 sm:text-sm",
                    index === KRESKALA_COLUMN ? "rounded-t-[14px] bg-success-muted pt-3 text-success-muted-foreground" : "text-muted-foreground"
                  )}
                >
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COMPETITION.rows.map((row, rowIndex) => (
              <tr key={row.need}>
                <th scope="row" className="border-b py-3.5 pr-2 text-sm font-normal sm:pr-4 sm:text-base">
                  {row.need}
                </th>
                {row.values.map((value, index) => (
                  <td
                    key={COMPETITION.columns[index]}
                    className={cn(
                      "border-b px-1.5 py-3.5 text-center sm:px-4",
                      index === KRESKALA_COLUMN && "bg-success-muted",
                      index === KRESKALA_COLUMN && rowIndex === COMPETITION.rows.length - 1 && "rounded-b-[14px] border-b-0"
                    )}
                  >
                    <VerdictMark value={value} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-10">
        <ToComplete>{COMPETITION.todo}</ToComplete>
      </div>
    </Slide>
  )
}

export function GoToMarketSlide() {
  return (
    <Slide id="conquete" chapter="Le marché" label="La conquête des clients">
      <SlideTitle>Commencer là où une erreur de stock coûte le plus cher.</SlideTitle>
      <SlideLead>{GO_TO_MARKET.target}</SlideLead>
      <dl className="mt-12 grid gap-8 md:grid-cols-3">
        {GO_TO_MARKET.channels.map((channel) => (
          <div key={channel.title} className="border-t pt-5">
            <dt className="text-lg font-semibold tracking-[-0.01em]">{channel.title}</dt>
            <dd className="mt-1.5 text-pretty text-muted-foreground">{channel.text}</dd>
          </div>
        ))}
      </dl>
    </Slide>
  )
}
