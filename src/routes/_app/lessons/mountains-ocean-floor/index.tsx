import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { PlateLessonPage } from "@/components/lesson/plate-lesson-page"
import {
  MOUNTAIN_SCREEN,
  MOUNTAIN_STEPS,
  MOUNTAINS_OCEAN_FLOOR_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/mountains-ocean-floor-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/mountains-ocean-floor/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, MOUNTAINS_OCEAN_FLOOR_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/mountains-ocean-floor",
    MOUNTAINS_OCEAN_FLOOR_WIZARD_STEP_COUNT
  ),
  errorComponent: MountainsOceanFloorLessonRouteError,
  component: MountainsOceanFloorLessonPage,
})

function MountainsOceanFloorLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Mountains and the Ocean Floor" {...props} />
}

function MountainsOceanFloorLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  return (
    <PlateLessonPage
      title="Mountains and the Ocean Floor"
      steps={MOUNTAIN_STEPS}
      screens={MOUNTAIN_SCREEN}
      finish={lessonFinishLinks("/lessons/mountains-ocean-floor")}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
    />
  )
}
