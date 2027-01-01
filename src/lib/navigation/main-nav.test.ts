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
  it("lists Home, Concepts, Lessons, and About", () => {
    expect(mainNav.map((entry) => entry.label)).toEqual([
      "Home",
      "Concepts",
      "Lessons",
      "About",
    ])
  })

  it("lists a Concepts group with one page per topic", () => {
    expect(groupByLabel("Concepts")?.items.map((item) => item.label)).toEqual([
      "Imaginary Lines",
      "The Hemispheres",
      "The Oceans",
      "The Continents",
      "Map Projections",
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
      disabled: true,
      badge: "Soon",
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
})
