import { useState } from "react"

import { PlateCanvas } from "@/components/earth/plate-canvas"
import { PlateDiagram } from "@/components/lesson/plate-diagram"
import type { LessonProgress } from "@/components/lesson/lesson-page"
import { usePlateData } from "@/hooks/use-plate-data"
import { useSeafloorAge } from "@/hooks/use-seafloor-age"
import type { LatLon } from "@/lib/earth/geo-math"
import type { PlateScreen } from "@/lib/earth/lessons/plate-screen"
import type { LessonStep } from "@/lib/earth/lessons/types"
import {
  lessonBoundaryHit,
  lessonClickMatches,
} from "@/lib/earth/plates/lesson-pick"
import { plateAt } from "@/lib/earth/plates/pick"
import type { BoundaryKind } from "@/lib/earth/plates/types"

const BOUNDARY_TARGETS = new Set(["apart", "together", "slide"])

export function PlateLessonVisual({
  screen,
  step,
  progress,
}: {
  screen: PlateScreen
  step: LessonStep
  progress: LessonProgress
}) {
  const { data } = usePlateData()
  const { grid } = useSeafloorAge()
  const [pins, setPins] = useState<Partial<Record<BoundaryKind, LatLon>>>({})

  if (screen.visual === "diagram") {
    return <PlateDiagram kind={screen.diagram} />
  }

  const clicking =
    step.task.type === "click" ||
    step.task.type === "click-all" ||
    step.task.type === "click-order"
  const pickingBoundaries =
    step.task.type === "click-all" &&
    step.task.targets.every((target) => BOUNDARY_TARGETS.has(target))
  const foundPlates = pickingBoundaries
    ? []
    : progress.found.filter((id) => !BOUNDARY_TARGETS.has(id))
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
      showSeafloorAge={screen.showSeafloorAge}
      foundPlates={foundPlates}
      highlightPlate={
        progress.taskDone &&
        clickTarget &&
        data?.plates.some((plate) => plate.id === clickTarget)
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
      markers={screen.markers}
      pins={foundBoundaries.flatMap((kind) => {
        const spot = pins[kind]
        return spot ? [{ kind, ...spot }] : []
      })}
      onPick={(point) => {
        if (!data) return
        const pickData = {
          plates: data.plates,
          boundaries: data.boundaries,
          seafloorAge: grid,
        }
        if (step.task.type === "click") {
          if (lessonClickMatches(step.task.target, point, pickData)) {
            progress.markFound(step.task.target)
            return
          }
          progress.markWrong()
          return
        }
        if (step.task.type !== "click-all") return
        if (pickingBoundaries) {
          const hit = lessonBoundaryHit(point, pickData)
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
        const placeHit = step.task.targets.find((target) =>
          lessonClickMatches(target, point, pickData)
        )
        const foundId = placeHit ?? plate?.id
        if (!foundId) {
          progress.markWrong()
          return
        }
        if (progress.found.includes(foundId)) return
        if (step.task.targets.includes(foundId)) {
          progress.markFound(foundId)
          return
        }
        progress.markWrong()
      }}
    />
  )
}
