import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { PlateLessonPage } from "@/components/lesson/plate-lesson-page"
import {
  SEAFLOOR_SCREEN,
  SEAFLOOR_SPREADING_WIZARD_STEP_COUNT,
  SEAFLOOR_STEPS,
} from "@/lib/earth/lessons/seafloor-spreading-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/seafloor-spreading/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, SEAFLOOR_SPREADING_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/seafloor-spreading",
    SEAFLOOR_SPREADING_WIZARD_STEP_COUNT
  ),
  errorComponent: SeafloorSpreadingLessonRouteError,
  component: SeafloorSpreadingLessonPage,
})

function SeafloorSpreadingLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Seafloor Spreading" {...props} />
}

function SeafloorSpreadingLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <PlateLessonPage
      title="Seafloor Spreading"
      steps={SEAFLOOR_STEPS}
      screens={SEAFLOOR_SCREEN}
      finish={lessonFinishLinks("/lessons/seafloor-spreading")}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
    />
  )
}
