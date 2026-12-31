import { describe, expect, it } from "vite-plus/test"

import {
  formatOceanArea,
  formatOceanDepth,
  formatOceanPressure,
  formatOceanTemp,
  OCEAN_FACTS,
  OCEAN_SIZE_ORDER,
  oceanFromLatLon,
  oceanPressureAtm,
  oceanPressureElephantsOnPlate,
  readOceanArea,
  readOceanDepth,
  readOceanTemp,
} from "./oceans"

describe("classroom oceans", () => {
  it("classifies the five classroom ocean centers", () => {
    expect(oceanFromLatLon(80, 0)).toBe("arctic")
    expect(oceanFromLatLon(-70, 0)).toBe("southern")
    expect(oceanFromLatLon(0, -30)).toBe("atlantic")
    expect(oceanFromLatLon(-20, 80)).toBe("indian")
    expect(oceanFromLatLon(0, -150)).toBe("pacific")
  })

  it("places named Atlantic waters in the Atlantic", () => {
    expect(oceanFromLatLon(25, -90)).toBe("atlantic")
    expect(oceanFromLatLon(15, -75)).toBe("atlantic")
    expect(oceanFromLatLon(35, 18)).toBe("atlantic")
    expect(oceanFromLatLon(43, 34)).toBe("atlantic")
  })

  it("places named Indian waters in the Indian Ocean", () => {
    expect(oceanFromLatLon(20, 38)).toBe("indian")
    expect(oceanFromLatLon(15, 88)).toBe("indian")
    expect(oceanFromLatLon(-33, 130)).toBe("indian")
  })

  it("places named Pacific waters in the Pacific", () => {
    expect(oceanFromLatLon(12, 114)).toBe("pacific")
    expect(oceanFromLatLon(8, -80)).toBe("pacific")
    expect(oceanFromLatLon(58, -175)).toBe("pacific")
    expect(oceanFromLatLon(-40, 160)).toBe("pacific")
  })

  it("places Hudson Bay and the North Pole in the Arctic", () => {
    expect(oceanFromLatLon(60, -85)).toBe("arctic")
    expect(oceanFromLatLon(90, 0)).toBe("arctic")
  })

  it("keeps each deepest point in its own ocean", () => {
    for (const facts of Object.values(OCEAN_FACTS)) {
      expect(
        oceanFromLatLon(facts.deepestPoint.lat, facts.deepestPoint.lon)
      ).toBe(facts.id)
    }
  })

  it("keeps each ocean colder at the cold end than at the warm end", () => {
    for (const facts of Object.values(OCEAN_FACTS)) {
      expect(facts.coldestTempC).toBeLessThan(facts.warmestTempC)
    }
  })

  it("keeps polar ocean cold water near freezing", () => {
    expect(OCEAN_FACTS.southern.coldestTempC).toBeLessThanOrEqual(-1)
    expect(OCEAN_FACTS.arctic.coldestTempC).toBeLessThanOrEqual(-1)
  })

  it("formats classroom ocean temperatures in Celsius", () => {
    expect(formatOceanTemp(-2, "metric")).toBe("about -2°C")
    expect(formatOceanTemp(32, "metric")).toBe("about 32°C")
  })

  it("reads area and temperature numbers aloud", () => {
    expect(formatOceanArea(168.7, "metric")).toBe("168.7 million km²")
    expect(readOceanArea(168.7, "metric")).toBe(
      "one hundred sixty-eight point seven million kilometers squared"
    )
    expect(readOceanArea(22, "metric")).toBe(
      "twenty-two point zero million kilometers squared"
    )
    expect(formatOceanDepth(10900, "metric")).toBe("about 10,900 m")
    expect(readOceanDepth(10900, "metric")).toBe(
      "about ten thousand nine hundred meters"
    )
    expect(readOceanTemp(-2, "metric")).toBe("about minus two degrees Celsius")
    expect(readOceanTemp(32, "metric")).toBe("about thirty-two degrees Celsius")
  })

  it("formats classroom ocean facts in imperial units", () => {
    expect(formatOceanArea(168.7, "imperial")).toBe("65.1 million sq mi")
    expect(readOceanArea(168.7, "imperial")).toBe(
      "sixty-five point one million square miles"
    )
    expect(formatOceanDepth(10900, "imperial")).toBe("about 35,800 ft")
    expect(readOceanDepth(10900, "imperial")).toBe(
      "about thirty-five thousand eight hundred feet"
    )
    expect(formatOceanTemp(-2, "imperial")).toBe("about 28°F")
    expect(formatOceanTemp(32, "imperial")).toBe("about 90°F")
    expect(readOceanTemp(-2, "imperial")).toBe(
      "about twenty-eight degrees Fahrenheit"
    )
    expect(readOceanTemp(32, "imperial")).toBe(
      "about ninety degrees Fahrenheit"
    )
  })

  it("gives deeper water higher pressure", () => {
    expect(oceanPressureAtm(5600)).toBeLessThan(oceanPressureAtm(10900))
  })

  it("gives the Pacific the highest deepest-place pressure", () => {
    const pacificAtm = oceanPressureAtm(OCEAN_FACTS.pacific.deepestDepthM)
    for (const ocean of OCEAN_SIZE_ORDER) {
      expect(
        oceanPressureAtm(OCEAN_FACTS[ocean].deepestDepthM)
      ).toBeLessThanOrEqual(pacificAtm)
    }
    expect(pacificAtm).toBeGreaterThan(
      oceanPressureAtm(OCEAN_FACTS.arctic.deepestDepthM)
    )
  })

  it("keeps elephant comparisons positive and ordered with depth", () => {
    const byDepth = [...OCEAN_SIZE_ORDER].sort(
      (left, right) =>
        OCEAN_FACTS[left].deepestDepthM - OCEAN_FACTS[right].deepestDepthM
    )
    for (const ocean of byDepth) {
      expect(
        oceanPressureElephantsOnPlate(OCEAN_FACTS[ocean].deepestDepthM)
      ).toBeGreaterThan(0)
    }
    for (let index = 1; index < byDepth.length; index += 1) {
      const shallower = byDepth[index - 1]!
      const deeper = byDepth[index]!
      expect(
        oceanPressureElephantsOnPlate(OCEAN_FACTS[deeper].deepestDepthM)
      ).toBeGreaterThanOrEqual(
        oceanPressureElephantsOnPlate(OCEAN_FACTS[shallower].deepestDepthM)
      )
    }
  })

  it("formats classroom ocean pressure in atmospheres", () => {
    expect(formatOceanPressure(1090)).toBe("about 1,090 atmospheres")
  })
})
