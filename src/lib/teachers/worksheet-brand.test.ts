import { describe, expect, it } from "vite-plus/test"

import { APP_NAME, APP_SITE } from "@/lib/constants"
import { earthyCountries } from "@/lib/earth/earthy-data"
import type { EarthyView } from "@/lib/earth/earthy-pin"

import { worksheetBrand } from "./worksheet-brand"

const VIEWS: EarthyView[] = [
  "north-america",
  "south-america",
  "europe",
  "africa",
  "asia",
  "oceania",
  "antarctica",
]

describe("worksheet brand", () => {
  it("stamps Earthy and the site URL on every lockup", () => {
    const brand = worksheetBrand({ kind: "fallback", view: "north-america" })
    expect(brand.name).toBe(APP_NAME)
    expect(brand.site).toBe(APP_SITE)
    expect(brand.site).toBe("earthy.classclarus.com")
  })

  it("uses the location-based regional logo", () => {
    expect(
      worksheetBrand({
        kind: "country",
        code: "AR",
        country: earthyCountries.AR,
        source: "saved",
      }).logoSrc
    ).toBe("/earthy/earthy-south-america.svg")
    expect(
      worksheetBrand({
        kind: "country",
        code: "US",
        country: earthyCountries.US,
        source: "timezone",
      }).logoSrc
    ).toBe("/earthy/earthy-north-america.svg")
  })

  it("maps every regional fallback to its pinless logo", () => {
    for (const view of VIEWS) {
      expect(worksheetBrand({ kind: "fallback", view }).logoSrc).toBe(
        `/earthy/earthy-${view}.svg`
      )
    }
  })
})
