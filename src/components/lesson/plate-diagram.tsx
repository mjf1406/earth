import { Pause, Play, RotateCcw } from "lucide-react"
import { useEffect, useState } from "react"

import type { PlateDiagramKind } from "@/lib/earth/lessons/plate-screen"

import { apartScene } from "./plate-scenes/apart"
import { collideScene } from "./plate-scenes/collide"
import { diveScene } from "./plate-scenes/dive"
import { hotspotScene } from "./plate-scenes/hotspot"
import { layersScene } from "./plate-scenes/layers"
import { meetScene } from "./plate-scenes/meet"
import {
  SCENE_HEIGHT,
  SCENE_WIDTH,
  type PlateScene,
} from "./plate-scenes/shared"
import { slideScene } from "./plate-scenes/slide"

export type { PlateDiagramKind }

const SCENES: Record<PlateDiagramKind, PlateScene> = {
  layers: layersScene,
  apart: apartScene,
  dive: diveScene,
  collide: collideScene,
  slide: slideScene,
  meet: meetScene,
  hotspot: hotspotScene,
}

/** Seconds the finished picture stays up before the story starts over. */
const HOLD_SECONDS = 2.5

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function useTimeline(seconds: number) {
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  // Without motion, start on the finished picture.
  const [time, setTime] = useState(() => (prefersReducedMotion() ? seconds : 0))

  useEffect(() => {
    if (!playing) return
    let last = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const elapsed = Math.min(0.1, Math.max(0, now - last) / 1000)
      last = now
      setTime((current) => (current + elapsed) % (seconds + HOLD_SECONDS))
      frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [playing, seconds])

  return {
    t: Math.min(1, time / seconds),
    playing,
    toggle: () => setPlaying((value) => !value),
    replay: () => {
      setTime(0)
      setPlaying(true)
    },
    seek: (t: number) => {
      setPlaying(false)
      setTime(t * seconds)
    },
  }
}

const BUTTON =
  "flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"

function PlateStory({ scene }: { scene: PlateScene }) {
  const { t, playing, toggle, replay, seek } = useTimeline(scene.seconds)
  const { Scene, title } = scene
  const caption = scene.captions.filter((entry) => t >= entry.from).at(-1)?.text

  return (
    <figure className="flex w-full max-w-3xl flex-col items-center gap-2">
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        role="img"
        aria-label={title}
        className="h-auto max-h-[min(56svh,30rem)] w-full"
      >
        <defs>
          <clipPath id="plate-scene-frame">
            <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} rx="18" />
          </clipPath>
        </defs>
        <g clipPath="url(#plate-scene-frame)">
          <rect width={SCENE_WIDTH} height={SCENE_HEIGHT} fill="#0b2233" />
          <Scene t={t} />
        </g>
      </svg>
      <div className="flex w-full max-w-lg items-center gap-2">
        <button
          type="button"
          className={BUTTON}
          onClick={toggle}
          aria-label={playing ? "Pause animation" : "Play animation"}
        >
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </button>
        <input
          type="range"
          min={0}
          max={1000}
          value={Math.round(t * 1000)}
          onChange={(event) => seek(Number(event.target.value) / 1000)}
          aria-label="Animation progress"
          className="w-full accent-sky-400"
        />
        <button
          type="button"
          className={BUTTON}
          onClick={replay}
          aria-label="Replay animation"
        >
          <RotateCcw className="size-4" />
        </button>
      </div>
      <figcaption className="min-h-10 text-center text-sm text-white">
        <span className="block font-semibold">{title}</span>
        <span className="text-white/75">{caption}</span>
      </figcaption>
    </figure>
  )
}

export function PlateDiagram({ kind }: { kind: PlateDiagramKind }) {
  return (
    <div className="flex h-full w-full items-center justify-center bg-[#07141f] p-4">
      <PlateStory key={kind} scene={SCENES[kind]} />
    </div>
  )
}
