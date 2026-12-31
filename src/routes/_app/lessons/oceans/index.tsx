import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import { useCountries } from "@/hooks/use-countries"
import { regionAt } from "@/lib/earth/countries"
import { type OceanId } from "@/lib/earth/geo-math"
import { oceanFromLatLon } from "@/lib/earth/oceans"
import {
  OCEAN_STEPS,
  OCEANS_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/oceans-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/oceans/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, OCEANS_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/oceans",
    OCEANS_WIZARD_STEP_COUNT
  ),
  errorComponent: OceansLessonRouteError,
  component: OceansLessonPage,
})

function OceansLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Oceans" {...props} />
}

function highlightOcean(stepId: number): OceanId | null {
  if (stepId === 2) return "pacific"
  if (stepId === 3) return "atlantic"
  if (stepId === 4) return "indian"
  if (stepId === 5) return "southern"
  if (stepId === 6) return "arctic"
  return null
}

function OceansLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { countries, error } = useCountries()

  return (
    <LessonPage
      title="Oceans"
      steps={OCEAN_STEPS}
      finishTo="/concepts/oceans"
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => {
        if (error) return <p className="p-6 text-white">{error}</p>
        if (!countries) {
          return <p className="p-6 text-white">Loading Earth...</p>
        }
        return (
          <GlobeCanvas
            canvasCursor={
              step.task.type === "click" || step.task.type === "click-all"
                ? "pointer"
                : "auto"
            }
            mode="oceans"
            countries={countries}
            highlightOcean={highlightOcean(step.id)}
            foundOceans={progress.found as OceanId[]}
            onPick={(point) => {
              if (
                step.task.type !== "click" &&
                step.task.type !== "click-all"
              ) {
                return
              }
              const region = regionAt(countries, point)
              const ocean =
                region.kind === "ocean"
                  ? region.id
                  : oceanFromLatLon(point.lat, point.lon)
              if (region.kind === "continent") {
                progress.markWrong()
                return
              }
              if (step.task.type === "click") {
                if (ocean === step.task.target) {
                  progress.markFound(ocean)
                  return
                }
                progress.markWrong()
                return
              }
              if (step.task.targets.includes(ocean)) {
                progress.markFound(ocean)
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
