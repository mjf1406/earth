import type { GlossaryWord } from "@/lib/earth/glossary"

export type LessonPiece =
  | { kind: "text"; text: string }
  | { kind: "keyword"; word: GlossaryWord }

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
  | { type: "choice"; answer: string; options: string[] }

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
      paragraph.pieces.map((piece) =>
        piece.kind === "text" ? piece.text : piece.word
      )
    )
    .join("")
}
