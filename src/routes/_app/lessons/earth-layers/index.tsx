import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { PlateLessonPage } from "@/components/lesson/plate-lesson-page"
import {
  EARTH_LAYERS_SCREEN,
  EARTH_LAYERS_STEPS,
  EARTH_LAYERS_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/earth-layers-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/earth-layers/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, EARTH_LAYERS_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/earth-layers",
    EARTH_LAYERS_WIZARD_STEP_COUNT
  ),
  errorComponent: EarthLayersLessonRouteError,
  component: EarthLayersLessonPage,
})

function EarthLayersLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Earth's Layers" {...props} />
}

function EarthLayersLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <PlateLessonPage
      title="Earth's Layers"
      steps={EARTH_LAYERS_STEPS}
      screens={EARTH_LAYERS_SCREEN}
      finish={lessonFinishLinks("/lessons/earth-layers")}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
    />
  )
}
