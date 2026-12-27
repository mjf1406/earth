import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { deepEqual } from "@tanstack/react-router"

import {
  LessonWizardCard,
  type ConceptPath,
} from "@/components/lesson/lesson-wizard-card"
import {
  lessonStepFromSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"
import { lessonStep, type LessonStep } from "@/lib/earth/lessons/types"

export type LessonProgress = {
  taskDone: boolean
  found: string[]
  markDone: () => void
  markFound: (id: string) => void
  markWrong: () => void
}

const WIZARD_CARD_INSET_FALLBACK = 220

export function LessonPage({
  title,
  steps,
  search,
  navigateSearch,
  finishTo,
  visual,
}: {
  title: string
  steps: LessonStep[]
  search: LessonRouteSearch
  navigateSearch: (search: LessonRouteSearch) => void
  finishTo: ConceptPath
  visual: (args: { step: LessonStep; progress: LessonProgress }) => ReactNode
}) {
  const stepNumber = lessonStepFromSearch(search)
  const step = lessonStep(steps, stepNumber)
  const [taskDone, setTaskDone] = useState(step.task.type === "none")
  const [found, setFound] = useState<string[]>([])
  const [wrong, setWrong] = useState(false)
  const [shaking, setShaking] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const [overlayInset, setOverlayInset] = useState(WIZARD_CARD_INSET_FALLBACK)

  useEffect(() => {
    setFound([])
    setWrong(false)
    setShaking(false)
    setTaskDone(step.task.type === "none")
  }, [step.id, step.task.type])

  useLayoutEffect(() => {
    const el = overlayRef.current
    if (!el) return
    const update = () => {
      const measured = Math.ceil(el.getBoundingClientRect().height + 16)
      const next = Math.max(WIZARD_CARD_INSET_FALLBACK, measured)
      setOverlayInset((prev) => (prev === next ? prev : next))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    if (el.parentElement) observer.observe(el.parentElement)
    return () => observer.disconnect()
  }, [step.id, taskDone, found.length, wrong])

  const progress = useMemo<LessonProgress>(
    () => ({
      taskDone,
      found,
      markDone: () => {
        setWrong(false)
        setTaskDone(true)
      },
      markFound: (id: string) => {
        setWrong(false)
        setFound((current) => {
          if (current.includes(id)) return current
          const next = [...current, id]
          if (
            step.task.type === "click-all" &&
            step.task.targets.every((target) => next.includes(target))
          ) {
            setTaskDone(true)
          }
          return next
        })
        if (step.task.type === "click" && step.task.target === id) {
          setTaskDone(true)
        }
      },
      markWrong: () => {
        setWrong(true)
        setShaking(true)
        window.setTimeout(() => setShaking(false), 500)
      },
    }),
    [found, step.task, taskDone]
  )

  const goToStep = (nextStep: number) => {
    const nextSearch = nextStep <= 1 ? {} : { step: nextStep }
    if (deepEqual(nextSearch, search)) return
    navigateSearch(nextSearch)
  }

  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-[#07141f]">
      <h1 className="sr-only">{title}</h1>
      <div
        className="relative min-h-0 flex-1"
        style={{ paddingBottom: overlayInset }}
      >
        {visual({ step, progress })}
      </div>
      <div
        ref={overlayRef}
        className="pointer-events-none absolute inset-x-2 bottom-2 z-10 flex flex-col gap-1.5 md:inset-x-6 md:bottom-3 md:gap-2"
      >
        <LessonWizardCard
          step={step}
          stepCount={steps.length}
          taskDone={taskDone}
          wrong={wrong}
          shaking={shaking}
          finishTo={finishTo}
          onStep={goToStep}
          onRevealAnswer={() => setTaskDone(true)}
          onChoice={(choice) => {
            if (step.task.type !== "choice") return
            if (choice === step.task.answer) {
              progress.markDone()
              return
            }
            progress.markWrong()
          }}
        />
      </div>
    </div>
  )
}
