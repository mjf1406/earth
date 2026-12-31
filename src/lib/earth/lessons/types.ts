import type { GlossaryWord } from "@/lib/earth/glossary"
import { HEMISPHERE_LABELS, type HemisphereId } from "@/lib/earth/geo-math"
import { HALF_MARKS, type EarthHalfId } from "@/lib/earth/half-marks"

export type LessonPiece =
  | { kind: "text"; text: string }
  | { kind: "keyword"; word: GlossaryWord }
  | { kind: "half"; half: EarthHalfId }
  | { kind: "hemisphere"; hemisphere: HemisphereId }

export type LessonParagraph = {
  pieces: LessonPiece[]
  reveal?: "on-answer" | "on-success"
}

export type LessonTask =
  | { type: "none" }
  | { type: "reveal" }
  | { type: "spin" }
  | { type: "click"; target: string }
  | { type: "click-all"; targets: string[] }
  | { type: "click-order"; targets: string[] }
  | { type: "choice"; answer: string; options: string[] }
  | { type: "type-coordinates"; lat: number; lon: number }

export type LessonStep = {
  id: number
  title: string
  paragraphs: LessonParagraph[]
  hints?: string[]
  task: LessonTask
}

export function lessonStep(steps: LessonStep[], id: number): LessonStep {
  return steps.find((step) => step.id === id) ?? steps[0]!
}

export function textOf(step: LessonStep): string {
  return step.paragraphs
    .flatMap((paragraph) =>
      paragraph.pieces.map((piece) => {
        if (piece.kind === "text") return piece.text
        if (piece.kind === "keyword") return piece.word
        if (piece.kind === "hemisphere") {
          return HEMISPHERE_LABELS[piece.hemisphere]
        }
        return HALF_MARKS[piece.half].label
      })
    )
    .join("")
}
