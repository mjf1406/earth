import { describe, expect, it } from "vite-plus/test"

import {
  DISCOVERY_LESSONS,
  LESSON_SEQUENCE,
  homeButtonLabel,
  lessonFinishLinks,
  nextLessonButtonLabel,
  sandboxButtonLabel,
} from "./sequence"

describe("lesson sequence", () => {
  it("orders lessons as equator, hemispheres, continents, oceans, latitude and longitude, maps, then the real Earth", () => {
    expect(LESSON_SEQUENCE.map((lesson) => lesson.to)).toEqual([
      "/lessons/equator-prime-meridian",
      "/lessons/hemispheres",
      "/lessons/continents",
      "/lessons/oceans",
      "/lessons/latitude-longitude",
      "/lessons/maps",
      "/lessons/real-earth",
    ])
    expect(LESSON_SEQUENCE.map((lesson) => lesson.label)).toEqual([
      "The Equator and the Prime Meridian",
      "The Four Hemispheres",
      "The Seven Continents",
      "The Five Oceans",
      "Latitude and Longitude",
      "Maps",
      "The Real Earth",
    ])
    expect(LESSON_SEQUENCE.map((lesson) => lesson.topic)).toEqual([
      "lines",
      "hemispheres",
      "continents",
      "oceans",
      "latitude and longitude",
      "maps",
      "the real Earth",
    ])
  })

  it("links each lesson to its sandbox and the next lesson", () => {
    expect(lessonFinishLinks("/lessons/equator-prime-meridian")).toEqual({
      sandboxTo: "/concepts/imaginary-lines",
      nextLessonTo: "/lessons/hemispheres",
      homeTo: null,
      topic: "lines",
      nextTopic: "hemispheres",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/hemispheres")).toEqual({
      sandboxTo: "/concepts/hemispheres",
      nextLessonTo: "/lessons/continents",
      homeTo: null,
      topic: "hemispheres",
      nextTopic: "continents",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/continents")).toEqual({
      sandboxTo: "/concepts/continents",
      nextLessonTo: "/lessons/oceans",
      homeTo: null,
      topic: "continents",
      nextTopic: "oceans",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/oceans")).toEqual({
      sandboxTo: "/concepts/oceans",
      nextLessonTo: "/lessons/latitude-longitude",
      homeTo: null,
      topic: "oceans",
      nextTopic: "latitude and longitude",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/latitude-longitude")).toEqual({
      sandboxTo: "/concepts/imaginary-lines",
      nextLessonTo: "/lessons/maps",
      homeTo: null,
      topic: "latitude and longitude",
      nextTopic: "maps",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/maps")).toEqual({
      sandboxTo: "/concepts/projections",
      nextLessonTo: "/lessons/real-earth",
      homeTo: null,
      topic: "maps",
      nextTopic: "the real Earth",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
  })

  it("keeps discovery lessons off the sequenced path", () => {
    expect(DISCOVERY_LESSONS.map((lesson) => lesson.to)).toEqual([
      "/discoveries/drifting-continents",
      "/discoveries/tectonic-plates",
    ])
    expect(DISCOVERY_LESSONS.map((lesson) => lesson.label)).toEqual([
      "Drifting Continents",
      "Tectonic Plates",
    ])
    expect(lessonFinishLinks("/discoveries/drifting-continents")).toEqual({
      sandboxTo: "/concepts/drifting-continents",
      nextLessonTo: null,
      homeTo: "/",
      topic: "drifting continents",
      nextTopic: null,
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/discoveries/tectonic-plates")).toEqual({
      sandboxTo: null,
      nextLessonTo: null,
      homeTo: "/",
      topic: "tectonic plates",
      nextTopic: null,
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
  })

  it("sends the last lesson home instead of to a sandbox or next lesson", () => {
    expect(lessonFinishLinks("/lessons/real-earth")).toEqual({
      sandboxTo: null,
      nextLessonTo: null,
      homeTo: "/",
      topic: "the real Earth",
      nextTopic: null,
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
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
    expect(sandboxButtonLabel("maps")).toBe("Maps sandbox")
    expect(nextLessonButtonLabel("maps")).toBe("Learn about maps")
    expect(nextLessonButtonLabel("the real Earth")).toBe(
      "Learn about the real Earth"
    )
    expect(homeButtonLabel()).toBe("Go home")
  })
})
