import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { PlateLessonPage } from "@/components/lesson/plate-lesson-page"
import {
  EARTHQUAKE_SCREEN,
  EARTHQUAKE_STEPS,
  EARTHQUAKES_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/earthquakes-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/earthquakes/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, EARTHQUAKES_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/earthquakes",
    EARTHQUAKES_WIZARD_STEP_COUNT
  ),
  errorComponent: EarthquakesLessonRouteError,
  component: EarthquakesLessonPage,
})

function EarthquakesLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Earthquakes" {...props} />
}

function EarthquakesLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <PlateLessonPage
      title="Earthquakes"
      steps={EARTHQUAKE_STEPS}
      screens={EARTHQUAKE_SCREEN}
      finish={lessonFinishLinks("/lessons/earthquakes")}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
    />
  )
}
