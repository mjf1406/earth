import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"
import { useState } from "react"

import { PlateCanvas } from "@/components/earth/plate-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import { PlateDiagram } from "@/components/lesson/plate-diagram"
import { usePlateData } from "@/hooks/use-plate-data"
import {
  PLATE_SCREEN,
  PLATE_STEPS,
  TECTONIC_PLATES_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/tectonic-plates-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"
import {
  atlanticRidgeNear,
  nearestBoundary,
  plateAt,
} from "@/lib/earth/plates/pick"
import type { LatLon } from "@/lib/earth/geo-math"
import type { BoundaryKind } from "@/lib/earth/plates/types"

export const Route = createFileRoute("/_app/discoveries/tectonic-plates/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, TECTONIC_PLATES_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/discoveries/tectonic-plates",
    TECTONIC_PLATES_WIZARD_STEP_COUNT
  ),
  errorComponent: TectonicPlatesLessonRouteError,
  component: TectonicPlatesLessonPage,
})

function TectonicPlatesLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Tectonic Plates" {...props} />
}

function TectonicPlatesLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { data } = usePlateData()
  const finish = lessonFinishLinks("/discoveries/tectonic-plates")
  // The latest spot clicked on each kind of boundary.
  const [pins, setPins] = useState<Partial<Record<BoundaryKind, LatLon>>>({})

  return (
    <LessonPage
      title="Tectonic Plates"
      steps={PLATE_STEPS}
      finish={finish}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => {
        const screen = PLATE_SCREEN[step.id] ?? PLATE_SCREEN[1]!
        if (screen.visual === "diagram") {
          return <PlateDiagram kind={screen.diagram} />
        }
        const clicking =
          step.task.type === "click" ||
          step.task.type === "click-all" ||
          step.task.type === "click-order"
        const pickingBoundaries =
          step.task.type === "click-all" && step.task.targets.includes("apart")
        const foundPlates = pickingBoundaries
          ? []
          : progress.found.filter((id) => id !== "atlantic-ridge")
        const foundBoundaries = pickingBoundaries
          ? progress.found.filter(
              (id): id is BoundaryKind =>
                id === "apart" || id === "together" || id === "slide"
            )
          : []
        const clickTarget = step.task.type === "click" ? step.task.target : null
        return (
          <PlateCanvas
            showFills={screen.showFills}
            showNames={screen.showNames}
            showBoundaries={screen.showBoundaries}
            showEarthquakes={screen.showEarthquakes}
            showVolcanoes={screen.showVolcanoes}
            foundPlates={foundPlates}
            highlightPlate={
              progress.taskDone &&
              clickTarget &&
              clickTarget !== "atlantic-ridge"
                ? clickTarget
                : screen.highlightPlate
            }
            foundBoundaries={foundBoundaries}
            highlightBoundary={
              progress.taskDone && clickTarget === "atlantic-ridge"
                ? "apart"
                : screen.highlightBoundary
            }
            canvasCursor={clicking ? "pointer" : "auto"}
            focusPoint={screen.focusPoint}
            pins={foundBoundaries.flatMap((kind) => {
              const spot = pins[kind]
              return spot ? [{ kind, ...spot }] : []
            })}
            onPick={(point) => {
              if (!data) return
              if (step.task.type === "click") {
                if (step.task.target === "atlantic-ridge") {
                  if (atlanticRidgeNear(data.boundaries, point)) {
                    progress.markFound("atlantic-ridge")
                    return
                  }
                  progress.markWrong()
                  return
                }
                const plate = plateAt(data.plates, point)
                if (plate?.id === step.task.target) {
                  progress.markFound(plate.id)
                  return
                }
                progress.markWrong()
                return
              }
              if (step.task.type !== "click-all") return
              if (pickingBoundaries) {
                const hit = nearestBoundary(data.boundaries, point)
                if (!hit) {
                  progress.markWrong()
                  return
                }
                const { kind } = hit
                setPins((current) => ({ ...current, [kind]: hit.point }))
                if (progress.found.includes(kind)) return
                if (step.task.targets.includes(kind)) {
                  progress.markFound(kind)
                  return
                }
                progress.markWrong()
                return
              }
              const plate = plateAt(data.plates, point)
              if (!plate) {
                progress.markWrong()
                return
              }
              if (progress.found.includes(plate.id)) return
              if (step.task.targets.includes(plate.id)) {
                progress.markFound(plate.id)
                return
              }
              progress.markWrong()
            }}
          />
        )
      }}
    />
  )
}
