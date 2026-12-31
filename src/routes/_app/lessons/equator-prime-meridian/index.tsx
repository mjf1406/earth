import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import {
  GRID_STEPS,
  GRID_TARGET,
  GRID_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/grid-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"
import { nearLatLon, nearLatitude, nearLongitude } from "@/lib/earth/geo-math"

export const Route = createFileRoute("/_app/lessons/equator-prime-meridian/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, GRID_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/equator-prime-meridian",
    GRID_WIZARD_STEP_COUNT
  ),
  errorComponent: EquatorPrimeMeridianLessonRouteError,
  component: EquatorPrimeMeridianLessonPage,
})

function EquatorPrimeMeridianLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Equator and prime meridian" {...props} />
}

function EquatorPrimeMeridianLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()

  return (
    <LessonPage
      title="Equator and prime meridian"
      steps={GRID_STEPS}
      finishTo="/concepts/imaginary-lines"
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => (
        <GlobeCanvas
          mode={step.id >= 5 ? "grid" : "plain"}
          showEquator={step.id >= 2}
          showPrimeMeridian={step.id >= 4}
          showGrid={step.id >= 5}
          showLegend={step.id >= 2}
          canvasCursor={step.task.type === "click" ? "pointer" : "auto"}
          markers={
            step.id >= 7
              ? [{ id: "origin", label: "0°, 0°", ...GRID_TARGET }]
              : []
          }
          onSpin={() => {
            if (step.task.type === "spin") progress.markDone()
          }}
          onPick={(point) => {
            if (step.task.type !== "click") return
            if (
              step.task.target === "equator" &&
              nearLatitude(point.lat, 0, 10)
            ) {
              progress.markFound("equator")
              return
            }
            if (
              step.task.target === "prime-meridian" &&
              nearLongitude(point.lon, 0, 10)
            ) {
              progress.markFound("prime-meridian")
              return
            }
            if (
              step.task.target === "origin" &&
              nearLatLon(point, GRID_TARGET, 12)
            ) {
              progress.markFound("origin")
              return
            }
            progress.markWrong()
          }}
        />
      )}
    />
  )
}
