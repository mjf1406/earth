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

import { generateVoyageLog, voyageLogLayout } from "./voyage-log"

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

describe("voyage log", () => {
  it("builds the same sheet from the same seed", () => {
    const first = generateVoyageLog(42, data)
    const second = generateVoyageLog(42, data)
    expect(second).toEqual(first)
    expect(first.voyages).toHaveLength(2)
    expect(first.voyages[0]?.legs).toHaveLength(4)
  }, 20000)

  it("keeps every stop on a clear grid point and never crosses 180°", () => {
    for (let seed = 1; seed <= 12; seed += 1) {
      const sheet = generateVoyageLog(seed * 19, data)
      for (const voyage of sheet.voyages) {
        expect(voyage.stops).toHaveLength(5)
        for (const stop of voyage.stops) {
          expect(Math.abs(stop.point.lat)).toBeLessThanOrEqual(70)
          expect(stop.point.lat / 10).toBe(Math.round(stop.point.lat / 10))
          expect(stop.point.lon / 10).toBe(Math.round(stop.point.lon / 10))
          expect(huntPointIsClear(stop.point, data)?.place).toBe(stop.place)
        }
        for (const leg of voyage.legs) {
          expect(Math.abs(leg.to.point.lon - leg.from.point.lon)).toBeLessThan(
            180
          )
        }
      }
    }
  }, 20000)

  it("keeps the map and list on the page", () => {
    for (const page of WORKSHEET_TEST_PAGES) {
      const layout = voyageLogLayout(page)
      expect(layout.map.y + layout.map.height).toBeLessThan(layout.listTop)
      expect(layout.listTop).toBeLessThan(page.heightMm - PAGE_MARGIN_MM)
    }
  })
})
