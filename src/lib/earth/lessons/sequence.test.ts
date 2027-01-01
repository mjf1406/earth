import { describe, expect, it } from "vite-plus/test"

import {
  LESSON_SEQUENCES,
  READING_THE_GLOBE_LESSONS,
  TECTONIC_PLATES_LESSONS,
  homeButtonLabel,
  lessonFinishLinks,
  nextLessonButtonLabel,
  sandboxButtonLabel,
} from "./sequence"

describe("lesson sequence", () => {
  it("keeps Reading the Globe as the first sequence", () => {
    expect(LESSON_SEQUENCES.map((sequence) => sequence.label)).toEqual([
      "Reading the Globe",
      "Tectonic Plates",
    ])
    expect(READING_THE_GLOBE_LESSONS.map((lesson) => lesson.to)).toEqual([
      "/lessons/equator-prime-meridian",
      "/lessons/hemispheres",
      "/lessons/continents",
      "/lessons/oceans",
      "/lessons/latitude-longitude",
      "/lessons/maps",
      "/lessons/real-earth",
    ])
    expect(READING_THE_GLOBE_LESSONS.map((lesson) => lesson.label)).toEqual([
      "The Equator and the Prime Meridian",
      "The Four Hemispheres",
      "The Seven Continents",
      "The Five Oceans",
      "Latitude and Longitude",
      "Maps",
      "The Real Earth",
    ])
    expect(READING_THE_GLOBE_LESSONS.map((lesson) => lesson.topic)).toEqual([
      "lines",
      "hemispheres",
      "continents",
      "oceans",
      "latitude and longitude",
      "maps",
      "the real Earth",
    ])
  })

  it("orders the Tectonic Plates sequence", () => {
    expect(TECTONIC_PLATES_LESSONS.map((lesson) => lesson.to)).toEqual([
      "/lessons/earth-layers",
      "/lessons/drifting-continents",
      "/lessons/seafloor-spreading",
      "/lessons/tectonic-plates",
      "/lessons/earthquakes",
      "/lessons/volcanoes",
      "/lessons/mountains-ocean-floor",
    ])
    expect(TECTONIC_PLATES_LESSONS.map((lesson) => lesson.label)).toEqual([
      "Earth's Layers",
      "Drifting Continents",
      "Seafloor Spreading",
      "Tectonic Plates",
      "Earthquakes",
      "Volcanoes",
      "Mountains and the Ocean Floor",
    ])
  })

  it("links each lesson to its sandbox and the next lesson", () => {
    expect(lessonFinishLinks("/lessons/equator-prime-meridian")).toEqual({
      sandboxTo: "/concepts/imaginary-lines",
      sandboxSearch: undefined,
      nextLessonTo: "/lessons/hemispheres",
      homeTo: null,
      topic: "lines",
      nextTopic: "hemispheres",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/hemispheres")).toEqual({
      sandboxTo: "/concepts/hemispheres",
      sandboxSearch: undefined,
      nextLessonTo: "/lessons/continents",
      homeTo: null,
      topic: "hemispheres",
      nextTopic: "continents",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/continents")).toEqual({
      sandboxTo: "/concepts/continents",
      sandboxSearch: undefined,
      nextLessonTo: "/lessons/oceans",
      homeTo: null,
      topic: "continents",
      nextTopic: "oceans",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/oceans")).toEqual({
      sandboxTo: "/concepts/oceans",
      sandboxSearch: undefined,
      nextLessonTo: "/lessons/latitude-longitude",
      homeTo: null,
      topic: "oceans",
      nextTopic: "latitude and longitude",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/latitude-longitude")).toEqual({
      sandboxTo: "/concepts/imaginary-lines",
      sandboxSearch: undefined,
      nextLessonTo: "/lessons/maps",
      homeTo: null,
      topic: "latitude and longitude",
      nextTopic: "maps",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/maps")).toEqual({
      sandboxTo: "/concepts/projections",
      sandboxSearch: undefined,
      nextLessonTo: "/lessons/real-earth",
      homeTo: null,
      topic: "maps",
      nextTopic: "the real Earth",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
  })

  it("keeps each sequence on its own path", () => {
    expect(lessonFinishLinks("/lessons/real-earth")).toEqual({
      sandboxTo: null,
      sandboxSearch: undefined,
      nextLessonTo: null,
      homeTo: "/",
      topic: "the real Earth",
      nextTopic: null,
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/earth-layers")).toEqual({
      sandboxTo: "/concepts/tectonic-plates",
      sandboxSearch: { view: "layers" },
      nextLessonTo: "/lessons/drifting-continents",
      homeTo: null,
      topic: "Earth's layers",
      nextTopic: "drifting continents",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/drifting-continents")).toEqual({
      sandboxTo: "/concepts/drifting-continents",
      sandboxSearch: undefined,
      nextLessonTo: "/lessons/seafloor-spreading",
      homeTo: null,
      topic: "drifting continents",
      nextTopic: "seafloor spreading",
      sandboxComingSoon: false,
      sandboxSoonLabel: null,
    })
    expect(lessonFinishLinks("/lessons/mountains-ocean-floor")).toEqual({
      sandboxTo: "/concepts/tectonic-plates",
      sandboxSearch: { view: "mountains" },
      nextLessonTo: null,
      homeTo: "/",
      topic: "mountains and the ocean floor",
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
    expect(sandboxButtonLabel("Earth's layers")).toBe("Earth's layers sandbox")
    expect(homeButtonLabel()).toBe("Go home")
  })
})
