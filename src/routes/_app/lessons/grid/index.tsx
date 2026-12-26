import { createFileRoute } from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { WorldMap } from "@/components/earth/world-map"
import { LessonPage } from "@/components/lesson/lesson-page"
import { useCountries } from "@/hooks/use-countries"
import {
  GRID_STEPS,
  GRID_TARGET,
  GRID_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/grid-wizard"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"
import { nearLatLon, nearLatitude, nearLongitude } from "@/lib/earth/geo-math"

export const Route = createFileRoute("/_app/lessons/grid/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, GRID_WIZARD_STEP_COUNT),
  component: GridLessonPage,
})

function GridLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { countries, error } = useCountries()

  return (
    <LessonPage
      title="Equator and prime meridian"
      steps={GRID_STEPS}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => {
        const useMap = step.id >= 7
        if (useMap) {
          if (error) {
            return <p className="p-6 text-white">{error}</p>
          }
          if (!countries) {
            return <p className="p-6 text-white">Loading the map...</p>
          }
          return (
            <WorldMap
              countries={countries}
              mode="grid"
              showGrid
              markers={[{ id: "origin", label: "0°, 0°", ...GRID_TARGET }]}
              onPick={(point) => {
                if (step.task.type !== "click") return
                if (nearLatLon(point, GRID_TARGET, 12)) {
                  progress.markFound("origin")
                  return
                }
                progress.markWrong()
              }}
            />
          )
        }

        return (
          <GlobeCanvas
            showEquator={step.id >= 2}
            showPrimeMeridian={step.id >= 4}
            showGrid={step.id >= 5}
            onSpin={() => {
              if (step.task.type === "spin") progress.markDone()
            }}
            onPick={(point) => {
              if (step.task.type !== "click") return
              if (
                step.task.target === "equator" &&
                nearLatitude(point.lat, 0, 10)
              ) {
                progress.markFound("equator")
                return
              }
              if (
                step.task.target === "prime-meridian" &&
                nearLongitude(point.lon, 0, 10)
              ) {
                progress.markFound("prime-meridian")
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
