import { Check } from "lucide-react"

import { KreskalaLogo } from "@/components/brand/kreskala-logo"

import { Slide, SlideTitle } from "../_components/slide"
import { ToComplete } from "../_components/to-complete"
import { ASK, CLOSING, TEAM, TRACTION } from "../_content/deck-content"

export function TractionTeamSlide() {
  return (
    <Slide id="traction-equipe" chapter="L’entreprise" label="Traction et équipe">
      <SlideTitle>Où nous en sommes</SlideTitle>
      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <section aria-labelledby="traction-titre">
          <h3 id="traction-titre" className="text-lg font-semibold tracking-[-0.01em]">
            Traction
          </h3>
          <ul className="mt-4 space-y-3">
            {TRACTION.facts.map((fact) => (
              <li key={fact} className="flex gap-3">
                <Check className="mt-1 size-4 shrink-0 text-primary" aria-hidden />
                {fact}
              </li>
            ))}
            {TRACTION.todos.map((todo) => (
              <li key={todo}>
                <ToComplete>{todo}</ToComplete>
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="equipe-titre">
          <h3 id="equipe-titre" className="text-lg font-semibold tracking-[-0.01em]">
            Équipe
          </h3>
          <p className="mt-4">
            <span className="font-medium">{TEAM.founder.name}</span>
            <span className="text-muted-foreground">, {TEAM.founder.role.toLowerCase()}</span>
          </p>
          <ul className="mt-3 space-y-3">
            {TEAM.todos.map((todo) => (
              <li key={todo}>
                <ToComplete>{todo}</ToComplete>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Slide>
  )
}

export function AskSlide() {
  return (
    <Slide id="financement" chapter="L’entreprise" label="Le financement recherché">
      <SlideTitle>Ce que nous recherchons</SlideTitle>
      <div className="mt-8">
        <ToComplete className="px-3 py-1.5 text-base">{ASK.todo}</ToComplete>
      </div>
      <dl className="mt-12 grid gap-8 md:grid-cols-3">
        {ASK.uses.map((use) => (
          <div key={use.title} className="border-t pt-5">
            <dt className="text-lg font-semibold tracking-[-0.01em]">{use.title}</dt>
            <dd className="mt-1.5 text-pretty text-muted-foreground">{use.text}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-10">
        <ToComplete>{ASK.usesTodo}</ToComplete>
      </div>
    </Slide>
  )
}

export function ClosingSlide() {
  return (
    <Slide id="merci" chapter="L’entreprise" label="Merci" tone="brand">
      <KreskalaLogo tone="on-brand" className="h-14 sm:h-16" />
      <p className="mt-12 text-5xl font-semibold tracking-[-0.03em] sm:text-6xl">Merci.</p>
      <p className="mt-4 text-xl text-emerald-100/85">{CLOSING.signature}</p>
      <div className="mt-12">
        <ToComplete>{CLOSING.todo}</ToComplete>
      </div>
    </Slide>
  )
}
