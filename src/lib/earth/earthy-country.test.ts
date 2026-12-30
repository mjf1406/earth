import { describe, expect, it } from "vite-plus/test"

import { earthyCountries } from "./earthy-data"
import {
  countryFromTimeZone,
  earthyLogoSrc,
  earthyView,
  isEarthyCountryCode,
} from "./earthy-country"

describe("earthy country lookup", () => {
  it("maps Argentina to its own zone", () => {
    expect(countryFromTimeZone("America/Argentina/Buenos_Aires")).toBe("AR")
  })

  it("rejects unknown saved codes", () => {
    expect(isEarthyCountryCode("ZZ")).toBe(false)
    expect(isEarthyCountryCode("US")).toBe(true)
  })
})

// Test helper stub not available — use direct logic checks instead.
describe("earthy placement data", () => {
  it("includes US and AR in the country table", () => {
    expect(earthyCountries.US.view).toBe("north-america")
    expect(earthyCountries.AR.view).toBe("south-america")
  })
})

describe("earthy logo path", () => {
  it("uses the pinless regional Earthy svg", () => {
    expect(earthyLogoSrc({ kind: "fallback", view: "north-america" })).toBe(
      "/earthy/earthy-north-america.svg"
    )
    expect(
      earthyView({
        kind: "country",
        code: "AR",
        country: earthyCountries.AR,
        source: "timezone",
      })
    ).toBe("south-america")
    expect(
      earthyLogoSrc({
        kind: "country",
        code: "AR",
        country: earthyCountries.AR,
        source: "saved",
      })
    ).toBe("/earthy/earthy-south-america.svg")
  })
})
