import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import { globeHalfMarks, halfTintColors } from "@/lib/earth/half-marks"
import {
  HEMISPHERE_STEPS,
  HEMISPHERES_GLOBE,
  HEMISPHERES_WIZARD_STEP_COUNT,
  hemisphereClickTarget,
} from "@/lib/earth/lessons/hemispheres-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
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
  return <LessonRouteError title="The Four Hemispheres" {...props} />
}

function HemispheresLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const finish = lessonFinishLinks("/lessons/hemispheres")

  return (
    <LessonPage
      title="The Four Hemispheres"
      steps={HEMISPHERE_STEPS}
      finish={finish}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => {
        const view = HEMISPHERES_GLOBE[step.id] ?? HEMISPHERES_GLOBE[1]!
        return (
          <GlobeCanvas
            showEquator={view.showEquator}
            showPrimeMeridian={view.showPrimeMeridian}
            showAntimeridian={view.showAntimeridian}
            selectedLine={view.selectedLine}
            focusPoint={view.focusPoint}
            focusNonce={step.id}
            tintHemispheres={view.tintHemispheres}
            hemisphereTint={
              view.halfMarks ? halfTintColors(view.halfMarks) : null
            }
            hemisphereTintOpacity={view.halfMarks ? 0.42 : 0.26}
            halfMarks={view.halfMarks ? globeHalfMarks(view.halfMarks) : []}
            showHemisphereLabels={false}
            markers={view.markers}
            canvasCursor={step.task.type === "click" ? "pointer" : "auto"}
            onPick={(point) => {
              if (step.task.type !== "click") return
              if (hemisphereClickTarget(step.task.target, point)) {
                progress.markFound(step.task.target)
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
