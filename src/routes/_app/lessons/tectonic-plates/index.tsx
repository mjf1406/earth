import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { PlateLessonPage } from "@/components/lesson/plate-lesson-page"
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

export const Route = createFileRoute("/_app/lessons/tectonic-plates/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, TECTONIC_PLATES_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/tectonic-plates",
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
  return (
    <PlateLessonPage
      title="Tectonic Plates"
      steps={PLATE_STEPS}
      screens={PLATE_SCREEN}
      finish={lessonFinishLinks("/lessons/tectonic-plates")}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
    />
  )
}
