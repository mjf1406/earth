import { Link } from "@tanstack/react-router"
import { useMemo, useState } from "react"

import { PlateCanvas } from "@/components/earth/plate-canvas"
import {
  ConceptExplorerLayout,
  ConceptKeyword,
} from "@/components/lesson/concept-explorer-layout"
import { PlateDiagram } from "@/components/lesson/plate-diagram"
import { Button } from "@/components/ui/button"
import { usePlateData } from "@/hooks/use-plate-data"
import { useSeafloorAge } from "@/hooks/use-seafloor-age"
import type { LatLon } from "@/lib/earth/geo-math"
import type { PlateDiagramKind } from "@/lib/earth/lessons/plate-screen"
import type { PlatesSandboxView } from "@/lib/earth/lessons/sequence"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"
import { nearestBoundary, plateAt } from "@/lib/earth/plates/pick"
import { volcanoNear } from "@/lib/earth/plates/lesson-pick"
import { seafloorAgeAt } from "@/lib/earth/plates/seafloor-age"
import { BOUNDARY_LABELS } from "@/lib/earth/plates/types"

const BODY_TEXT =
  "text-base leading-relaxed text-sidebar-foreground/85 lg:text-lg"

const SIDEBAR_STORAGE_KEY = "earthy.sidebar.left.tectonic-plates"

const VIEW_DEFAULTS: Record<
  PlatesSandboxView,
  {
    fills: boolean
    names: boolean
    boundaries: boolean
    age: boolean
    earthquakes: boolean
    volcanoes: boolean
    diagram: PlateDiagramKind | null
  }
> = {
  layers: {
    fills: true,
    names: true,
    boundaries: true,
    age: false,
    earthquakes: false,
    volcanoes: false,
    diagram: "layers",
  },
  seafloor: {
    fills: false,
    names: false,
    boundaries: true,
    age: true,
    earthquakes: false,
    volcanoes: false,
    diagram: null,
  },
  plates: {
    fills: true,
    names: true,
    boundaries: true,
    age: false,
    earthquakes: false,
    volcanoes: false,
    diagram: null,
  },
  earthquakes: {
    fills: true,
    names: false,
    boundaries: true,
    age: false,
    earthquakes: true,
    volcanoes: false,
    diagram: null,
  },
  volcanoes: {
    fills: true,
    names: false,
    boundaries: true,
    age: false,
    earthquakes: false,
    volcanoes: true,
    diagram: null,
  },
  mountains: {
    fills: false,
    names: false,
    boundaries: true,
    age: false,
    earthquakes: false,
    volcanoes: false,
    diagram: null,
  },
}

const DIAGRAMS: Array<{ kind: PlateDiagramKind; label: string }> = [
  { kind: "layers", label: "Earth's layers" },
  { kind: "apart", label: "Plates moving apart" },
  { kind: "dive", label: "An ocean plate diving" },
  { kind: "collide", label: "Continents colliding" },
  { kind: "slide", label: "Plates sliding past" },
  { kind: "meet", label: "A boundary from above" },
  { kind: "hotspot", label: "A hotspot chain" },
]

function Toggle({
  label,
  pressed,
  onPressed,
}: {
  label: string
  pressed: boolean
  onPressed: (next: boolean) => void
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={`rounded-xl border px-2.5 py-2 text-left text-sm ${
        pressed
          ? "border-sidebar-foreground bg-sidebar-accent"
          : "border-sidebar-border bg-sidebar-accent/40 hover:bg-sidebar-accent"
      }`}
      onClick={() => onPressed(!pressed)}
    >
      {label}
    </button>
  )
}

export function PlatesExplorer({
  view = "plates",
}: {
  view?: PlatesSandboxView
}) {
  const defaults = VIEW_DEFAULTS[view]
  const { data } = usePlateData()
  const { grid } = useSeafloorAge()
  const [fills, setFills] = useState(defaults.fills)
  const [names, setNames] = useState(defaults.names)
  const [boundaries, setBoundaries] = useState(defaults.boundaries)
  const [age, setAge] = useState(defaults.age)
  const [earthquakes, setEarthquakes] = useState(defaults.earthquakes)
  const [volcanoes, setVolcanoes] = useState(defaults.volcanoes)
  const [diagram, setDiagram] = useState<PlateDiagramKind | null>(
    defaults.diagram
  )
  const [picked, setPicked] = useState<LatLon | null>(null)

  const info = useMemo(() => {
    if (!picked || !data) return null
    const plate = plateAt(data.plates, picked)
    const boundary = nearestBoundary(data.boundaries, picked)
    const floorAge = grid ? seafloorAgeAt(grid, picked.lat, picked.lon) : null
    const volcano = volcanoes ? volcanoNear(picked) : null
    return { plate, boundary, floorAge, volcano }
  }, [data, grid, picked, volcanoes])

  return (
    <ConceptExplorerLayout
      title="Tectonic Plates"
      sidebarStorageKey={SIDEBAR_STORAGE_KEY}
      visual={
        diagram ? (
          <PlateDiagram kind={diagram} />
        ) : (
          <PlateCanvas
            showFills={fills}
            showNames={names}
            showBoundaries={boundaries}
            showEarthquakes={earthquakes}
            showVolcanoes={volcanoes}
            showSeafloorAge={age}
            highlightVolcano={info?.volcano?.name ?? null}
            canvasCursor="pointer"
            onPick={setPicked}
          />
        )
      }
      sidebar={
        <>
          <h2 className="font-heading text-xl text-sidebar-foreground lg:text-2xl">
            Tectonic Plates
          </h2>
          <div className="space-y-2">
            <p className={BODY_TEXT}>
              Earth&apos;s outer shell is cracked into{" "}
              <ConceptKeyword word="tectonic plate" />
              s. Turn layers on, click the globe, and open a cross-section to
              see how plates meet.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Toggle label="Plate colors" pressed={fills} onPressed={setFills} />
            <Toggle label="Plate names" pressed={names} onPressed={setNames} />
            <Toggle
              label="Boundaries"
              pressed={boundaries}
              onPressed={setBoundaries}
            />
            <Toggle label="Floor age" pressed={age} onPressed={setAge} />
            <Toggle
              label="Earthquakes"
              pressed={earthquakes}
              onPressed={setEarthquakes}
            />
            <Toggle
              label="Volcanoes"
              pressed={volcanoes}
              onPressed={setVolcanoes}
            />
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-semibold tracking-wide text-sidebar-foreground/80">
              Cross-sections
            </h3>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                className={`rounded-xl border px-2.5 py-2 text-left text-sm ${
                  diagram == null
                    ? "border-sidebar-foreground bg-sidebar-accent"
                    : "border-sidebar-border bg-sidebar-accent/40 hover:bg-sidebar-accent"
                }`}
                onClick={() => setDiagram(null)}
              >
                Globe
              </button>
              {DIAGRAMS.map((item) => (
                <button
                  key={item.kind}
                  type="button"
                  className={`rounded-xl border px-2.5 py-2 text-left text-sm ${
                    diagram === item.kind
                      ? "border-sidebar-foreground bg-sidebar-accent"
                      : "border-sidebar-border bg-sidebar-accent/40 hover:bg-sidebar-accent"
                  }`}
                  onClick={() => setDiagram(item.kind)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2 rounded-xl border border-sidebar-border bg-sidebar-accent/40 px-2.5 py-2">
            <h3 className="font-semibold text-sidebar-foreground">
              Click the globe
            </h3>
            {info ? (
              <div className="space-y-2">
                <ul className={`${BODY_TEXT} space-y-1`}>
                  <li>
                    Plate: {info.plate ? info.plate.name : "No plate found"}
                  </li>
                  <li>
                    Nearby edge:{" "}
                    {info.boundary
                      ? BOUNDARY_LABELS[info.boundary.kind]
                      : "None nearby"}
                  </li>
                  <li>
                    Ocean floor age:{" "}
                    {info.floorAge == null
                      ? "No ocean-floor age here"
                      : `${info.floorAge} million years`}
                  </li>
                  {volcanoes && !info.volcano ? (
                    <li>Volcano: None nearby</li>
                  ) : null}
                </ul>
                {info.volcano ? (
                  <div className="space-y-1 rounded-lg border border-sidebar-border bg-sidebar px-2 py-2">
                    <p className="text-base leading-relaxed text-sidebar-foreground lg:text-lg">
                      <span className="font-semibold">
                        {info.volcano.name}.{" "}
                      </span>
                      {info.volcano.place}.
                    </p>
                    <p className={BODY_TEXT}>{info.volcano.info}</p>
                  </div>
                ) : null}
              </div>
            ) : (
              <p className={BODY_TEXT}>
                {volcanoes
                  ? "Click a place to see its plate, nearby edge, and ocean-floor age. Click a volcano triangle to learn about that volcano."
                  : "Click a place to see its plate, nearby edge, and ocean-floor age."}
              </p>
            )}
          </div>
          <Button asChild className="cursor-pointer self-start">
            <Link
              to="/lessons/tectonic-plates"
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
