import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import { useCountries } from "@/hooks/use-countries"
import { regionAt } from "@/lib/earth/countries"
import type { ContinentId } from "@/lib/earth/geo-math"
import {
  CONTINENT_STEPS,
  CONTINENTS_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/continents-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/continents/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, CONTINENTS_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/continents",
    CONTINENTS_WIZARD_STEP_COUNT
  ),
  errorComponent: ContinentsLessonRouteError,
  component: ContinentsLessonPage,
})

function ContinentsLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Seven continents" {...props} />
}

function highlightContinent(stepId: number): ContinentId | null {
  if (stepId === 2) return "africa"
  if (stepId === 3) return "antarctica"
  if (stepId === 4) return "asia"
  if (stepId === 5) return "australia"
  if (stepId === 6) return "europe"
  if (stepId === 7) return "north-america"
  if (stepId === 8) return "south-america"
  return null
}

function ContinentsLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { countries, error } = useCountries()

  return (
    <LessonPage
      title="Seven continents"
      steps={CONTINENT_STEPS}
      finishTo="/concepts/continents"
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
            mode="continents"
            countries={countries}
            highlightContinent={highlightContinent(step.id)}
            foundContinents={progress.found as ContinentId[]}
            onPick={(point) => {
              if (
                step.task.type !== "click" &&
                step.task.type !== "click-all"
              ) {
                return
              }
              const region = regionAt(countries, point)
              if (region.kind !== "continent") {
                progress.markWrong()
                return
              }
              if (step.task.type === "click") {
                if (region.id === step.task.target) {
                  progress.markFound(region.id)
                  return
                }
                progress.markWrong()
                return
              }
              if (step.task.targets.includes(region.id)) {
                progress.markFound(region.id)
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
