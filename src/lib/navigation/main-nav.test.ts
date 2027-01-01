import { describe, expect, it } from "vite-plus/test"

import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"

import { mainNav } from "./main-nav"

function groupByLabel(label: string) {
  const group = mainNav.find(
    (entry) => entry.kind === "group" && entry.label === label
  )
  if (!group || group.kind !== "group") return undefined
  return group
}

describe("mainNav", () => {
  it("lists Home, Concepts, Lessons, About, and Teachers", () => {
    expect(mainNav.map((entry) => entry.label)).toEqual([
      "Home",
      "Concepts",
      "Lessons",
      "About",
      "Teachers",
    ])
  })

  it("lists a Concepts group with one page per topic", () => {
    expect(groupByLabel("Concepts")?.items.map((item) => item.label)).toEqual([
      "Imaginary Lines",
      "The Hemispheres",
      "The Oceans",
      "The Continents",
      "Map Projections",
      "Drifting Continents",
      "Tectonic Plates",
    ])
    expect(
      groupByLabel("Concepts")?.items.find(
        (item) => item.label === "Imaginary Lines"
      )
    ).toEqual({
      to: "/concepts/imaginary-lines",
      label: "Imaginary Lines",
    })
    expect(
      groupByLabel("Concepts")?.items.find(
        (item) => item.label === "Map Projections"
      )
    ).toEqual({
      to: "/concepts/projections",
      label: "Map Projections",
    })
    expect(
      groupByLabel("Concepts")?.items.find(
        (item) => item.label === "Drifting Continents"
      )
    ).toEqual({
      to: "/concepts/drifting-continents",
      label: "Drifting Continents",
    })
    expect(
      groupByLabel("Concepts")?.items.find(
        (item) => item.label === "Tectonic Plates"
      )
    ).toEqual({
      to: "/concepts/tectonic-plates",
      label: "Tectonic Plates",
    })
  })

  it("lists Lessons as two expandable sequences", () => {
    const lessons = groupByLabel("Lessons")
    expect(lessons?.sections?.map((section) => section.label)).toEqual([
      "Reading the Globe",
      "Tectonic Plates",
    ])
    expect(lessons?.sections?.[0]?.items.map((item) => item.label)).toEqual([
      "The Equator and the Prime Meridian",
      "The Four Hemispheres",
      "The Seven Continents",
      "The Five Oceans",
      "Latitude and Longitude",
      "Maps",
      "The Real Earth",
    ])
    expect(lessons?.sections?.[1]?.items.map((item) => item.label)).toEqual([
      "Earth's Layers",
      "Drifting Continents",
      "Seafloor Spreading",
      "Tectonic Plates",
      "Earthquakes",
      "Volcanoes",
      "Mountains and the Ocean Floor",
    ])
    expect(lessons?.sections?.[0]?.items[0]).toEqual({
      to: "/lessons/equator-prime-meridian",
      label: "The Equator and the Prime Meridian",
      number: 1,
      search: LESSON_DEFAULT_LINK_SEARCH,
    })
    expect(lessons?.sections?.[0]?.items.map((item) => item.number)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ])
    expect(lessons?.sections?.[1]?.items.map((item) => item.number)).toEqual([
      1, 2, 3, 4, 5, 6, 7,
    ])
  })

  it("lists a Teachers group with Diagrams, Worksheets, and Activities", () => {
    expect(groupByLabel("Teachers")?.items.map((item) => item.label)).toEqual([
      "Diagrams",
      "Worksheets",
      "Activities",
    ])
    expect(groupByLabel("Teachers")?.items[0]).toEqual({
      to: "/teachers/diagrams",
      label: "Diagrams",
    })
    expect(groupByLabel("Teachers")?.items[1]).toEqual({
      to: "/teachers/worksheets",
      label: "Worksheets",
    })
    expect(groupByLabel("Teachers")?.items[2]).toEqual({
      to: "/teachers/activities",
      label: "Activities",
    })
  })
})
