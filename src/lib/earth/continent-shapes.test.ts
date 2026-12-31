import { describe, expect, it } from "vite-plus/test"

import { parseCountries } from "./countries"
import {
  continentReferenceLines,
  continentShape,
  continentShapeArea,
  continentShapePolygons,
  continentShapes,
  sharedScaleContinentShapes,
} from "./continent-shapes"
import { CONTINENT_IDS } from "./geo-math"
import countriesGeoText from "../../../public/data/countries.geojson?raw"

const countries = parseCountries(
  JSON.parse(countriesGeoText) as Parameters<typeof parseCountries>[0]
)

describe("continent shapes", () => {
  it("draws an outline for every continent", () => {
    const shapes = continentShapes(countries)
    expect(shapes.map((shape) => shape.id)).toEqual(CONTINENT_IDS)
    for (const shape of shapes) {
      expect(shape.path.length).toBeGreaterThan(20)
      expect(shape.area).toBeGreaterThan(0)
    }
  })

  it("keeps Asia largest and Australia smallest at a shared scale", () => {
    const areas = CONTINENT_IDS.map((id) => ({
      id,
      area: continentShapeArea(countries, id),
    })).sort((left, right) => right.area - left.area)
    expect(areas[0]?.id).toBe("asia")
    expect(areas.at(-1)?.id).toBe("australia")

    const layout = sharedScaleContinentShapes(countries)
    expect(layout.shapes).toHaveLength(7)
    expect(layout.shapes.map((shape) => shape.id)).toEqual(
      areas.map((entry) => entry.id)
    )
    const layoutAreas = [...layout.shapes].sort(
      (left, right) => right.area - left.area
    )
    expect(layoutAreas[0]?.id).toBe("asia")
    expect(layoutAreas.at(-1)?.id).toBe("australia")
  })

  it("draws shared-scale shapes whose areas stay proportional to real area", () => {
    const layout = sharedScaleContinentShapes(countries)
    const ratios = layout.shapes.map((shape) => {
      expect(shape.drawnArea).toBeGreaterThan(0)
      expect(shape.area).toBeGreaterThan(0)
      return shape.drawnArea / shape.area
    })
    const mean = ratios.reduce((sum, ratio) => sum + ratio, 0) / ratios.length
    for (const ratio of ratios) {
      expect(Math.abs(ratio - mean) / mean).toBeLessThan(0.12)
    }
  })

  it("marks equator and prime meridian only where they cross classroom continent land", () => {
    expect(continentReferenceLines(countries, "africa")).toEqual([
      "equator",
      "prime-meridian",
    ])
    expect(continentReferenceLines(countries, "antarctica")).toEqual([
      "prime-meridian",
    ])
    expect(continentReferenceLines(countries, "asia")).toEqual(["equator"])
    expect(continentReferenceLines(countries, "europe")).toEqual([
      "prime-meridian",
    ])
    expect(continentReferenceLines(countries, "south-america")).toEqual([
      "equator",
    ])
    expect(continentReferenceLines(countries, "australia")).toEqual([])
    expect(continentReferenceLines(countries, "north-america")).toEqual([])

    expect(
      continentShape(countries, "africa")?.lines.map((line) => line.id)
    ).toEqual(["equator", "prime-meridian"])
    expect(
      continentShape(countries, "australia")?.lines.map((line) => line.id)
    ).toEqual([])
  })

  it("uses only Australia and Antarctica outlines for those continents", () => {
    expect(
      continentShapePolygons(countries, "australia").length
    ).toBeGreaterThan(0)
    expect(continentShape(countries, "australia")?.path.length).toBeGreaterThan(
      20
    )
    const australiaNames = new Set(
      countries
        .filter((country) => country.continent === "australia")
        .map((country) => country.name)
    )
    expect(australiaNames.has("Australia")).toBe(true)
    expect(australiaNames.has("New Zealand")).toBe(true)
    const australia = countries.find((country) => country.name === "Australia")
    expect(continentShapePolygons(countries, "australia")).toHaveLength(
      australia?.polygons.length ?? 0
    )
    const antarctica = countries.find(
      (country) => country.name === "Antarctica"
    )
    expect(continentShapePolygons(countries, "antarctica")).toHaveLength(
      antarctica?.polygons.length ?? 0
    )
  })
})
