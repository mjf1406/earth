import { describe, expect, it } from "vite-plus/test"

import {
  LESSON_SEQUENCE,
  lessonFinishLinks,
  nextLessonButtonLabel,
  sandboxButtonLabel,
} from "./sequence"

describe("lesson sequence", () => {
  it("orders lessons as equator, hemispheres, continents, oceans, then latitude and longitude", () => {
    expect(LESSON_SEQUENCE.map((lesson) => lesson.to)).toEqual([
      "/lessons/equator-prime-meridian",
      "/lessons/hemispheres",
      "/lessons/continents",
      "/lessons/oceans",
      "/lessons/latitude-longitude",
    ])
    expect(LESSON_SEQUENCE.map((lesson) => lesson.label)).toEqual([
      "The Equator and the Prime Meridian",
      "The Four Hemispheres",
      "The Seven Continents",
      "The Five Oceans",
      "Latitude and Longitude",
    ])
    expect(LESSON_SEQUENCE.map((lesson) => lesson.topic)).toEqual([
      "lines",
      "hemispheres",
      "continents",
      "oceans",
      "latitude and longitude",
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
    expect(lessonFinishLinks("/lessons/oceans")).toEqual({
      sandboxTo: "/concepts/oceans",
      nextLessonTo: "/lessons/latitude-longitude",
      topic: "oceans",
      nextTopic: "latitude and longitude",
    })
  })

  it("omits Next lesson on the last lesson", () => {
    expect(lessonFinishLinks("/lessons/latitude-longitude")).toEqual({
      sandboxTo: "/concepts/imaginary-lines",
      nextLessonTo: null,
      topic: "latitude and longitude",
      nextTopic: null,
    })
  })

  it("names finish buttons after the lesson topic", () => {
    expect(sandboxButtonLabel("lines")).toBe("Lines sandbox")
    expect(sandboxButtonLabel("oceans")).toBe("Oceans sandbox")
    expect(sandboxButtonLabel("latitude and longitude")).toBe(
      "Latitude and longitude sandbox"
    )
    expect(nextLessonButtonLabel("hemispheres")).toBe("Learn about hemispheres")
    expect(nextLessonButtonLabel("oceans")).toBe("Learn about oceans")
    expect(nextLessonButtonLabel("latitude and longitude")).toBe(
      "Learn about latitude and longitude"
    )
  })
})
