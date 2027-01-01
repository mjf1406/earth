import {
  createFileRoute,
  type ErrorComponentProps,
} from "@tanstack/react-router"

import { DriftCanvas } from "@/components/earth/drift-canvas"
import { LessonPage } from "@/components/lesson/lesson-page"
import { useCountries } from "@/hooks/use-countries"
import {
  DRIFT_SCREEN,
  DRIFT_STEPS,
  DRIFTING_CONTINENTS_WIZARD_STEP_COUNT,
} from "@/lib/earth/lessons/drifting-continents-wizard"
import {
  LessonRouteError,
  redirectInvalidLessonStep,
} from "@/lib/earth/lessons/route-helpers"
import { lessonFinishLinks } from "@/lib/earth/lessons/sequence"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"
import type { PangaeaPieceId } from "@/lib/earth/pangaea/pieces"

export const Route = createFileRoute("/_app/discoveries/drifting-continents/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, DRIFTING_CONTINENTS_WIZARD_STEP_COUNT),
  beforeLoad: redirectInvalidLessonStep(
    "/discoveries/drifting-continents",
    DRIFTING_CONTINENTS_WIZARD_STEP_COUNT
  ),
  errorComponent: DriftingContinentsLessonRouteError,
  component: DriftingContinentsLessonPage,
})

function DriftingContinentsLessonRouteError(props: ErrorComponentProps) {
  return <LessonRouteError title="Drifting Continents" {...props} />
}

function DriftingContinentsLessonPage() {
  const search = Route.useSearch()
  const navigate = Route.useNavigate()
  const { countries, error } = useCountries()
  const finish = lessonFinishLinks("/discoveries/drifting-continents")

  return (
    <LessonPage
      title="Drifting Continents"
      steps={DRIFT_STEPS}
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
        const screen = DRIFT_SCREEN[step.id] ?? DRIFT_SCREEN[1]!
        const clicking =
          step.task.type === "click" ||
          step.task.type === "click-all" ||
          step.task.type === "click-order"
        const revealedId =
          progress.taskDone && step.task.type === "click"
            ? (step.task.target as PangaeaPieceId)
            : null
        return (
          <DriftCanvas
            countries={countries}
            ageMa={screen.ageMa}
            showLabels={screen.showLabels}
            fossils={screen.fossils}
            foundPieces={progress.found as PangaeaPieceId[]}
            highlightPiece={revealedId ?? screen.highlightPiece}
            showSlider={screen.showSlider}
            canvasCursor={clicking ? "pointer" : "auto"}
            focusPoint={screen.focusPoint}
            onPick={(pieceId) => {
              if (
                step.task.type !== "click" &&
                step.task.type !== "click-all" &&
                step.task.type !== "click-order"
              ) {
                return
              }
              if (!pieceId) {
                progress.markWrong()
                return
              }
              if (step.task.type === "click") {
                if (pieceId === step.task.target) {
                  progress.markFound(pieceId)
                  return
                }
                progress.markWrong()
                return
              }
              if (progress.found.includes(pieceId)) return
              if (step.task.targets.includes(pieceId)) {
                progress.markFound(pieceId)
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
