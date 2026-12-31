import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { ContinentShapes } from "@/components/lesson/continent-shapes"
import { LessonPage } from "@/components/lesson/lesson-page"
import { useCountries } from "@/hooks/use-countries"
import { regionAt } from "@/lib/earth/countries"
import { CONTINENT_CENTERS, type ContinentId } from "@/lib/earth/geo-math"
import {
  CONTINENT_FOCUS_ZOOM,
  CONTINENT_STEPS,
  CONTINENTS_SCREEN,
  CONTINENTS_WIZARD_STEP_COUNT,
  WRONG_CONTINENT_PIN,
  continentIdFromLabel,
} from "@/lib/earth/lessons/continents-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/continents/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, CONTINENTS_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/lessons/continents",
    CONTINENTS_WIZARD_STEP_COUNT
  ),
  errorComponent: ContinentsLessonRouteError,
  component: ContinentsLessonPage,
})

function ContinentsLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="The Seven Continents" {...props} />
}

function nextContinentInOrder(
  targets: readonly string[],
  found: readonly string[]
): string | null {
  return targets.find((id) => !found.includes(id)) ?? null
}

function ContinentsLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { countries, error } = useCountries()
  const finish = lessonFinishLinks("/lessons/continents")

  return (
    <LessonPage
      title="The Seven Continents"
      steps={CONTINENT_STEPS}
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
        const screen = CONTINENTS_SCREEN[step.id] ?? CONTINENTS_SCREEN[1]!
        const clicking =
          step.task.type === "click" ||
          step.task.type === "click-all" ||
          step.task.type === "click-order"
        const sizeQuiz = step.id === 17 || step.id === 18
        const pickedId = progress.lastChoice
          ? continentIdFromLabel(progress.lastChoice)
          : null
        const revealedId =
          sizeQuiz && progress.taskDone && step.task.type === "choice"
            ? continentIdFromLabel(step.task.answer)
            : null
        const wrongContinent =
          sizeQuiz &&
          !progress.taskDone &&
          pickedId &&
          step.task.type === "choice" &&
          progress.lastChoice !== step.task.answer
            ? pickedId
            : null
        const focusId = revealedId ?? wrongContinent
        return (
          <div className="relative h-full w-full">
            <GlobeCanvas
              canvasCursor={clicking ? "pointer" : "auto"}
              mode="continents"
              countries={countries}
              quizContinents={!sizeQuiz}
              highlightContinent={revealedId}
              foundContinents={progress.found as ContinentId[]}
              markers={
                wrongContinent
                  ? [
                      {
                        id: "wrong-continent",
                        ...CONTINENT_CENTERS[wrongContinent],
                        label: WRONG_CONTINENT_PIN,
                        pin: true,
                      },
                    ]
                  : []
              }
              focusPoint={focusId ? CONTINENT_CENTERS[focusId] : null}
              focusZoom={focusId ? CONTINENT_FOCUS_ZOOM[focusId] : 1}
              focusNonce={
                sizeQuiz
                  ? progress.wrongCount + (progress.taskDone ? 1000 : 0)
                  : step.id
              }
              onPick={(point) => {
                if (
                  step.task.type !== "click" &&
                  step.task.type !== "click-all" &&
                  step.task.type !== "click-order"
                ) {
                  return
                }
                const region = regionAt(countries, point)
                if (region.kind !== "continent") {
                  progress.markWrong()
                  return
                }
                if (step.task.type === "click") {
                  if (region.id === step.task.target) {
                    progress.markFound(region.id)
                    return
                  }
                  progress.markWrong()
                  return
                }
                if (step.task.type === "click-order") {
                  if (progress.found.includes(region.id)) return
                  if (
                    region.id ===
                    nextContinentInOrder(step.task.targets, progress.found)
                  ) {
                    progress.markFound(region.id)
                    return
                  }
                  progress.markWrong()
                  return
                }
                if (step.task.targets.includes(region.id)) {
                  progress.markFound(region.id)
                  return
                }
                progress.markWrong()
              }}
            />
            {screen.kind === "shapes" ? (
              <div className="absolute inset-0 z-10 overflow-hidden">
                <ContinentShapes
                  countries={countries}
                  continents={screen.continents}
                  showLabels={screen.labels}
                  showReferenceLines={screen.referenceLines}
                />
              </div>
            ) : null}
          </div>
        )
      }}
    />
  )
}
