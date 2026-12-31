import { describe, expect, it } from "vite-plus/test"

import { shuffleChoiceOptions } from "./shuffle-choices"
import type { LessonStep } from "./types"

const STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Read",
    paragraphs: [{ pieces: [{ kind: "text", text: "Hello." }] }],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "Quiz",
    paragraphs: [{ pieces: [{ kind: "text", text: "Pick one." }] }],
    task: {
      type: "choice",
      answer: "B",
      options: ["A", "B", "C"],
    },
  },
]

describe("shuffleChoiceOptions", () => {
  it("keeps the same options and answer without changing the source steps", () => {
    const source = STEPS[1]
    expect(source?.task.type).toBe("choice")
    if (source?.task.type !== "choice") return
    const originalOptions = [...source.task.options]
    const shuffled = shuffleChoiceOptions(STEPS, () => 0)

    expect(source.task).toEqual({
      type: "choice",
      answer: "B",
      options: originalOptions,
    })
    expect(shuffled[0]).toBe(STEPS[0])
    expect(shuffled[1]?.task.type).toBe("choice")
    if (shuffled[1]?.task.type !== "choice") return
    expect(shuffled[1].task.answer).toBe("B")
    expect([...shuffled[1].task.options].sort()).toEqual(["A", "B", "C"])
    expect(shuffled[1].task.options).not.toBe(source.task.options)
  })

  it("follows the supplied random function", () => {
    const shuffled = shuffleChoiceOptions(STEPS, () => 0)
    expect(shuffled[1]?.task.type).toBe("choice")
    if (shuffled[1]?.task.type !== "choice") return
    expect(shuffled[1].task.options).toEqual(["B", "C", "A"])
  })
})
