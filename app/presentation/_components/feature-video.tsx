"use client"

import { Maximize, Pause, Play } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { useMediaQuery } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

import { DECK_MEDIA_ROOT } from "../_content/deck-content"

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)"
/** Part de la vidéo visible pour qu'elle se lance : la diapositive est à l'écran, pas seulement effleurée. */
const VISIBLE_RATIO = 0.6

/** Safari sur iPhone n'ouvre le plein écran que par la vidéo elle-même, avec son API préfixée. */
type IosVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void }

type FeatureVideoProps = {
  slug: string
  /** Ce que montre la vidéo, pour les lecteurs d'écran. */
  description: string
  className?: string
}

/**
 * Démonstration muette en boucle. Elle ne se charge et ne joue qu'à l'écran (forfaits mobiles) ;
 * avec « réduire les animations », elle attend qu'on la lance. On l'agrandit en plein écran pour
 * lire l'interface filmée.
 */
export function FeatureVideo({ slug, description, className }: FeatureVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const reducedMotion = useMediaQuery(REDUCED_MOTION)

  useEffect(() => {
    const video = videoRef.current
    if (!video || reducedMotion) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) video.play().catch(() => setPlaying(false))
        else video.pause()
      },
      { threshold: VISIBLE_RATIO }
    )
    observer.observe(video)
    return () => observer.disconnect()
  }, [reducedMotion])

  function toggle() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) video.play().catch(() => setPlaying(false))
    else video.pause()
  }

  function enlarge() {
    const video = videoRef.current as IosVideo | null
    if (!video) return
    if (typeof video.requestFullscreen === "function") video.requestFullscreen().catch(() => video.webkitEnterFullscreen?.())
    else video.webkitEnterFullscreen?.()
  }

  return (
    <figure
      className={cn(
        "relative overflow-hidden rounded-[14px] border bg-muted shadow-[0_1px_2px_rgb(0_0_0/0.04),0_24px_48px_-24px_rgb(0_0_0/0.25)]",
        className
      )}
    >
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        poster={`${DECK_MEDIA_ROOT}/videos/${slug}.jpg`}
        aria-label={description}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        className="block aspect-video w-full"
      >
        <source src={`${DECK_MEDIA_ROOT}/videos/${slug}.mp4`} type="video/mp4" />
      </video>
      <div className="absolute right-3 bottom-3 flex gap-2 print:hidden">
        <Button
          type="button"
          variant="secondary"
          size="icon-sm"
          onClick={toggle}
          aria-label={playing ? "Mettre la vidéo en pause" : "Lire la vidéo"}
          className="shadow-sm"
        >
          {playing ? <Pause /> : <Play />}
        </Button>
        <Button type="button" variant="secondary" size="icon-sm" onClick={enlarge} aria-label="Agrandir la vidéo" className="shadow-sm">
          <Maximize />
        </Button>
      </div>
    </figure>
  )
}
