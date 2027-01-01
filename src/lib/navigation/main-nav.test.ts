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
  it("lists Home, Concepts, Lessons, Discoveries, About, and Teachers", () => {
    expect(mainNav.map((entry) => entry.label)).toEqual([
      "Home",
      "Concepts",
      "Lessons",
      "Discoveries",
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
  })

  it("lists a Lessons group with default search on each lesson", () => {
    expect(groupByLabel("Lessons")?.items.map((item) => item.label)).toEqual([
      "The Equator and the Prime Meridian",
      "The Four Hemispheres",
      "The Seven Continents",
      "The Five Oceans",
      "Latitude and Longitude",
      "Maps",
      "The Real Earth",
    ])
    expect(
      groupByLabel("Lessons")?.items.find(
        (item) => item.label === "The Equator and the Prime Meridian"
      )
    ).toEqual({
      to: "/lessons/equator-prime-meridian",
      label: "The Equator and the Prime Meridian",
      search: LESSON_DEFAULT_LINK_SEARCH,
    })
  })

  it("lists a Discoveries group with Drifting Continents and Tectonic Plates", () => {
    expect(
      groupByLabel("Discoveries")?.items.map((item) => item.label)
    ).toEqual(["Drifting Continents", "Tectonic Plates"])
    expect(groupByLabel("Discoveries")?.items[0]).toEqual({
      to: "/discoveries/drifting-continents",
      label: "Drifting Continents",
      search: LESSON_DEFAULT_LINK_SEARCH,
    })
    expect(groupByLabel("Discoveries")?.items[1]).toEqual({
      to: "/discoveries/tectonic-plates",
      label: "Tectonic Plates",
      search: LESSON_DEFAULT_LINK_SEARCH,
    })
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
