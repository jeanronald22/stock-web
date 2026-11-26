import { Check, Minus } from "lucide-react"

import { cn } from "@/lib/utils"

import { SLIDE_FIGURE, SlideLead, SlideSources, SlideTitle } from "../_components/slide"
import { BUSINESS_MODEL, COMPETITION, GO_TO_MARKET, MARKET, type Verdict } from "../_content/deck-content"

export function MarketSlide() {
  return (
    <>
      <SlideTitle>Des centaines de milliers de commerces, presque tous sans outil de stock.</SlideTitle>
      <dl className="mt-20 grid grid-cols-4 gap-x-10">
        {MARKET.figures.map((figure) => (
          <div key={figure.label} className="border-t pt-6">
            <dt className="sr-only">{figure.label}</dt>
            <dd className={cn(SLIDE_FIGURE, "text-[64px]")}>
              {figure.value}
              <sup className="ml-1 align-super text-[16px] font-normal text-muted-foreground">{figure.source + 1}</sup>
            </dd>
            <dd className="mt-4 max-w-[17rem] text-[18px] text-muted-foreground">{figure.label}</dd>
          </div>
        ))}
      </dl>
      <SlideSources sources={MARKET.sources} className="mt-20" />
    </>
  )
}

export function BusinessModelSlide() {
  return (
    <>
      <SlideTitle>Un abonnement par produit, payé en mobile money.</SlideTitle>
      <ol className="mt-14 grid grid-cols-3 gap-12">
        {BUSINESS_MODEL.steps.map((step, index) => (
          <li key={step.title} className="border-t pt-6">
            <span className="num text-[16px] text-muted-foreground">{index + 1}</span>
            <h3 className="mt-2 text-[26px] font-semibold tracking-[-0.015em]">{step.title}</h3>
            <p className="mt-2 text-pretty text-muted-foreground">{step.text}</p>
          </li>
        ))}
      </ol>
      <h3 className="mt-16 text-[17px] font-medium text-muted-foreground">Trois sources de revenus, dans cet ordre</h3>
      <ul className="mt-5 grid grid-cols-3 gap-6">
        {BUSINESS_MODEL.levers.map((lever, index) => (
          <li key={lever.title} className={cn("rounded-[14px] border p-6", index === 0 && "border-primary/40 bg-success-muted")}>
            <span className="font-semibold">{lever.title}</span>
            <p className="mt-1.5 text-[18px] text-pretty text-muted-foreground">{lever.text}</p>
          </li>
        ))}
      </ul>
    </>
  )
}

const KRESKALA_COLUMN = COMPETITION.columns.length - 1

function VerdictMark({ value }: { value: Verdict }) {
  if (value === true) return <Check className="mx-auto size-6 text-primary" aria-label="oui" />
  if (value === false) return <Minus className="mx-auto size-6 text-muted-foreground/70" aria-label="non" />
  return <span className="text-[17px] text-muted-foreground">{value}</span>
}

export function CompetitionSlide() {
  return (
    <>
      <SlideTitle className="text-[48px]/[1.07]">La seule offre pensée pour le comptoir africain, sans renoncer au sérieux d’un vrai logiciel.</SlideTitle>
      <table className="mt-12 w-full border-separate border-spacing-0 text-left">
        <thead>
          <tr>
            <th scope="col" className="w-[40%] border-b pb-4 text-[17px] font-medium text-muted-foreground">
              Ce que demande le commerçant
            </th>
            {COMPETITION.columns.map((column, index) => (
              <th
                key={column}
                scope="col"
                className={cn(
                  "border-b px-6 pb-4 text-center text-[17px] font-medium",
                  index === KRESKALA_COLUMN ? "rounded-t-[14px] bg-success-muted pt-4 text-success-muted-foreground" : "text-muted-foreground"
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
              <th scope="row" className="border-b py-4 pr-6 font-normal">
                {row.need}
              </th>
              {row.values.map((value, index) => (
                <td
                  key={COMPETITION.columns[index]}
                  className={cn(
                    "border-b px-6 py-4 text-center",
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
    </>
  )
}

export function GoToMarketSlide() {
  return (
    <>
      <SlideTitle>Commencer là où une erreur de stock coûte le plus cher.</SlideTitle>
      <SlideLead>{GO_TO_MARKET.target}</SlideLead>
      <dl className="mt-16 grid grid-cols-3 gap-12">
        {GO_TO_MARKET.channels.map((channel) => (
          <div key={channel.title} className="border-t pt-6">
            <dt className="text-[26px] font-semibold tracking-[-0.015em]">{channel.title}</dt>
            <dd className="mt-2 text-pretty text-muted-foreground">{channel.text}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}
