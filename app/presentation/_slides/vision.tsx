import { cn } from "@/lib/utils"

import { FamilyShelf } from "../_components/family-shelf"
import { Slide, SlideLead, SlideTitle } from "../_components/slide"
import { FAMILY, HORIZONS, ROADMAP } from "../_content/deck-content"

export function FamilySlide() {
  return (
    <Slide id="famille" chapter="La vision" label="La famille Kreskala">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <div>
          <SlideTitle className="lg:text-[2.75rem]">Le stock d’abord, puis toute la gestion de la PME.</SlideTitle>
          <SlideLead className="lg:text-lg">
            Chaque logiciel reste simple et se vend seul. Ensemble, ils partagent un compte, une entreprise vérifiée et
            une facture.
          </SlideLead>
          <p className="mt-6 max-w-md text-sm text-pretty text-muted-foreground">
            Noms provisoires. Kreskala Stock reste un outil de stock&nbsp;: la facturation et la paie sont des logiciels à
            part, qui s’y relient.
          </p>
        </div>
        <FamilyShelf products={FAMILY.products} platform={FAMILY.platform} />
      </div>
    </Slide>
  )
}

export function HorizonsSlide() {
  return (
    <Slide id="horizons" chapter="La vision" label="Trois horizons">
      <SlideTitle>Trois horizons, une même base de clients.</SlideTitle>
      <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-8">
        {HORIZONS.map((horizon, index) => (
          <li key={horizon.name} className="relative pt-8">
            <span className="absolute top-0 left-0 h-0.5 w-full bg-border" aria-hidden />
            <span
              className={cn(
                "absolute -top-[5px] left-0 size-3 rounded-full ring-4 ring-background",
                index === 0 ? "bg-primary" : "border-2 border-primary bg-background"
              )}
              aria-hidden
            />
            <span className="text-sm text-muted-foreground">{horizon.name}</span>
            <h3 className="mt-1 text-xl font-semibold tracking-[-0.015em] text-balance">{horizon.title}</h3>
            <p className="mt-2 text-pretty text-muted-foreground">{horizon.text}</p>
          </li>
        ))}
      </ol>
    </Slide>
  )
}

export function RoadmapSlide() {
  return (
    <Slide id="feuille-de-route" chapter="La vision" label="Feuille de route">
      <SlideTitle>Feuille de route</SlideTitle>
      <SlideLead>Proposition de calendrier, à valider avec le plan de financement.</SlideLead>
      <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
        {ROADMAP.map((step, index) => (
          <li key={step.when} className={cn("border-t-2 pt-5", index === 0 ? "border-primary" : "border-border")}>
            <span className="num text-sm font-medium">{step.when}</span>
            <ul className="mt-3 space-y-2">
              {step.items.map((item) => (
                <li key={item} className="text-pretty text-muted-foreground">
                  {item}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </Slide>
  )
}
