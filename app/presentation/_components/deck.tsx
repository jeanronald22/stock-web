"use client"

import { ChevronDown, ChevronUp, Maximize, Minimize } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"

import { KreskalaLogo } from "@/components/brand/kreskala-logo"
import { Button } from "@/components/ui/button"
import { useMediaQuery } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

import { SlideAttributes, type SlideTone } from "./slide"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
const NEXT_KEYS = new Set(["ArrowDown", "ArrowRight", "PageDown"])
const PREVIOUS_KEYS = new Set(["ArrowUp", "ArrowLeft", "PageUp"])
/** Une diapositive devient la courante quand son haut passe ce point de l'écran. */
const ACTIVE_LINE_RATIO = 0.4

/** La diapositive courante, lue dans la page à chaque défilement. */
type Position = { index: number; total: number; id: string; chapter: string; tone: SlideTone }

/** Ces éléments gardent leurs touches : l'espace lance une vidéo, les flèches parcourent un champ. */
function keepsOwnKeys(target: EventTarget | null) {
  return target instanceof HTMLElement && target.closest("button, a, input, textarea, select, video, [contenteditable]") !== null
}

/**
 * Présentation à l'écran : les diapositives s'enchaînent au défilement (aimantées sur ordinateur),
 * au clavier comme un diaporama, et la barre dit où l'on en est. Sur téléphone, elles se lisent
 * comme un document.
 */
export function Deck({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<Position | null>(null)
  const [fullscreen, setFullscreen] = useState(false)
  const reducedMotion = useMediaQuery(REDUCED_MOTION)

  const sections = useCallback(
    () => Array.from(containerRef.current?.querySelectorAll<HTMLElement>(`[${SlideAttributes.slide}]`) ?? []),
    []
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return
    let frame = 0
    const update = () => {
      frame = 0
      const line = container.getBoundingClientRect().top + container.clientHeight * ACTIVE_LINE_RATIO
      const all = sections()
      const index = Math.max(0, all.findLastIndex((section) => section.getBoundingClientRect().top <= line))
      const section = all[index]
      if (!section) return
      setPosition({
        index,
        total: all.length,
        id: section.id,
        chapter: section.getAttribute(SlideAttributes.chapter) ?? "",
        tone: (section.getAttribute(SlideAttributes.tone) as SlideTone | null) ?? "paper",
      })
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    container.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    schedule()
    return () => {
      container.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      cancelAnimationFrame(frame)
    }
  }, [sections])

  // L'adresse suit la diapositive : un lien envoyé ouvre la présentation au bon endroit.
  const currentId = position?.id
  useEffect(() => {
    if (currentId && window.location.hash !== `#${currentId}`) window.history.replaceState(null, "", `#${currentId}`)
  }, [currentId])

  const active = position?.index ?? 0

  const goTo = useCallback(
    (index: number) => {
      const all = sections()
      const target = all[Math.min(Math.max(index, 0), all.length - 1)]
      target?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" })
    },
    [sections, reducedMotion]
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || keepsOwnKeys(event.target)) return
      const last = sections().length - 1
      const next = NEXT_KEYS.has(event.key) || (event.key === " " && !event.shiftKey)
      const previous = PREVIOUS_KEYS.has(event.key) || (event.key === " " && event.shiftKey)
      const destination = next ? active + 1 : previous ? active - 1 : event.key === "Home" ? 0 : event.key === "End" ? last : null
      if (destination === null) return
      event.preventDefault()
      goTo(destination)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, goTo, sections])

  useEffect(() => {
    const onChange = () => setFullscreen(document.fullscreenElement !== null)
    document.addEventListener("fullscreenchange", onChange)
    return () => document.removeEventListener("fullscreenchange", onChange)
  }, [])

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen().catch(() => {})
  }

  const onBrand = position?.tone === "brand"
  const total = position?.total ?? 0

  return (
    <div
      ref={containerRef}
      className="h-dvh overflow-y-auto overscroll-contain md:snap-y md:snap-mandatory print:h-auto print:overflow-visible"
    >
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-20 transition-colors duration-(--duration-base) print:hidden",
          onBrand ? "text-white" : "bg-background/90 text-foreground backdrop-blur-sm supports-backdrop-filter:bg-background/75"
        )}
      >
        <div
          className={cn("h-0.5 origin-left transition-transform duration-(--duration-slow) ease-standard", onBrand ? "bg-emerald-300" : "bg-primary")}
          style={{ transform: `scaleX(${total ? (active + 1) / total : 0})` }}
          aria-hidden
        />
        <div className="flex h-14 items-center gap-4 px-5 sm:px-8 md:px-12 lg:px-20">
          <KreskalaLogo tone={onBrand ? "on-brand" : "brand"} className="h-7" />
          <span className={cn("hidden truncate text-sm sm:inline", onBrand ? "text-emerald-100/80" : "text-muted-foreground")}>
            {position?.chapter}
          </span>
          <div className="ml-auto flex items-center gap-1">
            <span className={cn("num mr-2 text-sm tabular-nums", onBrand ? "text-emerald-100/80" : "text-muted-foreground")} aria-live="polite">
              <span className="sr-only">Diapositive </span>
              {String(active + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => goTo(active - 1)}
              disabled={active === 0}
              aria-label="Diapositive précédente"
              className={cn("hidden md:inline-flex", onBrand && "text-white hover:bg-white/10 hover:text-white")}
            >
              <ChevronUp />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => goTo(active + 1)}
              disabled={active === total - 1}
              aria-label="Diapositive suivante"
              className={cn("hidden md:inline-flex", onBrand && "text-white hover:bg-white/10 hover:text-white")}
            >
              <ChevronDown />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Quitter le plein écran" : "Présenter en plein écran"}
              className={cn("hidden md:inline-flex", onBrand && "text-white hover:bg-white/10 hover:text-white")}
            >
              {fullscreen ? <Minimize /> : <Maximize />}
            </Button>
          </div>
        </div>
      </header>
      {children}
    </div>
  )
}
