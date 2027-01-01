import { useEffect, useRef, useState } from "react"
import { getRouteApi } from "@tanstack/react-router"

import { CoordinateHuntSheet } from "@/components/teachers/coordinate-hunt-sheet"
import {
  PageSizeField,
  usePageSize,
} from "@/components/teachers/page-size-field"
import { PrintPortal } from "@/components/teachers/print-portal"
import { SidebarField } from "@/components/teachers/sidebar-field"
import { useEarthMapData } from "@/components/teachers/use-earth-map-data"
import { ConceptExplorerLayout } from "@/components/lesson/concept-explorer-layout"
import { SegmentedToggle } from "@/components/lesson/segmented-toggle"
import { Button } from "@/components/ui/button"
import { createWorksheetPuzzleGenerator } from "@/lib/teachers/worksheet-puzzle-client"
import {
  randomCoordinateHuntSeed,
  type CoordinateHuntSheet as HuntSheet,
  type HuntMode,
} from "@/lib/teachers/coordinate-hunt"

const routeApi = getRouteApi("/_app/teachers/worksheets/coordinate-hunt/")

function huntKey(seed: number, mode: HuntMode) {
  return `${seed}:${mode}`
}

export function CoordinateHuntActivity() {
  const { seed } = routeApi.useSearch()
  const navigate = routeApi.useNavigate()
  const {
    preset,
    setPreset,
    customWidth,
    setCustomWidth,
    customHeight,
    setCustomHeight,
    customError,
    page,
  } = usePageSize()
  const [mode, setMode] = useState<HuntMode>("mix")
  const [answerKey, setAnswerKey] = useState(false)
  const [reload, setReload] = useState(0)
  const load = useEarthMapData(reload)
  const [hunt, setHunt] = useState<HuntSheet | null>(null)
  const [readyKey, setReadyKey] = useState<string | null>(null)
  const [generating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState(false)
  const generatorRef = useRef<ReturnType<
    typeof createWorksheetPuzzleGenerator
  > | null>(null)

  useEffect(() => {
    if (seed != null) return
    void navigate({
      search: { seed: randomCoordinateHuntSeed() },
      replace: true,
    })
  }, [navigate, seed])

  useEffect(() => {
    const generator = createWorksheetPuzzleGenerator()
    generatorRef.current = generator
    return () => {
      generator.dispose()
      generatorRef.current = null
    }
  }, [])

  useEffect(() => {
    if (load.status !== "ready") return
    generatorRef.current?.setData({
      land: load.land,
      lakes: load.lakes,
      countries: load.countries,
    })
  }, [load])

  useEffect(() => {
    const generator = generatorRef.current
    if (!generator || load.status !== "ready" || seed == null) return
    const key = huntKey(seed, mode)
    let cancelled = false
    setGenerating(true)
    setGenerateError(false)
    generator
      .generateHunt(seed, mode)
      .then((sheet) => {
        if (cancelled) return
        setHunt(sheet)
        setReadyKey(key)
        setGenerating(false)
      })
      .catch(() => {
        if (cancelled) return
        setGenerateError(true)
        setGenerating(false)
      })
    return () => {
      cancelled = true
    }
  }, [load, mode, seed])

  const currentKey = seed != null ? huntKey(seed, mode) : null
  const huntMatches = hunt != null && readyKey === currentKey
  const canPrint =
    load.status === "ready" &&
    page != null &&
    !customError &&
    huntMatches &&
    !generating

  const sidebar = (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-heading text-lg font-semibold">Coordinate hunt</h2>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Print a 10° grid. Students plot coordinates, read pins, or do both.
          Shuffle makes a new sheet. The sheet number reprints the same hunt.
        </p>
      </div>
      <PageSizeField
        preset={preset}
        onPresetChange={setPreset}
        customWidth={customWidth}
        onCustomWidthChange={setCustomWidth}
        customHeight={customHeight}
        onCustomHeightChange={setCustomHeight}
        customError={customError}
      />
      <SidebarField
        title="Task"
        description="Plot gives coordinates to mark. Read gives pins to name. Mix uses both."
      >
        <SegmentedToggle
          label="Task"
          value={mode}
          onChange={setMode}
          disabled={generating}
          options={[
            { value: "mix", label: "Mix" },
            { value: "plot", label: "Plot" },
            { value: "read", label: "Read" },
          ]}
        />
      </SidebarField>
      <SidebarField
        title="Sheet"
        description={
          generating
            ? "Making a new sheet…"
            : seed != null
              ? `This sheet is #${seed}. Shuffle picks a new set of points.`
              : "Choosing a sheet…"
        }
      >
        <Button
          type="button"
          variant="secondary"
          disabled={generating || seed == null}
          onClick={() => {
            if (generating || seed == null) return
            void navigate({ search: { seed: randomCoordinateHuntSeed() } })
          }}
        >
          Shuffle
        </Button>
      </SidebarField>
      <SidebarField
        title="Answer key"
        description="Off prints the student sheet. On also prints a second page with every mark, coordinate, and place filled in."
      >
        <SegmentedToggle
          label="Answer key"
          value={answerKey ? "on" : "off"}
          onChange={(value) => setAnswerKey(value === "on")}
          options={[
            { value: "off", label: "Off" },
            { value: "on", label: "On" },
          ]}
        />
      </SidebarField>
      <Button
        type="button"
        disabled={!canPrint}
        onClick={() => {
          if (canPrint) window.print()
        }}
      >
        Print
      </Button>
    </div>
  )

  const visual =
    load.status === "loading" || seed == null ? (
      <p className="p-6 text-sm text-white">Loading the map…</p>
    ) : load.status === "error" ? (
      <div className="flex flex-col items-start gap-3 p-6 text-white">
        <p>Could not load Earth.</p>
        <Button type="button" onClick={() => setReload((value) => value + 1)}>
          Retry
        </Button>
      </div>
    ) : generateError && !hunt ? (
      <div className="flex flex-col items-start gap-3 p-6 text-white">
        <p>Could not make this sheet.</p>
        <Button
          type="button"
          onClick={() => {
            setGenerateError(false)
            setReload((value) => value + 1)
          }}
        >
          Retry
        </Button>
      </div>
    ) : hunt && page ? (
      <div className="flex h-full items-center justify-center overflow-auto p-4">
        <div className="w-full max-w-5xl bg-white shadow-lg">
          {generating ? (
            <p className="px-4 pt-3 text-sm text-neutral-600">
              Making a new sheet…
            </p>
          ) : null}
          <CoordinateHuntSheet
            page={page}
            land={load.land}
            lakes={load.lakes}
            hunt={hunt}
            preview
          />
        </div>
      </div>
    ) : (
      <p className="p-6 text-sm text-white">
        {generating ? "Making a new sheet…" : "Choose a valid page size."}
      </p>
    )

  return (
    <>
      <ConceptExplorerLayout
        title="Coordinate hunt"
        sidebar={sidebar}
        visual={visual}
        sidebarStorageKey="earthy.sidebar.coordinate-hunt"
      />
      {canPrint && hunt && page && load.status === "ready" ? (
        <PrintPortal page={page}>
          <CoordinateHuntSheet
            page={page}
            land={load.land}
            lakes={load.lakes}
            hunt={hunt}
          />
          {answerKey ? (
            <CoordinateHuntSheet
              page={page}
              land={load.land}
              lakes={load.lakes}
              hunt={hunt}
              answerKey
            />
          ) : null}
        </PrintPortal>
      ) : null}
    </>
  )
}
