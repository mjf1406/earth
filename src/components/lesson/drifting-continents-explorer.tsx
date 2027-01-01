import { Link } from "@tanstack/react-router"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ExternalLink,
  PauseIcon,
  PlayIcon,
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import { DeepTimeCanvas } from "@/components/earth/deep-time-canvas"
import {
  ConceptExplorerLayout,
  ConceptKeyword,
} from "@/components/lesson/concept-explorer-layout"
import { Button } from "@/components/ui/button"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"
import {
  DEEP_TIME_ERAS,
  DEEP_TIME_PERIODS,
  formatDeepTimeAge,
  ICS_CHART,
  periodAt,
  periodIndex,
} from "@/lib/earth/deep-time/periods"
import {
  animationDurationMs,
  clampDeepTimeAge,
  DEEP_TIME_MAX_MA,
  initialDeepTimeAge,
  prefersReducedMotion,
  shouldAutoplayHistory,
} from "@/lib/earth/deep-time/timeline"
import { cn } from "@/lib/utils"

const BODY_TEXT =
  "text-base leading-relaxed text-sidebar-foreground/85 lg:text-lg"

const SIDEBAR_STORAGE_KEY = "earthy.sidebar.left.drifting-continents"

const HISTORY_STOPS = [...DEEP_TIME_PERIODS]
  .slice()
  .reverse()
  .map((period) => period.displayMa)

const SOURCES = [
  {
    label: "Cao and colleagues, 2024, plate motions back to 1.8 billion years",
    href: "https://doi.org/10.1016/j.gsf.2024.101922",
  },
  {
    label: "Cao 2024 reconstruction data, CC BY 4.0",
    href: "https://doi.org/10.5281/zenodo.13628813",
  },
  {
    label: "Cao and colleagues, 2017, ancient land, seas, mountains, and ice",
    href: "https://doi.org/10.5194/bg-14-5425-2017",
  },
  {
    label: "Cao 2017 paleogeography data, CC BY 4.0",
    href: "https://www.earthbyte.org/webdav/ftp/Data_Collections/Cao_etal_2017_BG_Supplement.zip",
  },
  ICS_CHART,
  {
    label: "Natural Earth, present-day ice and mountains, public domain",
    href: "https://www.naturalearthdata.com/",
  },
]

function ease(t: number) {
  return t * t * (3 - 2 * t)
}

export function DriftingContinentsExplorer() {
  const reducedMotion = useMemo(() => prefersReducedMotion(), [])
  const [ageMa, setAgeMa] = useState(() => initialDeepTimeAge(reducedMotion))
  const [playing, setPlaying] = useState(() =>
    shouldAutoplayHistory(reducedMotion)
  )
  const ageRef = useRef(ageMa)
  const tourRef = useRef(shouldAutoplayHistory(reducedMotion))
  const stopIndexRef = useRef(0)
  const animRef = useRef<{
    from: number
    to: number
    started: number
    duration: number
  } | null>(null)
  ageRef.current = ageMa

  const period = periodAt(ageMa)
  const index = periodIndex(period.id)

  const stopTour = () => {
    tourRef.current = false
    animRef.current = null
    setPlaying(false)
  }

  const animateTo = (target: number, keepTour: boolean) => {
    const next = clampDeepTimeAge(target)
    if (!keepTour) tourRef.current = false
    const duration = animationDurationMs(ageRef.current, next, reducedMotion)
    if (duration <= 0) {
      animRef.current = null
      setAgeMa(next)
      return
    }
    animRef.current = {
      from: ageRef.current,
      to: next,
      started: performance.now(),
      duration,
    }
    setPlaying(true)
  }

  useEffect(() => {
    let frame = 0
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      const anim = animRef.current
      if (!anim) return
      const u = Math.min(1, (now - anim.started) / anim.duration)
      const next = anim.from + (anim.to - anim.from) * ease(u)
      setAgeMa(next)
      if (u < 1) return
      animRef.current = null
      setAgeMa(anim.to)
      if (!tourRef.current) {
        setPlaying(false)
        return
      }
      const arrived = stopIndexRef.current
      if (arrived >= HISTORY_STOPS.length - 1) {
        tourRef.current = false
        setPlaying(false)
        return
      }
      window.setTimeout(() => {
        if (!tourRef.current) return
        stopIndexRef.current = arrived + 1
        animateTo(HISTORY_STOPS[stopIndexRef.current]!, true)
      }, 900)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [reducedMotion])

  useEffect(() => {
    if (!shouldAutoplayHistory(reducedMotion)) return
    stopIndexRef.current = 0
    animateTo(HISTORY_STOPS[0]!, true)
  }, [reducedMotion])

  const selectPeriod = (id: string) => {
    const next = DEEP_TIME_PERIODS.find((item) => item.id === id)
    if (!next) return
    stopTour()
    animateTo(next.displayMa, false)
  }

  const step = (delta: number) => {
    const next =
      DEEP_TIME_PERIODS[
        (index + delta + DEEP_TIME_PERIODS.length) % DEEP_TIME_PERIODS.length
      ]
    if (next) selectPeriod(next.id)
  }

  return (
    <ConceptExplorerLayout
      title="Drifting Continents"
      sidebarStorageKey={SIDEBAR_STORAGE_KEY}
      visual={
        <div className="relative h-full w-full">
          <DeepTimeCanvas ageMa={ageMa} />
          <div className="absolute inset-x-0 bottom-3 z-10 flex flex-col items-center gap-2 px-3">
            <div className="flex items-center justify-center gap-2">
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="border-white/20 bg-black/55 text-white hover:bg-white/10 hover:text-white"
                aria-label="Previous period"
                onClick={() => step(1)}
              >
                <ChevronLeftIcon />
              </Button>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="border-white/20 bg-black/55 text-white hover:bg-white/10 hover:text-white"
                aria-label={playing ? "Pause" : "Play"}
                onClick={() => {
                  if (playing) {
                    stopTour()
                    return
                  }
                  tourRef.current = false
                  const next =
                    DEEP_TIME_PERIODS[Math.max(0, index - 1)] ??
                    DEEP_TIME_PERIODS[0]!
                  animateTo(next.displayMa, false)
                }}
              >
                {playing ? <PauseIcon /> : <PlayIcon />}
              </Button>
              <p className="min-w-40 rounded-lg bg-black/55 px-3 py-2 text-center text-sm text-white">
                {period.name}
              </p>
              <Button
                type="button"
                size="icon"
                variant="outline"
                className="border-white/20 bg-black/55 text-white hover:bg-white/10 hover:text-white"
                aria-label="Next period"
                onClick={() => step(-1)}
              >
                <ChevronRightIcon />
              </Button>
            </div>
            <label className="flex w-full max-w-md flex-col gap-1 rounded-xl bg-black/60 px-3 py-2 text-xs text-white">
              Time
              <input
                type="range"
                min={0}
                max={DEEP_TIME_MAX_MA}
                step={1}
                value={Math.round(ageMa)}
                aria-label="Move through Earth's history"
                onPointerDown={stopTour}
                onChange={(event) => {
                  stopTour()
                  setAgeMa(Number(event.target.value))
                }}
              />
            </label>
          </div>
        </div>
      }
      sidebar={
        <>
          <h2 className="font-heading text-xl text-sidebar-foreground lg:text-2xl">
            Drifting Continents
          </h2>
          <div className="space-y-2">
            <p className={BODY_TEXT}>
              Continents ride on <ConceptKeyword word="tectonic plate" />
              s. The plates move slowly, so the map of Earth changes over
              millions of years.
            </p>
            <p className={BODY_TEXT}>
              Pick a period to watch the land move there. From 408.7 million
              years ago to 1.8 million years ago, each land map covers a span of
              time. The shapes of land, shallow seas, mountains, and ice change
              in steps, while the continents keep moving smoothly.
            </p>
            <p className={BODY_TEXT}>
              From 1.8 million years ago to today, the globe shows today's land,
              mountains, and ice. Older than 408.7 million years ago, the globe
              shows continental crust only. East-west positions are less certain
              the further back you go, and Pangaea will not sit exactly where
              the lesson globe puts it.
            </p>
            <p className={BODY_TEXT}>
              The land maps and the plate motions come from different studies.
              Before about 320 million years ago, and in East Asia, some land
              may be drawn far from where the land maps' authors placed it.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            {DEEP_TIME_ERAS.map((era) => (
              <div key={era} className="flex flex-col gap-2">
                <h3 className="text-sm font-semibold tracking-wide text-sidebar-foreground/80">
                  {era}
                </h3>
                <ol className="flex flex-col gap-2">
                  {DEEP_TIME_PERIODS.filter((item) => item.era === era).map(
                    (item) => {
                      const active = item.id === period.id
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            className={cn(
                              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-left",
                              active
                                ? "border-sidebar-foreground bg-sidebar-accent"
                                : "border-sidebar-border bg-sidebar-accent/40 hover:bg-sidebar-accent"
                            )}
                            aria-pressed={active}
                            onClick={() => selectPeriod(item.id)}
                          >
                            <span className="font-medium text-sidebar-foreground">
                              {item.name}
                            </span>
                            <span className="shrink-0 text-sm text-sidebar-foreground/80">
                              {formatDeepTimeAge(item.displayMa)}
                            </span>
                          </button>
                        </li>
                      )
                    }
                  )}
                </ol>
              </div>
            ))}
          </div>
          <div className="space-y-2 rounded-xl border border-sidebar-border bg-sidebar-accent/40 px-2.5 py-2">
            <p className="text-base leading-relaxed text-sidebar-foreground lg:text-lg">
              <span className="font-semibold">{period.name}. </span>
              {formatDeepTimeAge(period.displayMa)}
            </p>
            <p className={BODY_TEXT}>{period.summary}</p>
            <ul className="space-y-1">
              {period.sources.map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline underline-offset-2"
                  >
                    {source.label}
                    <ExternalLink aria-hidden className="size-3 shrink-0" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-2 rounded-xl border border-sidebar-border bg-sidebar-accent/40 px-2.5 py-2">
            <h3 className="font-semibold text-sidebar-foreground">Sources</h3>
            <p className={BODY_TEXT}>
              The shapes were simplified for this classroom globe. Sources are
              below.
            </p>
            <ul className="space-y-2">
              {SOURCES.map((source) => (
                <li key={source.href}>
                  <a
                    href={source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-base leading-relaxed text-sidebar-foreground/85 underline underline-offset-2 lg:text-lg"
                  >
                    {source.label}
                    <ExternalLink aria-hidden className="size-3 shrink-0" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <Button asChild className="cursor-pointer self-start">
            <Link
              to="/discoveries/drifting-continents"
              search={LESSON_DEFAULT_LINK_SEARCH}
            >
              Open the lesson
            </Link>
          </Button>
        </>
      }
    />
  )
}
