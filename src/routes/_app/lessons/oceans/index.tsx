import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import { useCountries } from "@/hooks/use-countries"
import { regionAt } from "@/lib/earth/countries"
import { OCEAN_CENTERS, type OceanId } from "@/lib/earth/geo-math"
import { oceanFromLatLon } from "@/lib/earth/oceans"
import {
  nextOceanInOrder,
  oceanIdFromLabel,
  OCEAN_STEPS,
  OCEANS_GLOBE,
  OCEANS_WIZARD_STEP_COUNT,
  WRONG_OCEAN_PIN,
} from "@/lib/earth/lessons/oceans-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/oceans/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, OCEANS_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/oceans",
    OCEANS_WIZARD_STEP_COUNT
  ),
  errorComponent: OceansLessonRouteError,
  component: OceansLessonPage,
})

function OceansLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="The Five Oceans" {...props} />
}

function shownOceans(taughtOcean: OceanId | null, found: string[]): OceanId[] {
  const shown = new Set<OceanId>()
  if (taughtOcean) shown.add(taughtOcean)
  for (const id of found) {
    shown.add(id as OceanId)
  }
  return [...shown]
}

function OceansLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { countries, error } = useCountries()
  const finish = lessonFinishLinks("/lessons/oceans")

  return (
    <LessonPage
      title="The Five Oceans"
      steps={OCEAN_STEPS}
      finish={finish}
      search={search}
      navigateSearch={(next) => {
        void navigate({ replace: true, search: next })
      }}
      visual={({ step, progress }) => {
        if (error) return <p className="p-6 text-white">{error}</p>
        if (!countries) {
          return <p className="p-6 text-white">Loading Earth...</p>
        }
        const view = OCEANS_GLOBE[step.id] ?? OCEANS_GLOBE[1]!
        const revealed =
          progress.taskDone && view.revealOcean ? view.revealOcean : null
        const pickedOcean = progress.lastChoice
          ? oceanIdFromLabel(progress.lastChoice)
          : null
        const wrongOcean =
          view.revealOcean &&
          !progress.taskDone &&
          pickedOcean &&
          step.task.type === "choice" &&
          progress.lastChoice !== step.task.answer
            ? pickedOcean
            : null
        const painted = shownOceans(
          revealed ?? view.taughtOcean,
          progress.found
        )
        return (
          <GlobeCanvas
            canvasCursor={
              step.task.type === "click" || step.task.type === "click-all"
                ? "pointer"
                : "auto"
            }
            mode="oceans"
            countries={countries}
            oceanView={view.oceanView}
            paintedOceans={painted}
            distinctPaintedOceans={Boolean(view.distinctOceanColors)}
            oceanLabels={view.oceanView === "one" ? null : painted}
            markers={
              wrongOcean
                ? [
                    {
                      id: "wrong-ocean",
                      ...OCEAN_CENTERS[wrongOcean],
                      label: WRONG_OCEAN_PIN,
                      pin: true,
                    },
                  ]
                : []
            }
            focusPoint={
              revealed
                ? OCEAN_CENTERS[revealed]
                : wrongOcean
                  ? OCEAN_CENTERS[wrongOcean]
                  : view.focusPoint
            }
            focusNonce={
              view.revealOcean
                ? progress.wrongCount + (progress.taskDone ? 1000 : 0)
                : step.id
            }
            onPick={(point) => {
              if (
                step.task.type !== "click" &&
                step.task.type !== "click-all"
              ) {
                return
              }
              const region = regionAt(countries, point)
              const ocean =
                region.kind === "ocean"
                  ? region.id
                  : oceanFromLatLon(point.lat, point.lon)
              if (region.kind === "continent") {
                progress.markWrong()
                return
              }
              if (step.task.type === "click") {
                if (ocean === step.task.target) {
                  progress.markFound(ocean)
                  return
                }
                progress.markWrong()
                return
              }
              if (
                ocean === nextOceanInOrder(step.task.targets, progress.found)
              ) {
                progress.markFound(ocean)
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
