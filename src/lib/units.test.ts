import { describe, expect, it } from "vite-plus/test"

import {
  celsiusToFahrenheit,
  defaultUnitSystem,
  isUnitSystem,
  km2ToSqMi,
  metersToFeet,
} from "./units"

describe("unit system helpers", () => {
  it("accepts only metric and imperial", () => {
    expect(isUnitSystem("metric")).toBe(true)
    expect(isUnitSystem("imperial")).toBe(true)
    expect(isUnitSystem("si")).toBe(false)
    expect(isUnitSystem(null)).toBe(false)
  })

  it("defaults en-US to imperial and every other locale to metric", () => {
    expect(defaultUnitSystem("en-US")).toBe("imperial")
    expect(defaultUnitSystem("en-US,en;q=0.9")).toBe("imperial")
    expect(defaultUnitSystem("en-GB")).toBe("metric")
    expect(defaultUnitSystem("fr-FR")).toBe("metric")
    expect(defaultUnitSystem(undefined)).toBe("metric")
  })

  it("converts classroom measurements", () => {
    expect(km2ToSqMi(1)).toBeCloseTo(0.3861021585424458, 12)
    expect(metersToFeet(1)).toBeCloseTo(3.280839895013123, 12)
    expect(celsiusToFahrenheit(0)).toBe(32)
    expect(celsiusToFahrenheit(-2)).toBeCloseTo(28.4, 10)
    expect(celsiusToFahrenheit(32)).toBeCloseTo(89.6, 10)
  })
})
