import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import {
  nearLatitude,
  nearLongitude,
  wrapLongitude,
} from "@/lib/earth/geo-math"
import { globeHalfMarks, halfTintColors } from "@/lib/earth/half-marks"
import {
  EQUATOR_PRIME_MERIDIAN_GLOBE,
  EQUATOR_PRIME_MERIDIAN_STEPS,
  EQUATOR_PRIME_MERIDIAN_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/equator-prime-meridian-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

const LINE_CLICK_TOLERANCE = 10

export const Route = createFileRoute("/_app/lessons/equator-prime-meridian/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, EQUATOR_PRIME_MERIDIAN_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/equator-prime-meridian",
    EQUATOR_PRIME_MERIDIAN_WIZARD_STEP_COUNT
  ),
  errorComponent: EquatorPrimeMeridianLessonRouteError,
  component: EquatorPrimeMeridianLessonPage,
})

function EquatorPrimeMeridianLessonRouteError(props: ErrorComponentProps) {
  return (
    <LessonRouteError title="The Equator and the Prime Meridian" {...props} />
  )
}

function EquatorPrimeMeridianLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const finish = lessonFinishLinks("/lessons/equator-prime-meridian")

  return (
    <LessonPage
      title="The Equator and the Prime Meridian"
      steps={EQUATOR_PRIME_MERIDIAN_STEPS}
      finish={finish}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => {
        const view =
          EQUATOR_PRIME_MERIDIAN_GLOBE[step.id] ??
          EQUATOR_PRIME_MERIDIAN_GLOBE[1]!
        return (
          <GlobeCanvas
            showEquator={view.showEquator}
            showPrimeMeridian={view.showPrimeMeridian}
            showAntimeridian={view.showAntimeridian}
            showLegend={view.showLegend}
            selectedLine={view.selectedLine}
            tintHemispheres={view.tintHemispheres}
            hemisphereTint={
              view.halfMarks ? halfTintColors(view.halfMarks) : null
            }
            hemisphereTintOpacity={view.halfMarks ? 0.42 : 0.26}
            halfMarks={view.halfMarks ? globeHalfMarks(view.halfMarks) : []}
            showHemisphereLabels={false}
            canvasCursor={step.task.type === "click" ? "pointer" : "auto"}
            onPick={(point) => {
              if (step.task.type !== "click") return
              if (
                step.task.target === "equator" &&
                nearLatitude(point.lat, 0, LINE_CLICK_TOLERANCE)
              ) {
                progress.markFound("equator")
                return
              }
              if (
                step.task.target === "prime-meridian" &&
                nearLongitude(point.lon, 0, LINE_CLICK_TOLERANCE)
              ) {
                progress.markFound("prime-meridian")
                return
              }
              if (step.task.target === "bottom" && point.lat < 0) {
                progress.markFound("bottom")
                return
              }
              if (step.task.target === "left" && wrapLongitude(point.lon) < 0) {
                progress.markFound("left")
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
