import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { deepEqual } from "@tanstack/react-router"

import { LessonWizardCard } from "@/components/lesson/lesson-wizard-card"
import { burstConfetti } from "@/lib/confetti"
import type { LessonFinishLinks } from "@/lib/earth/lessons/sequence"
import { matchesTypedCoordinates } from "@/lib/earth/lessons/latitude-longitude-wizard"
import { shuffleChoiceOptions } from "@/lib/earth/lessons/shuffle-choices"
import {
  lessonStepFromSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"
import { lessonStep, type LessonStep } from "@/lib/earth/lessons/types"

export type LessonProgress = {
  taskDone: boolean
  found: string[]
  lastChoice: string | null
  wrongCount: number
  markDone: () => void
  markFound: (id: string) => void
  markWrong: () => void
}

const WIZARD_CARD_INSET_FALLBACK = 220
const SHAKE_MS = 520

function clickTaskComplete(step: LessonStep, found: string[]): boolean {
  if (step.task.type === "click") return found.includes(step.task.target)
  if (step.task.type === "click-all" || step.task.type === "click-order") {
    return step.task.targets.every((target) => found.includes(target))
  }
  return false
}

export function LessonPage({
  title,
  steps,
  search,
  navigateSearch,
  finish,
  visual,
}: {
  title: string
  steps: LessonStep[]
  search: LessonRouteSearch
  navigateSearch: (search: LessonRouteSearch) => void
  finish: LessonFinishLinks
  visual: (args: { step: LessonStep; progress: LessonProgress }) => ReactNode
}) {
  const [lessonSteps] = useState(() => shuffleChoiceOptions(steps))
  const stepNumber = lessonStepFromSearch(search)
  const step = lessonStep(lessonSteps, stepNumber)
  const [seenStepId, setSeenStepId] = useState(step.id)
  const [taskDone, setTaskDone] = useState(step.task.type === "none")
  const [found, setFound] = useState<string[]>([])
  const [wrong, setWrong] = useState(false)
  const [wrongCount, setWrongCount] = useState(0)
  const [lastChoice, setLastChoice] = useState<string | null>(null)
  const [shaking, setShaking] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const [overlayInset, setOverlayInset] = useState(WIZARD_CARD_INSET_FALLBACK)
  const shakeGen = useRef(0)
  const shakeTimer = useRef(0)
  const taskDoneRef = useRef(taskDone)
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null)
  taskDoneRef.current = taskDone

  const stepChanged = step.id !== seenStepId
  if (stepChanged) {
    setSeenStepId(step.id)
    setFound([])
    setWrong(false)
    setWrongCount(0)
    setLastChoice(null)
    setTaskDone(step.task.type === "none")
  }

  const shownTaskDone = stepChanged ? step.task.type === "none" : taskDone
  const shownFound = stepChanged ? [] : found
  const shownWrong = stepChanged ? false : wrong
  const shownWrongCount = stepChanged ? 0 : wrongCount
  const shownLastChoice = stepChanged ? null : lastChoice
  taskDoneRef.current = shownTaskDone

  const stopShake = () => {
    shakeGen.current += 1
    window.clearTimeout(shakeTimer.current)
    setShaking(false)
  }

  const startShake = () => {
    const gen = shakeGen.current + 1
    shakeGen.current = gen
    window.clearTimeout(shakeTimer.current)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShaking(false)
      return
    }
    setShaking(false)
    window.requestAnimationFrame(() => {
      if (shakeGen.current !== gen) return
      setShaking(true)
      shakeTimer.current = window.setTimeout(() => {
        if (shakeGen.current !== gen) return
        setShaking(false)
      }, SHAKE_MS)
    })
  }

  useEffect(() => {
    stopShake()
  }, [step.id])

  useEffect(() => {
    return () => {
      shakeGen.current += 1
      window.clearTimeout(shakeTimer.current)
    }
  }, [])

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
  }, [step.id, shownTaskDone, shownFound.length, shownWrong])

  const progress = useMemo<LessonProgress>(
    () => ({
      taskDone: shownTaskDone,
      found: shownFound,
      lastChoice: shownLastChoice,
      wrongCount: shownWrongCount,
      markDone: () => {
        setWrong(false)
        setTaskDone(true)
      },
      markFound: (id: string) => {
        if (taskDoneRef.current || shownFound.includes(id)) return
        const pointer = lastPointerRef.current
        if (pointer) burstConfetti(pointer)
        setWrong(false)
        setFound((current) => {
          if (current.includes(id)) return current
          const next = [...current, id]
          if (clickTaskComplete(step, next)) {
            taskDoneRef.current = true
            setTaskDone(true)
          }
          return next
        })
        if (step.task.type === "click" && step.task.target === id) {
          taskDoneRef.current = true
          setTaskDone(true)
        }
      },
      markWrong: () => {
        if (taskDoneRef.current) return
        setWrong(true)
        setWrongCount((count) => count + 1)
        startShake()
      },
    }),
    [shownFound, shownLastChoice, shownTaskDone, shownWrongCount, step]
  )

  const goToStep = (nextStep: number) => {
    const nextSearch = nextStep <= 1 ? {} : { step: nextStep }
    if (deepEqual(nextSearch, search)) return
    navigateSearch(nextSearch)
  }

  return (
    <div
      className={`relative flex min-h-0 flex-1 flex-col bg-[#07141f]${shaking ? " lesson-page-shake" : ""}`}
    >
      <h1 className="sr-only">{title}</h1>
      <div
        className="relative min-h-0 flex-1"
        style={{ paddingBottom: overlayInset }}
        onPointerUpCapture={(event) => {
          lastPointerRef.current = { x: event.clientX, y: event.clientY }
        }}
      >
        {visual({ step, progress })}
      </div>
      <div
        ref={overlayRef}
        className="pointer-events-none absolute inset-x-2 bottom-2 z-10 flex flex-col gap-1.5 md:inset-x-6 md:bottom-3 md:gap-2"
      >
        <LessonWizardCard
          step={step}
          stepCount={lessonSteps.length}
          taskDone={shownTaskDone}
          wrong={shownWrong}
          wrongCount={shownWrongCount}
          finish={finish}
          onStep={goToStep}
          onRevealAnswer={() => setTaskDone(true)}
          onChoice={(choice, origin) => {
            if (step.task.type !== "choice") return
            setLastChoice(choice)
            if (choice === step.task.answer) {
              burstConfetti(origin)
              progress.markDone()
              return
            }
            progress.markWrong()
          }}
          onTypeCoordinates={(latText, lonText, origin) => {
            if (step.task.type !== "type-coordinates") return
            if (
              matchesTypedCoordinates(latText, lonText, {
                lat: step.task.lat,
                lon: step.task.lon,
              })
            ) {
              burstConfetti(origin)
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
