import { describe, expect, it } from "vite-plus/test"

import { parseClassroomCountries } from "@/lib/earth/countries"
import { parseLand } from "@/lib/earth/land"
import { huntPointIsClear, type HuntData } from "@/lib/teachers/coordinate-hunt"
import { PAGE_MARGIN_MM } from "@/lib/teachers/page-size"
import { WORKSHEET_TEST_PAGES } from "@/lib/teachers/worksheet-pages"
import countriesGeoText from "../../../public/data/countries.geojson?raw"
import lakesGeoText from "../../../public/data/lakes.geojson?raw"
import landGeoText from "../../../public/data/land.geojson?raw"
import microstatesGeoText from "../../../public/data/countries-microstates.geojson?raw"

import {
  antipode,
  digThroughLayout,
  generateDigThrough,
} from "./dig-through-the-earth"

const data: HuntData = {
  land: parseLand(JSON.parse(landGeoText) as Parameters<typeof parseLand>[0]),
  lakes: parseLand(JSON.parse(lakesGeoText) as Parameters<typeof parseLand>[0]),
  countries: parseClassroomCountries(
    JSON.parse(countriesGeoText) as Parameters<
      typeof parseClassroomCountries
    >[0],
    JSON.parse(microstatesGeoText) as Parameters<
      typeof parseClassroomCountries
    >[1]
  ),
}

describe("dig through the earth", () => {
  it("swaps north and south, then takes longitude from 180°", () => {
    expect(antipode({ lat: 30, lon: 110 })).toEqual({ lat: -30, lon: -70 })
    expect(antipode({ lat: -20, lon: -40 })).toEqual({ lat: 20, lon: 140 })
  })

  it("builds the same sheet from the same seed", () => {
    const first = generateDigThrough(42, data)
    const second = generateDigThrough(42, data)
    expect(second).toEqual(first)
    expect(first.pairs).toHaveLength(6)
  }, 20000)

  it("keeps starts on land, avoids the main lines, and includes a land pair", () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const sheet = generateDigThrough(seed * 23, data)
      expect(
        sheet.pairs.some((pair) => pair.oppositeKind === "continent")
      ).toBe(true)
      for (const pair of sheet.pairs) {
        expect(pair.start.lat).not.toBe(0)
        expect(pair.start.lon).not.toBe(0)
        expect(Math.abs(pair.start.lon)).not.toBe(180)
        expect(huntPointIsClear(pair.start, data)?.kind).toBe("continent")
        expect(huntPointIsClear(pair.opposite, data)?.place).toBe(
          pair.oppositePlace
        )
        expect(antipode(pair.start)).toEqual(pair.opposite)
      }
    }
  }, 20000)

  it("keeps the map and list on the page", () => {
    for (const page of WORKSHEET_TEST_PAGES) {
      const layout = digThroughLayout(page)
      expect(layout.map.y + layout.map.height).toBeLessThan(layout.listTop)
      expect(layout.listTop).toBeLessThan(page.heightMm - PAGE_MARGIN_MM)
    }
  })
})
