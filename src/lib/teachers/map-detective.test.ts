import { describe, expect, it } from "vite-plus/test"

import { parseClassroomCountries } from "@/lib/earth/countries"
import { projectionFact } from "@/lib/earth/projection-facts"
import { PAGE_MARGIN_MM } from "@/lib/teachers/page-size"
import { WORKSHEET_TEST_PAGES } from "@/lib/teachers/worksheet-pages"
import countriesGeoText from "../../../public/data/countries.geojson?raw"
import microstatesGeoText from "../../../public/data/countries-microstates.geojson?raw"

import {
  detectiveAnswers,
  detectivePieces,
  mapDetectiveLayout,
} from "./map-detective"

const countries = parseClassroomCountries(
  JSON.parse(countriesGeoText) as Parameters<typeof parseClassroomCountries>[0],
  JSON.parse(microstatesGeoText) as Parameters<
    typeof parseClassroomCountries
  >[1]
)

describe("map detective", () => {
  it("finds Africa and Greenland and uses the projection facts", () => {
    const pieces = detectivePieces(countries)
    expect(pieces.africa.polygons.length).toBeGreaterThan(0)
    expect(pieces.greenland.polygons.length).toBeGreaterThan(0)
    const equalEarth = detectiveAnswers("equal-earth", "metric")
    expect(equalEarth.reallyBigger).toBe("Africa")
    expect(equalEarth.mercatorKeeps).toBe(projectionFact("mercator").keeps)
    expect(equalEarth.compareKeeps).toBe(projectionFact("equal-earth").keeps)
    expect(equalEarth.africaArea).toContain("km²")
    const gall = detectiveAnswers("gall-peters", "imperial")
    expect(gall.compareChanges).toBe(projectionFact("gall-peters").changes)
    expect(gall.greenlandArea).toContain("sq mi")
  })

  it("keeps both maps and the questions on the page", () => {
    for (const page of WORKSHEET_TEST_PAGES) {
      const layout = mapDetectiveLayout(page)
      for (const box of [layout.mercator, layout.compare]) {
        expect(box.x).toBeGreaterThanOrEqual(PAGE_MARGIN_MM - 0.01)
        expect(box.x + box.width).toBeLessThanOrEqual(
          page.widthMm - PAGE_MARGIN_MM + 0.01
        )
        expect(box.height).toBeGreaterThan(20)
      }
      expect(layout.questionsTop).toBeLessThan(page.heightMm - PAGE_MARGIN_MM)
    }
  })
})
