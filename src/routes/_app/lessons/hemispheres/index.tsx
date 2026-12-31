import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import { hemispheresFor, type HemisphereId } from "@/lib/earth/geo-math"
import {
  HEMISPHERE_STEPS,
  HEMISPHERES_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/hemispheres-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/hemispheres/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, HEMISPHERES_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/hemispheres",
    HEMISPHERES_WIZARD_STEP_COUNT
  ),
  errorComponent: HemispheresLessonRouteError,
  component: HemispheresLessonPage,
})

function HemispheresLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Four hemispheres" {...props} />
}

function highlightForStep(stepId: number): HemisphereId | null {
  if (stepId === 2) return "north"
  if (stepId === 3) return "south"
  if (stepId === 4) return "east"
  if (stepId === 5) return "west"
  return null
}

function HemispheresLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <LessonPage
      title="Four hemispheres"
      steps={HEMISPHERE_STEPS}
      finishTo="/concepts/hemispheres"
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => (
        <GlobeCanvas
          canvasCursor={step.task.type === "click" ? "pointer" : "auto"}
          showEquator
          showPrimeMeridian
          highlightHemisphere={highlightForStep(step.id)}
          markers={
            step.id === 6
              ? [{ id: "us", label: "United States", lat: 39, lon: -98 }]
              : step.id === 7
                ? [{ id: "au", label: "Australia", lat: -25, lon: 134 }]
                : []
          }
          onPick={(point) => {
            if (step.task.type !== "click") return
            const halves = hemispheresFor(point.lat, point.lon)
            if (halves.includes(step.task.target as HemisphereId)) {
              progress.markFound(step.task.target)
              return
            }
            progress.markWrong()
          }}
        />
      )}
    />
  )
}
