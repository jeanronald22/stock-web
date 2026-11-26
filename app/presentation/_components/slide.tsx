import { cn } from "@/lib/utils"

import type { Chapter, Source } from "../_content/deck-content"

/**
 * Format d'une diapositive, en pixels CSS avant mise à l'échelle : un 16:9 dessiné une fois, que le
 * Deck agrandit ou réduit à la taille de l'écran, comme une diapositive PowerPoint. Les tailles de
 * texte des diapositives sont donc en pixels, à l'échelle de ce format.
 */
export const SLIDE_SIZE = { width: 1600, height: 900 } as const

/** brand : vert profond de la charte, réservé aux moments de marque (couverture, vision, fin). */
export type SlideTone = "paper" | "brand"

/** Une diapositive du Deck : son contenu, et ce que la barre et le sommaire en disent. */
export type DeckSlide = {
  /** Ancre de l'adresse (#id) : un lien envoyé ouvre la présentation sur cette diapositive. */
  id: string
  chapter: Chapter
  /** Titre court, lu par les lecteurs d'écran et listé dans le sommaire. */
  label: string
  tone?: SlideTone
  /** Sans le bandeau commun (logo, chapitre, numéro) : la couverture et la fin portent le logo en grand. */
  bare?: boolean
  content: React.ReactNode
}

/**
 * Grand chiffre d'une diapositive. En sans-serif à chiffres de chasse fixe plutôt qu'en mono : la mono
 * donne à la virgule et à l'espace la largeur d'un chiffre, et « 85,4 % » ou « 430 011 » se disloquent.
 */
export const SLIDE_FIGURE = "leading-none font-semibold tracking-[-0.035em] tabular-nums"

export function SlideTitle({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <h2 className={cn("max-w-[68rem] text-[54px] leading-[1.07] font-semibold tracking-[-0.03em] text-balance", className)}>
      {children}
    </h2>
  )
}

export function SlideLead({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={cn("mt-5 max-w-[50rem] text-[24px] leading-[1.5] text-pretty text-muted-foreground", className)}>{children}</p>
}

/** Sources d'une diapositive, en pied : un chiffre cité se vérifie. */
export function SlideSources({ sources, className }: { sources: Source[]; className?: string }) {
  return (
    <ol className={cn("space-y-1 text-[15px] text-muted-foreground", className)}>
      {sources.map((source, index) => (
        <li key={source.href}>
          <span className="num">{index + 1}.</span>{" "}
          <a href={source.href} target="_blank" rel="noreferrer" className="underline-offset-4 hover:text-foreground hover:underline">
            {source.label}
          </a>
        </li>
      ))}
    </ol>
  )
}
