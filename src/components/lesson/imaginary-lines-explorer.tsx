import { Link } from "@tanstack/react-router"
import { MapPinIcon } from "lucide-react"
import { useState } from "react"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { LineSwatch } from "@/components/earth/line-swatch"
import {
  ConceptExplorerLayout,
  ConceptKeyword,
} from "@/components/lesson/concept-explorer-layout"
import { Button } from "@/components/ui/button"
import { nearestNamedLineOnGlobe } from "@/lib/earth/date-line"
import {
  formatPreciseLatLon,
  formatUtcOffset,
  timezoneOffsetFromLongitude,
  type LatLon,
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

const BODY_TEXT =
  "text-base leading-relaxed text-sidebar-foreground/85 lg:text-lg"

const LINE_CHIP_CLASS =
  "inline-flex cursor-pointer items-center gap-2 rounded-full border px-2.5 py-1 text-sm text-sidebar-foreground hover:bg-sidebar-accent"

function lineChipClass(pressed: boolean) {
  return `${LINE_CHIP_CLASS} ${
    pressed
      ? "border-sidebar-foreground bg-sidebar-accent"
      : "border-sidebar-border bg-sidebar-accent/40"
  }`
}

export function ImaginaryLinesExplorer() {
  const [showLatitudeLines, setShowLatitudeLines] = useState(false)
  const [showLongitudeLines, setShowLongitudeLines] = useState(false)
  const [showTimezones, setShowTimezones] = useState(false)
  const [info, setInfo] = useState<ExplorerInfo | null>(null)
  const [focusNonce, setFocusNonce] = useState(0)
  const [pinDropMode, setPinDropMode] = useState(false)
  const [pin, setPin] = useState<LatLon | null>(null)

  const selectedLine =
    info?.kind === "line" ? NAMED_LINE_STYLES[info.id] : undefined

  return (
    <ConceptExplorerLayout
      title="Imaginary Lines"
      visual={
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
          markers={
            pin
              ? [
                  {
                    id: "sandbox-pin",
                    label: formatPreciseLatLon(pin),
                    pin: true,
                    ...pin,
                  },
                ]
              : []
          }
          canvasCursor={pinDropMode ? "pointer" : "auto"}
          hoverPick={!pinDropMode}
          onPick={(point) => {
            if (pinDropMode) {
              setPin(point)
              setShowLatitudeLines(true)
              setShowLongitudeLines(true)
              return
            }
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
      }
      sidebar={
        <>
          <h2 className="font-heading text-xl text-sidebar-foreground lg:text-2xl">
            Imaginary Lines
          </h2>
          <div className="space-y-2">
            <p className={BODY_TEXT}>
              An imaginary line is a line people agreed to draw on maps and
              globes. You cannot see these lines on real Earth. The{" "}
              <ConceptKeyword word="equator" />, the{" "}
              <ConceptKeyword word="prime meridian" />, and the other named
              lines on this globe are all imaginary lines.
            </p>
            <p className={BODY_TEXT}>
              They exist so we can measure north and south with{" "}
              <ConceptKeyword word="latitude" />, measure east and west with{" "}
              <ConceptKeyword word="longitude" />, name a place, and keep time
              and dates.
            </p>
            <p className={BODY_TEXT}>
              We call them imaginary because they are ideas. They are not
              painted on the ground, carved into the land, or floating in the
              ocean.
            </p>
          </div>
          <p className={BODY_TEXT}>
            Click a line on the globe, or a name below, to learn what it is.
            Press Pin, then click the globe to drop a pin and read its
            coordinates.
          </p>
          <ul className="flex flex-wrap gap-2">
            {NAMED_LINE_ORDER.map((id) => {
              const line = NAMED_LINE_STYLES[id]
              const pressed = info?.kind === "line" && info.id === id
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={lineChipClass(pressed)}
                    aria-pressed={pressed}
                    onClick={() => {
                      if (pressed) {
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
            <li>
              <button
                type="button"
                className={lineChipClass(pinDropMode)}
                aria-pressed={pinDropMode}
                onClick={() => setPinDropMode((armed) => !armed)}
              >
                <MapPinIcon
                  className="size-3.5 shrink-0 text-[#f2644b]"
                  aria-hidden
                />
                Pin
              </button>
            </li>
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={showLatitudeLines ? "default" : "outline"}
              aria-pressed={showLatitudeLines}
              onClick={() => setShowLatitudeLines((shown) => !shown)}
            >
              Latitude lines
            </Button>
            <Button
              type="button"
              size="sm"
              variant={showLongitudeLines ? "default" : "outline"}
              aria-pressed={showLongitudeLines}
              onClick={() => setShowLongitudeLines((shown) => !shown)}
            >
              Longitude lines
            </Button>
            <Button
              type="button"
              size="sm"
              variant={showTimezones ? "default" : "outline"}
              aria-pressed={showTimezones}
              onClick={() => setShowTimezones((shown) => !shown)}
            >
              Time zones
            </Button>
          </div>
          {selectedLine ? (
            <p className="text-base leading-relaxed text-sidebar-foreground lg:text-lg">
              <span className="font-semibold">{selectedLine.label}. </span>
              {GLOSSARY[NAMED_LINE_GLOSSARY[selectedLine.id]]}
            </p>
          ) : null}
          {info?.kind === "timezone" ? (
            <p className="text-base leading-relaxed text-sidebar-foreground lg:text-lg">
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
        </>
      }
    />
  )
}
