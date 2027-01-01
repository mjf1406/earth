import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { MapMorphCanvas } from "@/components/earth/map-morph-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import { useCountries } from "@/hooks/use-countries"
import { countryAt, regionAt } from "@/lib/earth/countries"
import {
  AFRICA_HIGHLIGHT,
  GREENLAND_HIGHLIGHT,
  MAP_CIRCLES,
  MAPS_SCREEN,
  MAPS_STEPS,
  MAPS_WIZARD_STEP_COUNT,
  mapsClickTarget,
} from "@/lib/earth/lessons/maps-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/maps/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, MAPS_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/maps",
    MAPS_WIZARD_STEP_COUNT
  ),
  errorComponent: MapsLessonRouteError,
  component: MapsLessonPage,
})

function MapsLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Maps" {...props} />
}

function MapsLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { countries, error } = useCountries()
  const finish = lessonFinishLinks("/lessons/maps")

  return (
    <LessonPage
      title="Maps"
      steps={MAPS_STEPS}
      finish={finish}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => {
        if (error) return <p className="p-6 text-white">{error}</p>
        const view = MAPS_SCREEN[step.id] ?? MAPS_SCREEN[1]!
        return (
          <MapMorphCanvas
            kind={view.kind}
            playKey={step.id}
            circles={view.circles ? MAP_CIRCLES : []}
            highlights={view.highlightGreenland ? [GREENLAND_HIGHLIGHT] : []}
            highlightContinents={view.highlightAfrica ? [AFRICA_HIGHLIGHT] : []}
            showReferenceLines={view.showReferenceLines}
            autoRotate={view.autoRotate}
            canvasCursor={step.task.type === "click" ? "pointer" : "auto"}
            onPick={(point) => {
              if (step.task.type !== "click" || !countries) return
              const country = countryAt(countries, point)
              const region = regionAt(countries, point)
              if (
                mapsClickTarget(step.task.target, {
                  countryName: country?.name ?? null,
                  continent:
                    region.kind === "continent"
                      ? region.id
                      : (country?.continent ?? null),
                })
              ) {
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
