import { describe, expect, it } from "vite-plus/test"

import { earthyCountries } from "./earthy-data"
import {
  earthyCountryNameInSentence,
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

const france = {
  kind: "country" as const,
  code: "FR",
  country: earthyCountries.FR,
}

const netherlands = {
  kind: "country" as const,
  code: "NL",
  country: earthyCountries.NL,
}

const britain = {
  kind: "country" as const,
  code: "GB",
  country: earthyCountries.GB,
}

describe("earthy country name in a sentence", () => {
  it("adds the for names that take the article", () => {
    expect(earthyCountryNameInSentence("US", earthyCountries.US.name)).toBe(
      "the United States"
    )
    expect(earthyCountryNameInSentence("NL", earthyCountries.NL.name)).toBe(
      "the Netherlands"
    )
    expect(earthyCountryNameInSentence("PH", earthyCountries.PH.name)).toBe(
      "the Philippines"
    )
  })

  it("leaves names that do not take the article unchanged", () => {
    expect(earthyCountryNameInSentence("FR", earthyCountries.FR.name)).toBe(
      "France"
    )
    expect(earthyCountryNameInSentence("CA", earthyCountries.CA.name)).toBe(
      "Canada"
    )
  })

  it("uses the UK for Britain in a sentence", () => {
    expect(earthyCountryNameInSentence("GB", earthyCountries.GB.name)).toBe(
      "the UK"
    )
  })
})

describe("earthy greeting", () => {
  it("names the guessed or picked country", () => {
    expect(earthyGreeting({ ...unitedStates, source: "timezone" })).toBe(
      "Hi! I found you in the United States."
    )
  })

  it("keeps names that do not take the article unchanged", () => {
    expect(earthyGreeting({ ...france, source: "timezone" })).toBe(
      "Hi! I found you in France."
    )
  })

  it("adds the for another country that takes the article", () => {
    expect(earthyGreeting({ ...netherlands, source: "saved" })).toBe(
      "Hi! I found you in the Netherlands."
    )
  })

  it("names Britain as the UK", () => {
    expect(earthyGreeting({ ...britain, source: "timezone" })).toBe(
      "Hi! I found you in the UK."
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
      "You're seeing the United States because you picked it. We first guess from this device's timezone, not your IP."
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
