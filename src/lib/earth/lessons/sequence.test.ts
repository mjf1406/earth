import { describe, expect, it } from "vite-plus/test"

import {
  LESSON_SEQUENCE,
  lessonFinishLinks,
  nextLessonButtonLabel,
  sandboxButtonLabel,
} from "./sequence"

describe("lesson sequence", () => {
  it("orders lessons as equator, hemispheres, continents, then oceans", () => {
    expect(LESSON_SEQUENCE.map((lesson) => lesson.to)).toEqual([
      "/lessons/equator-prime-meridian",
      "/lessons/hemispheres",
      "/lessons/continents",
      "/lessons/oceans",
    ])
    expect(LESSON_SEQUENCE.map((lesson) => lesson.label)).toEqual([
      "The Equator and the Prime Meridian",
      "The Four Hemispheres",
      "The Seven Continents",
      "The Five Oceans",
    ])
    expect(LESSON_SEQUENCE.map((lesson) => lesson.topic)).toEqual([
      "lines",
      "hemispheres",
      "continents",
      "oceans",
    ])
  })

  it("links each lesson to its sandbox and the next lesson", () => {
    expect(lessonFinishLinks("/lessons/equator-prime-meridian")).toEqual({
      sandboxTo: "/concepts/imaginary-lines",
      nextLessonTo: "/lessons/hemispheres",
      topic: "lines",
      nextTopic: "hemispheres",
    })
    expect(lessonFinishLinks("/lessons/hemispheres")).toEqual({
      sandboxTo: "/concepts/hemispheres",
      nextLessonTo: "/lessons/continents",
      topic: "hemispheres",
      nextTopic: "continents",
    })
    expect(lessonFinishLinks("/lessons/continents")).toEqual({
      sandboxTo: "/concepts/continents",
      nextLessonTo: "/lessons/oceans",
      topic: "continents",
      nextTopic: "oceans",
    })
  })

  it("omits Next lesson on the last lesson", () => {
    expect(lessonFinishLinks("/lessons/oceans")).toEqual({
      sandboxTo: "/concepts/oceans",
      nextLessonTo: null,
      topic: "oceans",
      nextTopic: null,
    })
  })

  it("names finish buttons after the lesson topic", () => {
    expect(sandboxButtonLabel("lines")).toBe("Lines sandbox")
    expect(sandboxButtonLabel("oceans")).toBe("Oceans sandbox")
    expect(nextLessonButtonLabel("hemispheres")).toBe("Learn about hemispheres")
    expect(nextLessonButtonLabel("oceans")).toBe("Learn about oceans")
  })
})
