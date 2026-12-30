import { describe, expect, it } from "vite-plus/test"

import { earthyCountries } from "./earthy-data"
import {
  earthyGlobeFocus,
  earthyGreeting,
  earthyPlacementNote,
  earthyUserPin,
} from "./earthy-greeting"

const unitedStates = {
  kind: "country" as const,
  code: "US",
  country: earthyCountries.US,
}

describe("earthy greeting", () => {
  it("names the guessed or picked country", () => {
    expect(earthyGreeting({ ...unitedStates, source: "timezone" })).toBe(
      "Hi! I found you in United States."
    )
  })

  it("asks for a country when placement is unknown", () => {
    expect(earthyGreeting({ kind: "fallback", view: "north-america" })).toBe(
      "Hi! Pick your country and I'll drop a pin."
    )
  })
})

describe("earthy placement note", () => {
  it("explains a timezone guess without IP or GPS", () => {
    expect(earthyPlacementNote({ ...unitedStates, source: "timezone" })).toBe(
      "We guessed this from the timezone on this device. We don't use your IP address or GPS."
    )
  })

  it("explains a manual country pick", () => {
    expect(earthyPlacementNote({ ...unitedStates, source: "saved" })).toBe(
      "You're seeing United States because you picked it. We first guess from this device's timezone, not your IP."
    )
  })

  it("explains a failed timezone guess", () => {
    expect(
      earthyPlacementNote({ kind: "fallback", view: "north-america" })
    ).toContain("timezone")
  })
})

describe("earthy globe focus", () => {
  it("starts the globe on the country pin when known", () => {
    expect(earthyGlobeFocus({ ...unitedStates, source: "timezone" })).toEqual({
      lat: earthyCountries.US.lat,
      lon: earthyCountries.US.lon,
    })
    expect(earthyUserPin({ ...unitedStates, source: "saved" })).toEqual({
      lat: earthyCountries.US.lat,
      lon: earthyCountries.US.lon,
    })
  })

  it("falls back to the North America view with no pin", () => {
    const fallback = {
      kind: "fallback" as const,
      view: "north-america" as const,
    }
    expect(earthyUserPin(fallback)).toBeNull()
    expect(earthyGlobeFocus(fallback)).toEqual({ lat: 18, lon: -98 })
  })
})
