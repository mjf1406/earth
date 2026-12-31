import { Link } from "@tanstack/react-router"
import { useEffect, useState } from "react"

import { GlobeCanvas, type OceanView } from "@/components/earth/globe-canvas"
import {
  ConceptExplorerLayout,
  ConceptKeyword,
} from "@/components/lesson/concept-explorer-layout"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { ReadingKeyword } from "@/components/reading/reading-keyword"
import { MeasurementReading } from "@/components/units/measurement-reading"
import { useUnits } from "@/components/units/units-provider"
import { Button } from "@/components/ui/button"
import { useCountries } from "@/hooks/use-countries"
import { regionAt } from "@/lib/earth/countries"
import { OCEAN_FILL } from "@/lib/earth/earth-style"
import { OCEAN_LABELS, type LatLon, type OceanId } from "@/lib/earth/geo-math"
import { fetchLakes, pointInPolygons, type LandPolygon } from "@/lib/earth/land"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"
import {
  formatOceanArea,
  formatOceanDepth,
  formatOceanPressure,
  formatOceanTemp,
  OCEAN_FACTS,
  OCEAN_SIZE_ORDER,
  oceanFromLatLon,
  oceanPressureAtm,
  oceanPressureElephantsOnPlate,
  readOceanArea,
  readOceanDepth,
  readOceanTemp,
} from "@/lib/earth/oceans"
import type { UnitSystem } from "@/lib/units"

const BODY_TEXT =
  "text-base leading-relaxed text-sidebar-foreground/85 lg:text-lg"

const FACT_POPOVER_CLASS =
  "border border-sidebar-border bg-sidebar/95 text-sidebar-foreground backdrop-blur-sm"

const OCEANS_SIDEBAR_STORAGE_KEY = "earthy.sidebar.left.oceans"

const LARGEST_OCEAN_AREA = OCEAN_FACTS.pacific.areaMillionKm2

function OceanSizeRow({
  ocean,
  selected,
  units,
  onSelect,
}: {
  ocean: OceanId
  selected: boolean
  units: UnitSystem
  onSelect: (ocean: OceanId) => void
}) {
  const facts = OCEAN_FACTS[ocean]
  const width = `${(facts.areaMillionKm2 / LARGEST_OCEAN_AREA) * 100}%`

  return (
    <button
      type="button"
      className={`flex w-full cursor-pointer flex-col gap-1 rounded-xl border px-2.5 py-2 text-left ${
        selected
          ? "border-sidebar-foreground bg-sidebar-accent"
          : "border-sidebar-border bg-sidebar-accent/40 hover:bg-sidebar-accent"
      }`}
      aria-pressed={selected}
      onClick={() => onSelect(ocean)}
    >
      <span className="flex items-center justify-between gap-2 text-sm text-sidebar-foreground">
        <span className="inline-flex items-center gap-2 font-medium">
          <span
            className="size-3 shrink-0 rounded-full"
            style={{ background: OCEAN_FILL[ocean] }}
            aria-hidden
          />
          {OCEAN_LABELS[ocean]}
        </span>
        <span className="shrink-0 whitespace-nowrap text-sidebar-foreground/80">
          {formatOceanArea(facts.areaMillionKm2, units)}
        </span>
      </span>
      <span className="h-2 overflow-hidden rounded-full bg-sidebar-border/70">
        <span
          className="block h-full rounded-full"
          style={{ width, background: OCEAN_FILL[ocean] }}
        />
      </span>
    </button>
  )
}

export function OceansExplorer() {
  const { countries, error } = useCountries()
  const { units } = useUnits()
  const [lakes, setLakes] = useState<LandPolygon[]>([])
  const [oceanView, setOceanView] = useState<OceanView>("five")
  const [selected, setSelected] = useState<OceanId | null>(null)
  const [connectedNote, setConnectedNote] = useState(false)
  const [focusPoint, setFocusPoint] = useState<LatLon | null>(null)
  const [focusNonce, setFocusNonce] = useState(0)

  useEffect(() => {
    let cancelled = false
    fetchLakes()
      .then((next) => {
        if (!cancelled) setLakes(next)
      })
      .catch(() => {
        if (!cancelled) setLakes([])
      })
    return () => {
      cancelled = true
    }
  }, [])

  const facts = selected ? OCEAN_FACTS[selected] : null
  const pressureAtm = facts ? oceanPressureAtm(facts.deepestDepthM) : null
  const pressureElephants = facts
    ? oceanPressureElephantsOnPlate(facts.deepestDepthM)
    : null

  const focusOn = (point: LatLon) => {
    setFocusPoint(point)
    setFocusNonce((nonce) => nonce + 1)
  }

  const selectOcean = (ocean: OceanId) => {
    setOceanView("five")
    setConnectedNote(false)
    if (selected === ocean && oceanView === "five") {
      setSelected(null)
      setFocusPoint(null)
      return
    }
    setSelected(ocean)
    focusOn(OCEAN_FACTS[ocean].focus)
  }

  return (
    <ConceptExplorerLayout
      title="The Oceans"
      sidebarStorageKey={OCEANS_SIDEBAR_STORAGE_KEY}
      visual={
        error ? (
          <p className="p-6 text-white">{error}</p>
        ) : !countries ? (
          <p className="p-6 text-white">Loading Earth...</p>
        ) : (
          <GlobeCanvas
            canvasCursor="pointer"
            hoverPick
            mode="oceans"
            countries={countries}
            oceanView={oceanView}
            highlightOcean={oceanView === "five" ? selected : null}
            markers={
              facts && oceanView === "five"
                ? [
                    {
                      id: `${facts.id}-deepest`,
                      label: facts.deepestName,
                      lat: facts.deepestPoint.lat,
                      lon: facts.deepestPoint.lon,
                      pin: true,
                    },
                  ]
                : []
            }
            focusPoint={focusPoint}
            focusNonce={focusNonce}
            onPick={(point) => {
              if (pointInPolygons(lakes, point.lon, point.lat)) return
              const region = regionAt(countries, point)
              if (region.kind === "continent") return
              if (oceanView === "one") {
                setConnectedNote(true)
                setSelected(null)
                return
              }
              selectOcean(oceanFromLatLon(point.lat, point.lon))
            }}
          />
        )
      }
      sidebar={
        <>
          <h2 className="font-heading text-xl text-sidebar-foreground lg:text-2xl">
            The Oceans
          </h2>
          <div className="space-y-2">
            <p className={BODY_TEXT}>
              An <ConceptKeyword word="ocean" /> is a huge body of salt water.
              Oceans cover about 70% of Earth&apos;s surface.
            </p>
            <p className={BODY_TEXT}>
              All the ocean water is connected. People split it into five oceans
              and gave each one a name. Where there is no coast, the border is
              an <ConceptKeyword word="imaginary line" />.
            </p>
          </div>
          <p className={BODY_TEXT}>
            Click the water or a name to learn about an ocean.
          </p>
          <SegmentedToggle
            value={oceanView}
            onChange={(next) => {
              setOceanView(next)
              setConnectedNote(false)
              if (next === "one") {
                setSelected(null)
                setFocusPoint(null)
              }
            }}
            label="Ocean view"
            options={[
              { value: "one", label: "One ocean" },
              { value: "five", label: "Five oceans" },
            ]}
          />
          <div className="flex flex-col gap-2">
            {OCEAN_SIZE_ORDER.map((ocean) => (
              <OceanSizeRow
                key={ocean}
                ocean={ocean}
                selected={oceanView === "five" && selected === ocean}
                units={units}
                onSelect={selectOcean}
              />
            ))}
          </div>
          {facts && oceanView === "five" ? (
            <div className="space-y-2 rounded-xl border border-sidebar-border bg-sidebar-accent/40 px-2.5 py-2">
              <p className="text-base leading-relaxed text-sidebar-foreground lg:text-lg">
                <span className="font-semibold">
                  {OCEAN_LABELS[facts.id]}.{" "}
                </span>
                {facts.description}
              </p>
              <p className={BODY_TEXT}>
                Area:{" "}
                <MeasurementReading
                  reading={formatOceanArea(facts.areaMillionKm2, units)}
                  detail={readOceanArea(facts.areaMillionKm2, units)}
                />
                . Deepest place: {facts.deepestName},{" "}
                <MeasurementReading
                  reading={formatOceanDepth(facts.deepestDepthM, units)}
                  detail={readOceanDepth(facts.deepestDepthM, units)}
                />
                , in a <ConceptKeyword word="trench" />.
              </p>
              <p className={BODY_TEXT}>
                Coldest water:{" "}
                <MeasurementReading
                  reading={formatOceanTemp(facts.coldestTempC, units)}
                  detail={readOceanTemp(facts.coldestTempC, units)}
                />
                . Warmest water:{" "}
                <MeasurementReading
                  reading={formatOceanTemp(facts.warmestTempC, units)}
                  detail={readOceanTemp(facts.warmestTempC, units)}
                />
                .
              </p>
              {pressureAtm != null && pressureElephants != null ? (
                <p className={BODY_TEXT}>
                  At the deepest place, the water pushes as hard as{" "}
                  <ReadingKeyword
                    variant="inline"
                    popoverContent={
                      <p className="max-w-xs text-sm leading-snug">
                        Pressure is how hard something pushes. At this deepest
                        place, the water pressure is{" "}
                        {formatOceanPressure(pressureAtm)}. That is about{" "}
                        {pressureAtm.toLocaleString("en-US")} times the air
                        pressure at the ocean surface.
                      </p>
                    }
                    popoverContentProps={{
                      side: "bottom",
                      align: "start",
                      className: FACT_POPOVER_CLASS,
                    }}
                  >
                    about {pressureElephants} elephants on a dinner plate
                  </ReadingKeyword>
                  .
                </p>
              ) : null}
              <Button
                type="button"
                size="sm"
                className="cursor-pointer"
                onClick={() => focusOn(facts.deepestPoint)}
              >
                Show deepest point
              </Button>
            </div>
          ) : null}
          {connectedNote && oceanView === "one" ? (
            <p className="text-base leading-relaxed text-sidebar-foreground lg:text-lg">
              This water is part of one connected ocean. People still give the
              five parts different names.
            </p>
          ) : null}
          <Button asChild className="cursor-pointer self-start">
            <Link to="/lessons/oceans" search={LESSON_DEFAULT_LINK_SEARCH}>
              Open the lesson
            </Link>
          </Button>
        </>
      }
    />
  )
}
