import { Link } from "@tanstack/react-router"
import { useState } from "react"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { LineSwatch } from "@/components/earth/line-swatch"
import { Button } from "@/components/ui/button"
import { nearestNamedLineOnGlobe } from "@/lib/earth/date-line"
import {
  formatUtcOffset,
  timezoneOffsetFromLongitude,
  type NamedLineId,
} from "@/lib/earth/geo-math"
import { GLOSSARY } from "@/lib/earth/glossary"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"
import { NAMED_LINE_ORDER, NAMED_LINE_STYLES } from "@/lib/earth/named-lines"

const NAMED_LINE_GLOSSARY: Record<
  NamedLineId,
  | "equator"
  | "prime meridian"
  | "tropic of cancer"
  | "tropic of capricorn"
  | "arctic circle"
  | "antarctic circle"
  | "international date line"
> = {
  equator: "equator",
  "prime-meridian": "prime meridian",
  "tropic-of-cancer": "tropic of cancer",
  "tropic-of-capricorn": "tropic of capricorn",
  "arctic-circle": "arctic circle",
  "antarctic-circle": "antarctic circle",
  "international-date-line": "international date line",
}

type ExplorerInfo =
  | { kind: "line"; id: NamedLineId }
  | { kind: "timezone"; offset: number }

export function ImaginaryLinesExplorer() {
  const [showLatitudeLines, setShowLatitudeLines] = useState(false)
  const [showLongitudeLines, setShowLongitudeLines] = useState(false)
  const [showTimezones, setShowTimezones] = useState(false)
  const [info, setInfo] = useState<ExplorerInfo | null>(null)
  const [focusNonce, setFocusNonce] = useState(0)

  const selectedLine =
    info?.kind === "line" ? NAMED_LINE_STYLES[info.id] : undefined

  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-[#07141f]">
      <h1 className="sr-only">Imaginary Lines</h1>
      <div className="relative min-h-0 flex-1">
        <GlobeCanvas
          showEquator
          showPrimeMeridian
          showTropics
          showArcticCircle
          showAntarcticCircle
          showDateLine
          showLegend
          showLatitudeLines={showLatitudeLines}
          showLongitudeLines={showLongitudeLines}
          showTimezones={showTimezones}
          selectedLine={info?.kind === "line" ? info.id : null}
          focusNonce={focusNonce}
          hoverPick
          onPick={(point) => {
            const line = nearestNamedLineOnGlobe(point, 4)
            if (line) {
              if (info?.kind === "line" && info.id === line) {
                setInfo(null)
                return
              }
              setInfo({ kind: "line", id: line })
              setFocusNonce((nonce) => nonce + 1)
              return
            }
            if (showTimezones) {
              setInfo({
                kind: "timezone",
                offset: timezoneOffsetFromLongitude(point.lon),
              })
            }
          }}
        />
      </div>
      <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 md:inset-x-6 md:bottom-3">
        <div className="pointer-events-auto mx-auto flex max-h-[min(52svh,32rem)] w-full max-w-3xl flex-col gap-2 overflow-y-auto rounded-2xl border border-white/15 bg-[#0f172a]/92 px-3 py-2.5 text-white shadow-xl backdrop-blur-md md:gap-3 md:px-4 md:py-3 lg:max-w-4xl">
          <h2 className="font-heading text-xl text-white lg:text-2xl">
            Imaginary Lines
          </h2>
          <p className="text-base leading-relaxed text-white/85 lg:text-lg">
            Click a line on the globe, or a name below, to learn what it is.
          </p>
          <ul className="flex flex-wrap gap-2">
            {NAMED_LINE_ORDER.map((id) => {
              const line = NAMED_LINE_STYLES[id]
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-2.5 py-1 text-sm text-white hover:bg-white/10 ${
                      info?.kind === "line" && info.id === id
                        ? "border-white bg-white/20"
                        : "border-white/20 bg-white/5"
                    }`}
                    aria-pressed={info?.kind === "line" && info.id === id}
                    onClick={() => {
                      if (info?.kind === "line" && info.id === id) {
                        setInfo(null)
                        return
                      }
                      setInfo({ kind: "line", id })
                      setFocusNonce((nonce) => nonce + 1)
                    }}
                  >
                    <LineSwatch style={line} />
                    {line.label}
                  </button>
                </li>
              )
            })}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={showLatitudeLines ? "default" : "outline"}
              className={
                showLatitudeLines
                  ? undefined
                  : "border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
              }
              aria-pressed={showLatitudeLines}
              onClick={() => setShowLatitudeLines((shown) => !shown)}
            >
              Latitude lines
            </Button>
            <Button
              type="button"
              size="sm"
              variant={showLongitudeLines ? "default" : "outline"}
              className={
                showLongitudeLines
                  ? undefined
                  : "border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
              }
              aria-pressed={showLongitudeLines}
              onClick={() => setShowLongitudeLines((shown) => !shown)}
            >
              Longitude lines
            </Button>
            <Button
              type="button"
              size="sm"
              variant={showTimezones ? "default" : "outline"}
              className={
                showTimezones
                  ? undefined
                  : "border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
              }
              aria-pressed={showTimezones}
              onClick={() => setShowTimezones((shown) => !shown)}
            >
              Time zones
            </Button>
          </div>
          {selectedLine ? (
            <p className="text-base leading-relaxed text-white lg:text-lg">
              <span className="font-semibold">{selectedLine.label}. </span>
              {GLOSSARY[NAMED_LINE_GLOSSARY[selectedLine.id]]}
            </p>
          ) : null}
          {info?.kind === "timezone" ? (
            <p className="text-base leading-relaxed text-white lg:text-lg">
              <span className="font-semibold">
                {formatUtcOffset(info.offset)}.{" "}
              </span>
              {GLOSSARY["time zone"]}
            </p>
          ) : null}
          <Button asChild className="cursor-pointer self-start">
            <Link
              to="/lessons/equator-prime-meridian"
              search={LESSON_DEFAULT_LINK_SEARCH}
            >
              Open the lesson
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
