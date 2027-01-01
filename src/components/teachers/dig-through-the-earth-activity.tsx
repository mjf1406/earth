import { useEffect, useRef, useState } from "react"
import { getRouteApi } from "@tanstack/react-router"

import { DigThroughTheEarthSheet } from "@/components/teachers/dig-through-the-earth-sheet"
import { SidebarField } from "@/components/teachers/sidebar-field"
import {
  useWorksheetActivityState,
  WorksheetActivityShell,
} from "@/components/teachers/worksheet-activity-shell"
import { Button } from "@/components/ui/button"
import type { DigThroughSheet } from "@/lib/teachers/dig-through-the-earth"
import {
  parseWorksheetSeed,
  randomWorksheetSeed,
} from "@/lib/teachers/seeded-random"
import { createWorksheetPuzzleGenerator } from "@/lib/teachers/worksheet-puzzle-client"

const routeApi = getRouteApi("/_app/teachers/worksheets/dig-through-the-earth/")

export function DigThroughTheEarthActivity() {
  const { seed } = routeApi.useSearch()
  const navigate = routeApi.useNavigate()
  const state = useWorksheetActivityState()
  const [sheet, setSheet] = useState<DigThroughSheet | null>(null)
  const [readySeed, setReadySeed] = useState<number | null>(null)
  const [generating, setGenerating] = useState(false)
  const [generateError, setGenerateError] = useState(false)
  const generatorRef = useRef<ReturnType<
    typeof createWorksheetPuzzleGenerator
  > | null>(null)

  useEffect(() => {
    if (seed != null) return
    void navigate({
      search: { seed: randomWorksheetSeed() },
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
    if (state.load.status !== "ready") return
    generatorRef.current?.setData({
      land: state.load.land,
      lakes: state.load.lakes,
      countries: state.load.countries,
    })
  }, [state.load])

  useEffect(() => {
    const generator = generatorRef.current
    if (!generator || state.load.status !== "ready" || seed == null) return
    let cancelled = false
    setGenerating(true)
    setGenerateError(false)
    generator
      .generateDig(seed)
      .then((next) => {
        if (cancelled) return
        setSheet(next)
        setReadySeed(seed)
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
  }, [seed, state.load])

  const sheetMatches = sheet != null && readySeed === seed
  const canPrint =
    state.load.status === "ready" &&
    state.page != null &&
    !state.customError &&
    sheetMatches &&
    !generating

  const preview =
    generateError && !sheet ? (
      <div className="flex flex-col items-start gap-3 p-6 text-neutral-800">
        <p>Could not make this sheet.</p>
        <Button
          type="button"
          onClick={() => {
            setGenerateError(false)
            state.setReload((value) => value + 1)
          }}
        >
          Retry
        </Button>
      </div>
    ) : sheet && state.page && state.load.status === "ready" ? (
      <DigThroughTheEarthSheet
        page={state.page}
        land={state.load.land}
        lakes={state.load.lakes}
        sheet={sheet}
        preview
      />
    ) : null

  return (
    <WorksheetActivityShell
      title="Dig through the Earth"
      heading="Dig through the Earth"
      description="Find the point on the opposite side of Earth. Shuffle makes a new sheet. The sheet number reprints the same starts."
      sidebarStorageKey="earthy.sidebar.dig-through-the-earth"
      pageSize={state}
      answerKey={state.answerKey}
      onAnswerKeyChange={state.setAnswerKey}
      answerKeyDescription="Off prints the student sheet. On also prints a second page with every opposite point plotted and named."
      extraControls={
        <SidebarField
          title="Sheet"
          description={
            generating
              ? "Making a new sheet…"
              : seed != null
                ? `This sheet is #${seed}. Shuffle picks a new set of starting points.`
                : "Choosing a sheet…"
          }
        >
          <Button
            type="button"
            variant="secondary"
            disabled={generating || seed == null}
            onClick={() => {
              if (generating || seed == null) return
              void navigate({ search: { seed: randomWorksheetSeed() } })
            }}
          >
            Shuffle
          </Button>
        </SidebarField>
      }
      load={state.load}
      onRetry={() => state.setReload((value) => value + 1)}
      page={state.page}
      customError={state.customError}
      canPrint={canPrint}
      preview={preview}
      busyLabel={generating ? "Making a new sheet…" : undefined}
      print={
        canPrint && sheet && state.page && state.load.status === "ready" ? (
          <>
            <DigThroughTheEarthSheet
              page={state.page}
              land={state.load.land}
              lakes={state.load.lakes}
              sheet={sheet}
            />
            {state.answerKey ? (
              <DigThroughTheEarthSheet
                page={state.page}
                land={state.load.land}
                lakes={state.load.lakes}
                sheet={sheet}
                answerKey
              />
            ) : null}
          </>
        ) : null
      }
    />
  )
}

export function parseDigThroughSeed(value: unknown): number | undefined {
  return parseWorksheetSeed(value)
}
