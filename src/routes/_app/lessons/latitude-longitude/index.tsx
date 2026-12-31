import { useEffect, useState } from "react"
import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import {
  GlobeCanvas,
  type GlobeDegreeLabel,
} from "@/components/earth/globe-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import {
  formatLatitude,
  formatLongitude,
  type LatLon,
} from "@/lib/earth/geo-math"
import {
  foundAccentLines,
  isPointClickTarget,
  LATITUDE_LONGITUDE_GLOBE,
  LATITUDE_LONGITUDE_STEPS,
  LATITUDE_LONGITUDE_WIZARD_STEP_COUNT,
  matchesGridClick,
  nextTreasureInOrder,
  snapToGrid,
  treasureMarkers,
  wrongClickPinLabel,
  type LatitudeLongitudeDegreeLabels,
} from "@/lib/earth/lessons/latitude-longitude-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

const LATITUDE_LABEL_VALUES = [-60, -30, 0, 30, 60]
const LONGITUDE_LABEL_VALUES = [
  -150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180,
]

export const Route = createFileRoute("/_app/lessons/latitude-longitude/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, LATITUDE_LONGITUDE_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/latitude-longitude",
    LATITUDE_LONGITUDE_WIZARD_STEP_COUNT
  ),
  errorComponent: LatitudeLongitudeLessonRouteError,
  component: LatitudeLongitudeLessonPage,
})

function LatitudeLongitudeLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Latitude and Longitude" {...props} />
}

function degreeLabelsFor(
  labels: LatitudeLongitudeDegreeLabels | null
): GlobeDegreeLabel[] {
  if (!labels) return []
  const shown: GlobeDegreeLabel[] = []
  if (labels.showLatitude) {
    for (const lat of LATITUDE_LABEL_VALUES) {
      shown.push({
        id: `lat-${lat}`,
        lat,
        lon: labels.latitudeLon,
        text: formatLatitude(lat),
      })
    }
  }
  if (labels.showLongitude) {
    for (const lat of labels.longitudeLats) {
      for (const lon of LONGITUDE_LABEL_VALUES) {
        shown.push({
          id: `lon-${lat}-${lon}`,
          lat,
          lon,
          text: formatLongitude(lon),
        })
      }
    }
  }
  return shown
}

function LatitudeLongitudeLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const finish = lessonFinishLinks("/lessons/latitude-longitude")
  const [wrongPin, setWrongPin] = useState<LatLon | null>(null)

  useEffect(() => {
    setWrongPin(null)
  }, [search.step])

  return (
    <LessonPage
      title="Latitude and Longitude"
      steps={LATITUDE_LONGITUDE_STEPS}
      finish={finish}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => {
        const view =
          LATITUDE_LONGITUDE_GLOBE[step.id] ?? LATITUDE_LONGITUDE_GLOBE[1]!
        const clicking =
          step.task.type === "click" || step.task.type === "click-order"
        const foundPins =
          step.task.type === "click-order"
            ? treasureMarkers(progress.found)
            : []
        const markers = [
          ...view.markers,
          ...foundPins,
          ...(wrongPin && !progress.taskDone
            ? [
                {
                  id: "wrong-click",
                  label: wrongClickPinLabel(wrongPin),
                  pin: true,
                  ...snapToGrid(wrongPin),
                },
              ]
            : []),
        ]
        return (
          <GlobeCanvas
            showEquator={view.showEquator}
            showPrimeMeridian={view.showPrimeMeridian}
            showAntimeridian={view.showAntimeridian}
            showLatitudeLines={view.showLatitudeLines}
            showLongitudeLines={view.showLongitudeLines}
            showLegend={view.showLegend}
            degreeLabels={degreeLabelsFor(view.degreeLabels)}
            accentLines={foundAccentLines(progress.found, view.accentLines)}
            markers={markers}
            focusPoint={view.focusPoint}
            focusZoom={view.focusZoom}
            focusNonce={step.id}
            canvasCursor={clicking ? "pointer" : "auto"}
            onPick={(point) => {
              if (step.task.type === "click") {
                if (matchesGridClick(step.task.target, point)) {
                  setWrongPin(null)
                  progress.markFound(step.task.target)
                  return
                }
                if (isPointClickTarget(step.task.target)) {
                  setWrongPin(point)
                }
                progress.markWrong()
                return
              }
              if (step.task.type !== "click-order") return
              const next = nextTreasureInOrder(
                step.task.targets,
                progress.found
              )
              if (!next) return
              if (progress.found.some((id) => matchesGridClick(id, point))) {
                return
              }
              if (matchesGridClick(next, point)) {
                setWrongPin(null)
                progress.markFound(next)
                return
              }
              setWrongPin(point)
              progress.markWrong()
            }}
          />
        )
      }}
    />
  )
}
