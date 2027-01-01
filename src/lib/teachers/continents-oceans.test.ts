import { describe, expect, it } from "vite-plus/test"

import {
  CONTINENT_MODEL_ORDER,
  continentsInModel,
} from "@/lib/earth/continents"
import { parseClassroomCountries } from "@/lib/earth/countries"
import { parseLand } from "@/lib/earth/land"
import { PAGE_PRESETS } from "@/lib/teachers/page-size"
import countriesGeoText from "../../../public/data/countries.geojson?raw"
import lakesGeoText from "../../../public/data/lakes.geojson?raw"
import landGeoText from "../../../public/data/land.geojson?raw"
import microstatesGeoText from "../../../public/data/countries-microstates.geojson?raw"

import {
  colorForItem,
  continentBoundarySegments,
  continentsOceansLayout,
  labelingItems,
  oceanDividerLines,
} from "./continents-oceans"

const countries = parseClassroomCountries(
  JSON.parse(countriesGeoText) as Parameters<typeof parseClassroomCountries>[0],
  JSON.parse(microstatesGeoText) as Parameters<
    typeof parseClassroomCountries
  >[1]
)
const land = parseLand(
  JSON.parse(landGeoText) as Parameters<typeof parseLand>[0]
)
const lakes = parseLand(
  JSON.parse(lakesGeoText) as Parameters<typeof parseLand>[0]
)

describe("continents and oceans labeling", () => {
  it("lists the continents in each classroom model", () => {
    for (const model of CONTINENT_MODEL_ORDER) {
      const items = labelingItems({
        includeContinents: true,
        includeOceans: false,
        model,
        countries,
        land,
        lakes,
      })
      expect(items.map((item) => item.id)).toEqual(continentsInModel(model))
      expect(items.every((item) => item.kind === "continent")).toBe(true)
    }
    const five = labelingItems({
      includeContinents: true,
      includeOceans: true,
      model: "five",
      countries,
      land,
      lakes,
    })
    expect(five.some((item) => item.id === "antarctica")).toBe(false)
    expect(five.filter((item) => item.kind === "ocean")).toHaveLength(5)
  })

  it("draws land borders between groups and drops merged borders", () => {
    const seven = continentBoundarySegments(countries, "seven")
    const eurasia = continentBoundarySegments(countries, "six-eurasia")
    const americas = continentBoundarySegments(countries, "six-americas")
    expect(seven.length).toBeGreaterThan(20)
    expect(eurasia.length).toBeLessThan(seven.length)
    expect(americas.length).toBeLessThan(seven.length)
    expect(nearUral(seven)).toBe(true)
    expect(nearUral(eurasia)).toBe(false)
    expect(nearPanama(seven)).toBe(true)
    expect(nearPanama(americas)).toBe(false)
  })

  it("keeps the map on the page", () => {
    for (const page of Object.values(PAGE_PRESETS)) {
      const layout = continentsOceansLayout(page)
      expect(layout.map.x).toBeGreaterThanOrEqual(10)
      expect(layout.map.y + layout.map.height).toBeLessThan(layout.listTop)
      expect(layout.listTop).toBeLessThan(page.heightMm - 10)
    }
  })

  it("assigns a unique marker color to every labeled place", () => {
    const items = labelingItems({
      includeContinents: true,
      includeOceans: true,
      model: "seven",
      countries,
      land,
      lakes,
    })
    const names = items.map((item) => colorForItem(item).name)
    expect(items).toHaveLength(12)
    expect(new Set(names).size).toBe(names.length)
    expect(names.every((name) => name !== "white")).toBe(true)
  })

  it("lists color-key places from the same labeling items", () => {
    const items = labelingItems({
      includeContinents: true,
      includeOceans: true,
      model: "five",
      countries,
      land,
      lakes,
    })
    expect(items.map((item) => item.label)).toEqual([
      "Africa",
      "America",
      "Asia",
      "Europe",
      "Oceania",
      "Pacific Ocean",
      "Atlantic Ocean",
      "Indian Ocean",
      "Southern Ocean",
      "Arctic Ocean",
    ])
    expect(items.every((item) => colorForItem(item).name.length > 0)).toBe(true)
  })

  it("draws classroom ocean dividers and keeps the outline map on the page", () => {
    expect(oceanDividerLines().length).toBeGreaterThanOrEqual(5)
    for (const page of Object.values(PAGE_PRESETS)) {
      const layout = continentsOceansLayout(page, { outline: true })
      expect(layout.colorKeyTop).not.toBeNull()
      expect(layout.map.y + layout.map.height).toBeLessThan(
        layout.colorKeyTop ?? 0
      )
      expect(layout.colorKeyTop ?? 0).toBeLessThan(layout.listTop)
      expect(layout.listTop).toBeLessThan(page.heightMm - 10)
    }
  })
})

function nearUral(
  segments: ReturnType<typeof continentBoundarySegments>
): boolean {
  return segments.some((segment) => {
    const lon = (segment.a.lon + segment.b.lon) / 2
    const lat = (segment.a.lat + segment.b.lat) / 2
    return Math.abs(lon - 60) < 1.2 && lat > 50 && lat < 68
  })
}

function nearPanama(
  segments: ReturnType<typeof continentBoundarySegments>
): boolean {
  return segments.some((segment) => {
    const lon = (segment.a.lon + segment.b.lon) / 2
    const lat = (segment.a.lat + segment.b.lat) / 2
    return lon > -84 && lon < -76 && lat > 7 && lat < 10
  })
}
