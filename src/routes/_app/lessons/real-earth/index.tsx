import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { RealEarthCanvas } from "@/components/earth/real-earth-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import { useCountries } from "@/hooks/use-countries"
import {
  REAL_EARTH_SCREEN,
  REAL_EARTH_STEPS,
  REAL_EARTH_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/real-earth-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/real-earth/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, REAL_EARTH_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/real-earth",
    REAL_EARTH_WIZARD_STEP_COUNT
  ),
  errorComponent: RealEarthLessonRouteError,
  component: RealEarthLessonPage,
})

function RealEarthLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="The Real Earth" {...props} />
}

function RealEarthLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { countries, error } = useCountries()
  const finish = lessonFinishLinks("/lessons/real-earth")

  return (
    <LessonPage
      title="The Real Earth"
      steps={REAL_EARTH_STEPS}
      finish={finish}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => {
        const screen = REAL_EARTH_SCREEN[step.id] ?? REAL_EARTH_SCREEN[1]!
        if (screen.visual === "photo") {
          return (
            <figure className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#07141f] p-4 pb-8">
              <img
                src="/textures/real-earth/blue-marble-1972.jpg"
                alt="Earth photographed from Apollo 17 on December 7, 1972. Africa, Antarctica, and swirling clouds fill the disk."
                className="max-h-[min(70svh,36rem)] w-auto max-w-full rounded-md object-contain"
              />
              <figcaption className="text-sm text-white/70">
                NASA / Apollo 17 crew, December 7, 1972
              </figcaption>
            </figure>
          )
        }
        if (screen.visual === "model") {
          return (
            <RealEarthCanvas
              look={screen.look}
              shape={screen.shape}
              showOutline={screen.showOutline}
              view={screen.view}
              squishLabel={screen.squishLabel}
            />
          )
        }
        if (error) return <p className="p-6 text-white">{error}</p>
        if (!countries) {
          return <p className="p-6 text-white">Loading Earth...</p>
        }
        const showLines =
          screen.showLines && !(screen.hideLinesOnSuccess && progress.taskDone)
        return (
          <GlobeCanvas
            mode={screen.showContinentColors ? "continents" : "plain"}
            countries={countries}
            showContinentLabels={screen.showContinentLabels}
            showEquator={showLines}
            showPrimeMeridian={showLines}
            autoRotate
          />
        )
      }}
    />
  )
}
