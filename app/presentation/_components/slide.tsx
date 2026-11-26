import { cn } from "@/lib/utils"

import type { Chapter } from "../_content/deck-content"

/** brand : vert profond de la charte, réservé aux moments de marque (couverture, fin). */
export type SlideTone = "paper" | "brand"

/** regular : colonne de lecture ; wide : une démonstration à lire en grand (vidéo, capture). */
export type SlideWidth = "regular" | "wide"

const WIDTH_CLASSES: Record<SlideWidth, string> = {
  regular: "max-w-6xl",
  wide: "max-w-screen-2xl",
}

/** Attributs lus par le Deck pour la navigation : une section par diapositive. */
export const SlideAttributes = {
  slide: "data-slide",
  chapter: "data-chapter",
  tone: "data-tone",
} as const

type SlideProps = {
  id: string
  chapter: Chapter
  /** Nom lu par les lecteurs d'écran à l'arrivée sur la diapositive. */
  label: string
  tone?: SlideTone
  width?: SlideWidth
  className?: string
  children: React.ReactNode
}

export function Slide({ id, chapter, label, tone = "paper", width = "regular", className, children }: SlideProps) {
  return (
    <section
      id={id}
      aria-label={label}
      {...{ [SlideAttributes.slide]: "", [SlideAttributes.chapter]: chapter, [SlideAttributes.tone]: tone }}
      className={cn(
        "relative flex snap-start flex-col justify-center px-5 pt-24 pb-16 sm:px-8 md:min-h-dvh md:px-12 lg:px-20",
        "print:min-h-0 print:break-after-page print:py-10",
        tone === "brand" ? "bg-emerald-950 text-white" : "bg-background text-foreground",
        className
      )}
    >
      <div className={cn("mx-auto w-full", WIDTH_CLASSES[width])}>{children}</div>
    </section>
  )
}

export function SlideTitle({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <h2
      className={cn(
        "max-w-4xl text-3xl leading-[1.12] font-semibold tracking-[-0.025em] text-balance sm:text-4xl lg:text-5xl",
        className
      )}
    >
      {children}
    </h2>
  )
}

export function SlideLead({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <p className={cn("mt-4 max-w-2xl text-lg leading-relaxed text-pretty text-muted-foreground lg:text-xl", className)}>
      {children}
    </p>
  )
}

/** Sources d'une diapositive, en pied : un chiffre cité se vérifie. */
export function SlideSources({ sources }: { sources: { label: string; href: string }[] }) {
  return (
    <ol className="mt-10 space-y-1 text-xs text-muted-foreground">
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
