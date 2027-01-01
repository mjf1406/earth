import { useEffect, useState, type ReactNode } from "react"
import { Link } from "@tanstack/react-router"

import { HalfMark } from "@/components/earth/half-mark"
import { GlossaryPopoverBody } from "@/components/reading/glossary-popover"
import { ReadingKeyword } from "@/components/reading/reading-keyword"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { HEMISPHERE_LABELS } from "@/lib/earth/geo-math"
import { HALF_MARKS, HEMISPHERE_HALF } from "@/lib/earth/half-marks"
import {
  homeButtonLabel,
  nextLessonButtonLabel,
  sandboxButtonLabel,
  type LessonFinishLinks,
} from "@/lib/earth/lessons/sequence"
import type {
  LessonParagraph,
  LessonPiece,
  LessonStep,
} from "@/lib/earth/lessons/types"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"

const POPOVER_CLASS =
  "border border-sidebar-border bg-sidebar/95 text-sidebar-foreground backdrop-blur-sm"

const BODY_TEXT = "text-base leading-relaxed text-white/85 lg:text-lg"

function LessonPieceView({ piece }: { piece: LessonPiece }) {
  if (piece.kind === "text") return <>{piece.text}</>
  if (piece.kind === "half") {
    const mark = HALF_MARKS[piece.half]
    return (
      <span
        className="inline-flex items-center gap-1 font-semibold"
        style={{ color: mark.color }}
      >
        <HalfMark shape={mark.shape} color={mark.color} />
        {mark.label}
      </span>
    )
  }
  if (piece.kind === "hemisphere") {
    const mark = HALF_MARKS[HEMISPHERE_HALF[piece.hemisphere]]
    return (
      <span
        className="inline-flex items-center gap-1 font-semibold"
        style={{ color: mark.color }}
      >
        <HalfMark shape={mark.shape} color={mark.color} />
        {HEMISPHERE_LABELS[piece.hemisphere]}
      </span>
    )
  }
  return (
    <ReadingKeyword
      variant="inline"
      popoverContent={<GlossaryPopoverBody word={piece.word} />}
      popoverContentProps={{
        side: "top",
        align: "start",
        className: POPOVER_CLASS,
      }}
    >
      {piece.word}
    </ReadingKeyword>
  )
}

function paragraphVisible(
  paragraph: LessonParagraph,
  answerRevealed: boolean,
  taskDone: boolean
) {
  if (paragraph.reveal === "on-answer") return answerRevealed
  if (paragraph.reveal === "on-success") return taskDone
  return true
}

export function LessonWizardCard({
  step,
  stepCount,
  taskDone,
  wrong,
  wrongCount,
  extra,
  finish,
  onStep,
  onRevealAnswer,
  onChoice,
  onTypeCoordinates,
}: {
  step: LessonStep
  stepCount: number
  taskDone: boolean
  wrong: boolean
  wrongCount: number
  extra?: ReactNode
  finish: LessonFinishLinks
  onStep: (step: number) => void
  onRevealAnswer?: () => void
  onChoice?: (choice: string, origin: { x: number; y: number }) => void
  onTypeCoordinates?: (
    latText: string,
    lonText: string,
    origin: { x: number; y: number }
  ) => void
}) {
  const [hintsShown, setHintsShown] = useState(0)
  const [answerRevealed, setAnswerRevealed] = useState(false)
  const [hintPulse, setHintPulse] = useState(false)
  const [latText, setLatText] = useState("")
  const [lonText, setLonText] = useState("")
  const hints = step.hints ?? []
  const asksForAnswer = step.task.type === "reveal"
  const nextLocked =
    (asksForAnswer && !answerRevealed) ||
    (step.task.type !== "none" && step.task.type !== "reveal" && !taskDone)
  const isLastStep = step.id >= stepCount
  const hintsRemain = hintsShown < hints.length
  const sandboxTo = finish.sandboxTo
  const sandboxIsPrimary = finish.nextLessonTo == null && finish.homeTo == null
  const sandboxLabel = finish.sandboxComingSoon
    ? (finish.sandboxSoonLabel ?? `${sandboxButtonLabel(finish.topic)} (Soon)`)
    : sandboxButtonLabel(finish.topic)
  const nextLessonLabel = finish.nextTopic
    ? nextLessonButtonLabel(finish.nextTopic)
    : null
  const homeLabel = finish.homeTo ? homeButtonLabel() : null
  const finishButtonClass =
    "h-auto min-h-9 min-w-[9.5rem] flex-1 whitespace-normal px-3 py-2"
  const sandboxButtonClass = sandboxIsPrimary
    ? finishButtonClass
    : `${finishButtonClass} border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white`

  useEffect(() => {
    setHintsShown(0)
    setAnswerRevealed(false)
    setHintPulse(false)
    setLatText("")
    setLonText("")
  }, [step.id])

  useEffect(() => {
    if (taskDone) setHintPulse(false)
  }, [taskDone])

  useEffect(() => {
    if (wrongCount === 0 || taskDone || !hintsRemain) {
      setHintPulse(false)
      return
    }
    setHintPulse(true)
  }, [wrongCount, taskDone, hintsRemain])

  return (
    <div className="pointer-events-auto mx-auto flex max-h-[min(48svh,28rem)] w-full max-w-3xl shrink-0 flex-col gap-2 rounded-2xl border border-white/15 bg-[#0f172a]/92 px-3 py-2.5 text-white shadow-xl backdrop-blur-md md:max-h-[min(52svh,36rem)] md:gap-3 md:px-4 md:py-3 lg:max-h-none lg:max-w-4xl">
      <div className="min-h-0 flex-1 space-y-2 overflow-y-auto">
        <p className="text-xs font-medium text-white/65 lg:text-sm">
          Step {step.id} of {stepCount}
        </p>
        <h2 className="font-heading text-xl text-white lg:text-2xl">
          {step.title}
        </h2>
        <div className="space-y-2">
          {step.paragraphs.map((paragraph, index) => {
            if (!paragraphVisible(paragraph, answerRevealed, taskDone)) {
              return null
            }
            return (
              <p key={index} className={BODY_TEXT}>
                {paragraph.pieces.map((piece, pieceIndex) => (
                  <LessonPieceView key={pieceIndex} piece={piece} />
                ))}
              </p>
            )
          })}
        </div>
        {step.task.type === "choice" && !taskDone ? (
          <div className="flex flex-wrap gap-2">
            {step.task.options.map((option) => (
              <Button
                key={option}
                type="button"
                size="sm"
                variant="outline"
                className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
                onClick={(event) => {
                  const rect = event.currentTarget.getBoundingClientRect()
                  onChoice?.(option, {
                    x: rect.left + rect.width / 2,
                    y: rect.top + rect.height / 2,
                  })
                }}
              >
                {option}
              </Button>
            ))}
          </div>
        ) : null}
        {step.task.type === "type-coordinates" && !taskDone ? (
          <form
            key={step.id}
            className="flex flex-col gap-2"
            onSubmit={(event) => {
              event.preventDefault()
              const submitter = event.currentTarget.querySelector(
                "button[type='submit']"
              )
              const rect = submitter?.getBoundingClientRect()
              onTypeCoordinates?.(latText, lonText, {
                x: rect ? rect.left + rect.width / 2 : 0,
                y: rect ? rect.top + rect.height / 2 : 0,
              })
            }}
          >
            <div className="flex flex-wrap gap-2">
              <label className="flex min-w-[8.5rem] flex-1 flex-col gap-1 text-sm text-white/80">
                Latitude
                <Input
                  value={latText}
                  onChange={(event) => setLatText(event.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  className="border-white/20 bg-white/10 text-white placeholder:text-white/40"
                />
              </label>
              <label className="flex min-w-[8.5rem] flex-1 flex-col gap-1 text-sm text-white/80">
                Longitude
                <Input
                  value={lonText}
                  onChange={(event) => setLonText(event.target.value)}
                  autoComplete="off"
                  spellCheck={false}
                  className="border-white/20 bg-white/10 text-white placeholder:text-white/40"
                />
              </label>
            </div>
            <Button type="submit" size="sm" className="self-start">
              Check
            </Button>
          </form>
        ) : null}
        {hintsShown > 0
          ? hints.slice(0, hintsShown).map((hint) => (
              <p key={hint} role="status" className={BODY_TEXT}>
                {hint}
              </p>
            ))
          : null}
        {hintsRemain ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className={`self-start border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white${hintPulse ? " lesson-hint-pulse" : ""}`}
            onClick={() => {
              setHintPulse(false)
              setHintsShown((shown) => shown + 1)
            }}
          >
            {hintsShown === 0 ? "Give me a hint" : "Give me another hint"}
          </Button>
        ) : null}
        {wrong ? (
          <p
            role="status"
            className="text-base leading-relaxed font-medium text-white lg:text-lg"
          >
            Try again.
          </p>
        ) : null}
        {extra}
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 pt-1">
        <Button
          type="button"
          variant="outline"
          className="min-w-[5.5rem] flex-1 border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
          disabled={step.id <= 1}
          onClick={() => onStep(step.id - 1)}
        >
          Back
        </Button>
        {asksForAnswer && !answerRevealed ? (
          <Button
            type="button"
            className="min-w-[5.5rem] flex-1"
            onClick={() => {
              setAnswerRevealed(true)
              onRevealAnswer?.()
            }}
          >
            Show the answer
          </Button>
        ) : !isLastStep ? (
          <Button
            type="button"
            className="min-w-[5.5rem] flex-1"
            disabled={nextLocked}
            onClick={() => onStep(step.id + 1)}
          >
            Next
          </Button>
        ) : (
          <>
            {sandboxTo == null ? null : nextLocked ? (
              <Button
                type="button"
                variant={sandboxIsPrimary ? "default" : "outline"}
                className={sandboxButtonClass}
                disabled
              >
                {sandboxLabel}
              </Button>
            ) : finish.sandboxComingSoon ? (
              <Button
                type="button"
                variant={sandboxIsPrimary ? "default" : "outline"}
                className={sandboxButtonClass}
                disabled
              >
                {sandboxLabel}
              </Button>
            ) : (
              <Button
                asChild
                variant={sandboxIsPrimary ? "default" : "outline"}
                className={sandboxButtonClass}
              >
                <Link
                  to={sandboxTo}
                  {...(finish.sandboxSearch != null
                    ? { search: finish.sandboxSearch }
                    : {})}
                  className="cursor-pointer"
                >
                  {sandboxLabel}
                </Link>
              </Button>
            )}
            {finish.nextLessonTo && nextLessonLabel ? (
              nextLocked ? (
                <Button type="button" className={finishButtonClass} disabled>
                  {nextLessonLabel}
                </Button>
              ) : (
                <Button asChild className={finishButtonClass}>
                  <Link
                    to={finish.nextLessonTo}
                    search={LESSON_DEFAULT_LINK_SEARCH}
                    className="cursor-pointer"
                  >
                    {nextLessonLabel}
                  </Link>
                </Button>
              )
            ) : null}
            {finish.homeTo && homeLabel ? (
              nextLocked ? (
                <Button type="button" className={finishButtonClass} disabled>
                  {homeLabel}
                </Button>
              ) : (
                <Button asChild className={finishButtonClass}>
                  <Link to={finish.homeTo} className="cursor-pointer">
                    {homeLabel}
                  </Link>
                </Button>
              )
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
