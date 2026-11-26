"use client"

import { ChevronLeft, ChevronRight, FileDown, List, Maximize, Minimize, RotateCw } from "lucide-react"
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react"

import { KreskalaLogo } from "@/components/brand/kreskala-logo"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useMediaQuery } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

import { type DeckSlide, SLIDE_SIZE } from "./slide"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
const NEXT_KEYS = new Set(["ArrowRight", "ArrowDown", "PageDown"])
const PREVIOUS_KEYS = new Set(["ArrowLeft", "ArrowUp", "PageUp"])
/** Glissé horizontal minimal, en pixels d'écran, pour changer de diapositive au doigt. */
const SWIPE_MIN_PX = 48
/** En plein écran, la barre se retire après ce temps sans mouvement de la souris. */
const CHROME_IDLE_MS = 2500
/** Prévient les abonnés quand le Deck change l'ancre : replaceState ne déclenche pas hashchange. */
const NAVIGATE_EVENT = "kreskala-deck-navigate"
/** Impression et PDF : une page par diapositive, au format de la diapositive. */
const PRINT_PAGE = `@page { size: ${SLIDE_SIZE.width}px ${SLIDE_SIZE.height}px; margin: 0 }`

function subscribeToAnchor(onChange: () => void) {
  window.addEventListener("hashchange", onChange)
  window.addEventListener(NAVIGATE_EVENT, onChange)
  return () => {
    window.removeEventListener("hashchange", onChange)
    window.removeEventListener(NAVIGATE_EVENT, onChange)
  }
}
const readAnchor = () => decodeURIComponent(window.location.hash.slice(1))
/** Au rendu serveur, pas d'ancre : la couverture. */
const readServerAnchor = () => ""

const subscribeToNothing = () => () => {}

/**
 * Ces éléments gardent leurs touches : un champ ou un menu ouvert ses flèches, un bouton, un lien ou
 * une vidéo l'espace et Entrée.
 */
function keepsOwnKeys(target: EventTarget | null, key: string) {
  if (!(target instanceof HTMLElement)) return false
  if (target.closest("input, textarea, select, [contenteditable], [role=menu]")) return true
  return (key === " " || key === "Enter") && target.closest("button, a, video") !== null
}

/**
 * Présentation à la manière d'un diaporama : des diapositives 16:9 de taille fixe, mises à l'échelle
 * de l'écran, qui défilent à l'horizontale (flèches, espace, glissé du doigt, boutons, sommaire).
 * L'ancre de l'adresse suit la diapositive ; l'impression en fait un PDF, une page par diapositive.
 */
export function Deck({ slides }: { slides: DeckSlide[] }) {
  const anchor = useSyncExternalStore(subscribeToAnchor, readAnchor, readServerAnchor)
  const active = Math.max(0, slides.findIndex((slide) => slide.id === anchor))
  const stageRef = useRef<HTMLDivElement>(null)
  const swipeRef = useRef<{ x: number; y: number } | null>(null)
  const [scale, setScale] = useState<number | null>(null)
  const [animated, setAnimated] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)
  const [idle, setIdle] = useState(false)
  const reducedMotion = useMediaQuery(REDUCED_MOTION)
  const canFullscreen = useSyncExternalStore(subscribeToNothing, () => document.fullscreenEnabled, () => false)
  const last = slides.length - 1

  const goTo = useCallback(
    (index: number) => {
      const target = slides[Math.min(Math.max(index, 0), slides.length - 1)]
      if (!target) return
      window.history.replaceState(null, "", `#${target.id}`)
      window.dispatchEvent(new Event(NAVIGATE_EVENT))
    },
    [slides]
  )

  // La diapositive prend la plus grande taille qui tient dans la scène, sans déformation.
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const { width, height } = entry.contentRect
      setScale(Math.min(width / SLIDE_SIZE.width, height / SLIDE_SIZE.height))
    })
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  // Pas de glissement à l'ouverture (lien vers la diapositive 12) : l'animation vient après la mise à l'échelle.
  useEffect(() => {
    if (scale === null || animated) return
    const frame = requestAnimationFrame(() => setAnimated(true))
    return () => cancelAnimationFrame(frame)
  }, [scale, animated])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey || keepsOwnKeys(event.target, event.key)) return
      const space = event.key === " "
      const next = NEXT_KEYS.has(event.key) || (space && !event.shiftKey)
      const previous = PREVIOUS_KEYS.has(event.key) || (space && event.shiftKey)
      const destination = next ? active + 1 : previous ? active - 1 : event.key === "Home" ? 0 : event.key === "End" ? last : null
      if (destination === null) return
      event.preventDefault()
      goTo(destination)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [active, last, goTo])

  useEffect(() => {
    const onChange = () => {
      setFullscreen(document.fullscreenElement !== null)
      setIdle(false)
    }
    document.addEventListener("fullscreenchange", onChange)
    return () => document.removeEventListener("fullscreenchange", onChange)
  }, [])

  useEffect(() => {
    if (!fullscreen) return
    let timer = window.setTimeout(() => setIdle(true), CHROME_IDLE_MS)
    const wake = () => {
      setIdle(false)
      window.clearTimeout(timer)
      timer = window.setTimeout(() => setIdle(true), CHROME_IDLE_MS)
    }
    window.addEventListener("pointermove", wake)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("pointermove", wake)
    }
  }, [fullscreen])

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void document.documentElement.requestFullscreen().catch(() => {})
  }

  function onPointerUp(event: React.PointerEvent) {
    const start = swipeRef.current
    swipeRef.current = null
    if (!start) return
    const dx = event.clientX - start.x
    if (Math.abs(dx) < SWIPE_MIN_PX || Math.abs(dx) < Math.abs(event.clientY - start.y)) return
    goTo(dx < 0 ? active + 1 : active - 1)
  }

  const chromeHidden = fullscreen && idle

  return (
    <div className="fixed inset-0 flex flex-col bg-muted text-foreground print:static print:block print:bg-transparent print:[print-color-adjust:exact]">
      <style>{PRINT_PAGE}</style>
      <div
        ref={stageRef}
        className={cn("relative min-h-0 flex-1 touch-pan-y overflow-hidden print:overflow-visible", !fullscreen && "p-3 md:p-6")}
        onPointerDown={(event) => {
          if (event.pointerType === "touch") swipeRef.current = { x: event.clientX, y: event.clientY }
        }}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeRef.current = null)}
      >
        <div
          aria-roledescription="présentation"
          aria-label="Kreskala"
          className={cn(
            "absolute top-1/2 left-1/2 overflow-hidden shadow-[0_1px_3px_rgb(0_0_0/0.08),0_24px_60px_-28px_rgb(0_0_0/0.35)]",
            "print:static print:h-auto! print:transform-none! print:overflow-visible print:shadow-none",
            !fullscreen && "rounded-md"
          )}
          style={{
            width: SLIDE_SIZE.width,
            height: SLIDE_SIZE.height,
            transform: `translate(-50%, -50%) scale(${scale ?? 1})`,
            visibility: scale === null ? "hidden" : undefined,
          }}
        >
          <div
            className={cn(
              "flex h-full print:block print:transform-none!",
              animated && !reducedMotion && "transition-transform duration-(--duration-brand) ease-standard"
            )}
            style={{ transform: `translateX(${-active * SLIDE_SIZE.width}px)` }}
          >
            {slides.map((slide, index) => (
              <SlideFrame key={slide.id} slide={slide} active={index === active} position={index + 1} total={slides.length} />
            ))}
          </div>
        </div>
      </div>

      <p className="hidden items-center justify-center gap-2 px-4 pb-2 text-sm text-muted-foreground max-md:portrait:flex print:hidden">
        <RotateCw className="size-4" aria-hidden />
        Tournez le téléphone pour agrandir les diapositives.
      </p>

      <footer
        className={cn(
          "z-10 grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-2 border-t bg-background px-2 transition-opacity duration-(--duration-base) md:px-4 print:hidden",
          fullscreen && "absolute inset-x-0 bottom-0 bg-background/90 backdrop-blur-sm",
          chromeHidden && "pointer-events-none opacity-0"
        )}
      >
        <div className="absolute inset-x-0 top-0 h-0.5 bg-border" aria-hidden>
          <div
            className="h-full origin-left bg-primary transition-transform duration-(--duration-slow) ease-standard"
            style={{ transform: `scaleX(${(active + 1) / slides.length})` }}
          />
        </div>
        <div className="flex min-w-0 items-center gap-3">
          <Contents slides={slides} active={active} onSelect={goTo} />
          <span className="hidden truncate text-sm text-muted-foreground lg:inline">{slides[active]?.chapter}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Diapositive précédente">
            <ChevronLeft />
          </Button>
          <span className="num min-w-[4.5rem] text-center text-sm tabular-nums" aria-live="polite">
            <span className="sr-only">Diapositive </span>
            {String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
          <Button type="button" variant="ghost" size="icon-sm" onClick={() => goTo(active + 1)} disabled={active === last} aria-label="Diapositive suivante">
            <ChevronRight />
          </Button>
        </div>
        <div className="flex items-center justify-end gap-1">
          <Button type="button" variant="ghost" size="sm" onClick={() => window.print()} aria-label="Enregistrer en PDF ou imprimer">
            <FileDown />
            <span className="hidden md:inline">PDF</span>
          </Button>
          {canFullscreen && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? "Quitter le plein écran" : "Présenter en plein écran"}
            >
              {fullscreen ? <Minimize /> : <Maximize />}
            </Button>
          )}
        </div>
      </footer>
    </div>
  )
}

/**
 * Une diapositive à sa taille fixe : le bandeau commun (logo, chapitre, numéro), puis son contenu.
 * Hors écran, elle est inerte : le clavier et les lecteurs d'écran restent sur la diapositive courante.
 */
function SlideFrame({ slide, active, position, total }: { slide: DeckSlide; active: boolean; position: number; total: number }) {
  const brand = slide.tone === "brand"
  return (
    <section
      aria-roledescription="diapositive"
      aria-label={`${slide.label}, ${position} sur ${total}`}
      inert={!active}
      className={cn(
        "relative shrink-0 overflow-hidden text-[20px] leading-[1.5] print:break-after-page",
        brand ? "bg-emerald-950 text-white" : "bg-background text-foreground"
      )}
      style={{ width: SLIDE_SIZE.width, height: SLIDE_SIZE.height }}
    >
      {!slide.bare && (
        <div
          className={cn(
            "absolute inset-x-[112px] top-[44px] flex items-center gap-5 text-[16px]",
            brand ? "text-emerald-100/70" : "text-muted-foreground"
          )}
        >
          <KreskalaLogo tone={brand ? "on-brand" : "brand"} className="h-7" />
          <span>{slide.chapter}</span>
          <span className="num ml-auto tabular-nums">{String(position).padStart(2, "0")}</span>
        </div>
      )}
      <div className={cn("absolute inset-x-[112px] flex flex-col justify-center", slide.bare ? "inset-y-[88px]" : "top-[112px] bottom-[64px]")}>
        {slide.content}
      </div>
    </section>
  )
}

type ContentsGroup = { chapter: DeckSlide["chapter"]; entries: { slide: DeckSlide; index: number }[] }

/** Le sommaire : les diapositives par chapitre, pour aller directement à l'une d'elles. */
function Contents({ slides, active, onSelect }: { slides: DeckSlide[]; active: number; onSelect: (index: number) => void }) {
  const groups = slides.reduce<ContentsGroup[]>((all, slide, index) => {
    const current = all.at(-1)
    if (current?.chapter === slide.chapter) current.entries.push({ slide, index })
    else all.push({ chapter: slide.chapter, entries: [{ slide, index }] })
    return all
  }, [])
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button type="button" variant="ghost" size="sm" aria-label="Sommaire">
            <List />
            <span className="hidden md:inline">Sommaire</span>
          </Button>
        }
      />
      <DropdownMenuContent side="top" align="start" className="w-80">
        {groups.map((group) => (
          <DropdownMenuGroup key={group.chapter}>
            <DropdownMenuLabel>{group.chapter}</DropdownMenuLabel>
            {group.entries.map(({ slide, index }) => (
              <DropdownMenuItem
                key={slide.id}
                onClick={() => onSelect(index)}
                aria-current={index === active ? "true" : undefined}
                className={cn(index === active && "bg-accent text-accent-foreground")}
              >
                <span className="num w-6 shrink-0 text-xs text-muted-foreground tabular-nums">{index + 1}</span>
                <span className="truncate">{slide.label}</span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuGroup>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
