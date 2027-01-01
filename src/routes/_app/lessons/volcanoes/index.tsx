import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { PlateLessonPage } from "@/components/lesson/plate-lesson-page"
import {
  VOLCANO_SCREEN,
  VOLCANO_STEPS,
  VOLCANOES_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/volcanoes-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/volcanoes/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, VOLCANOES_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/volcanoes",
    VOLCANOES_WIZARD_STEP_COUNT
  ),
  errorComponent: VolcanoesLessonRouteError,
  component: VolcanoesLessonPage,
})

function VolcanoesLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Volcanoes" {...props} />
}

function VolcanoesLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <PlateLessonPage
      title="Volcanoes"
      steps={VOLCANO_STEPS}
      screens={VOLCANO_SCREEN}
      finish={lessonFinishLinks("/lessons/volcanoes")}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
    />
  )
}
