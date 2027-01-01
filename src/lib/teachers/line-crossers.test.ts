import { describe, expect, it } from "vite-plus/test"

import { parseClassroomCountries, countryAt } from "@/lib/earth/countries"
import {
  TROPIC_CANCER_LAT,
  TROPIC_CAPRICORN_LAT,
} from "@/lib/earth/earth-style"
import { continentForModel } from "@/lib/earth/continents"
import { parseLand, pointInPolygons } from "@/lib/earth/land"
import { PAGE_MARGIN_MM } from "@/lib/teachers/page-size"
import { WORKSHEET_TEST_PAGES } from "@/lib/teachers/worksheet-pages"
import countriesGeoText from "../../../public/data/countries.geojson?raw"
import lakesGeoText from "../../../public/data/lakes.geojson?raw"
import landGeoText from "../../../public/data/land.geojson?raw"
import microstatesGeoText from "../../../public/data/countries-microstates.geojson?raw"

import {
  lineCrosserItems,
  lineCrossersLayout,
  type CrosserLineId,
} from "./line-crossers"

const land = parseLand(
  JSON.parse(landGeoText) as Parameters<typeof parseLand>[0]
)
const lakes = parseLand(
  JSON.parse(lakesGeoText) as Parameters<typeof parseLand>[0]
)
const countries = parseClassroomCountries(
  JSON.parse(countriesGeoText) as Parameters<typeof parseClassroomCountries>[0],
  JSON.parse(microstatesGeoText) as Parameters<
    typeof parseClassroomCountries
  >[1]
)

describe("line crossers", () => {
  it("lists the equator continents and oceans in eastward order", () => {
    expect(
      lineCrosserItems("equator", "seven").map((item) => item.label)
    ).toEqual([
      "Pacific Ocean",
      "South America",
      "Atlantic Ocean",
      "Africa",
      "Indian Ocean",
      "Asia",
      "Pacific Ocean",
    ])
  })

  it("merges combined continents and drops Antarctica in the 5-continent model", () => {
    expect(
      lineCrosserItems("equator", "six-americas").map((item) => item.label)
    ).toEqual([
      "Pacific Ocean",
      "Americas",
      "Atlantic Ocean",
      "Africa",
      "Indian Ocean",
      "Asia",
      "Pacific Ocean",
    ])
    expect(
      lineCrosserItems("prime-meridian", "five").map((item) => item.label)
    ).not.toContain("Antarctica")
    expect(
      lineCrosserItems("tropic-of-cancer", "four").map((item) => item.label)
    ).toEqual([
      "Pacific Ocean",
      "Americas",
      "Atlantic Ocean",
      "Afro-Eurasia",
      "Indian Ocean",
      "Afro-Eurasia",
      "Indian Ocean",
      "Afro-Eurasia",
      "Pacific Ocean",
    ])
  })

  it("finds each listed continent on its line in the map data, in order", () => {
    for (const line of [
      "equator",
      "tropic-of-cancer",
      "tropic-of-capricorn",
      "prime-meridian",
    ] as CrosserLineId[]) {
      const listed = lineCrosserItems(line, "seven")
        .filter((item) => item.kind === "continent")
        .map((item) => item.id)
      const found = continentsAlong(line)
      let cursor = 0
      for (const id of found) {
        if (id === listed[cursor]) cursor += 1
      }
      expect(cursor, `${line} should visit ${listed.join(", ")}`).toBe(
        listed.length
      )
    }
  })

  it("keeps the map and list on the page", () => {
    for (const page of WORKSHEET_TEST_PAGES) {
      const layout = lineCrossersLayout(page)
      expect(layout.map.x).toBeGreaterThanOrEqual(PAGE_MARGIN_MM - 0.01)
      expect(layout.map.y + layout.map.height).toBeLessThan(layout.listTop)
      expect(layout.listTop).toBeLessThan(page.heightMm - PAGE_MARGIN_MM)
    }
  })
})

function continentsAlong(line: CrosserLineId): string[] {
  const found: string[] = []
  const samples = sampleLine(line)
  for (const sample of samples) {
    if (pointInPolygons(lakes, sample.lon, sample.lat)) continue
    const country = countryAt(countries, sample)
    const continent = country?.continent
      ? continentForModel(country.continent, "seven")
      : pointInPolygons(land, sample.lon, sample.lat)
        ? null
        : null
    if (!continent) {
      if (found.at(-1) !== "|") found.push("|")
      continue
    }
    if (found.at(-1) !== continent) found.push(continent)
  }
  return found
}

function sampleLine(line: CrosserLineId): Array<{ lat: number; lon: number }> {
  if (line === "prime-meridian") {
    const samples: Array<{ lat: number; lon: number }> = []
    for (let lat = 90; lat >= -90; lat -= 0.25) samples.push({ lat, lon: 0 })
    return samples
  }
  const lat =
    line === "equator"
      ? 0
      : line === "tropic-of-cancer"
        ? TROPIC_CANCER_LAT
        : TROPIC_CAPRICORN_LAT
  const samples: Array<{ lat: number; lon: number }> = []
  for (let lon = -180; lon < 180; lon += 0.25) samples.push({ lat, lon })
  return samples
}
