import { describe, expect, it } from "vite-plus/test"

import {
  dateLineLongitudeNear,
  INTERNATIONAL_DATE_LINE,
  nearestNamedLineOnGlobe,
} from "./date-line"
import { wrapLongitude } from "./geo-math"

describe("international date line", () => {
  it("bends east of 180 around Russia and west of 180 around the Aleutians", () => {
    const russia = dateLineLongitudeNear(67)
    const aleutians = dateLineLongitudeNear(53)
    expect(russia).not.toBeNull()
    expect(aleutians).not.toBeNull()
    expect(wrapLongitude(russia!)).toBeLessThan(-160)
    expect(aleutians!).toBeGreaterThan(160)
    expect(aleutians!).toBeLessThan(175)
  })

  it("swings east around Kiribati and stays east of Fiji and New Zealand", () => {
    const kiribati = dateLineLongitudeNear(-4)
    const fiji = dateLineLongitudeNear(-18)
    const newZealand = dateLineLongitudeNear(-40)
    expect(kiribati).not.toBeNull()
    expect(fiji).not.toBeNull()
    expect(newZealand).not.toBeNull()
    expect(kiribati!).toBeLessThan(-148)
    expect(kiribati!).toBeGreaterThan(-156)
    expect(fiji!).toBeLessThan(-168)
    expect(newZealand!).toBeLessThan(-168)
  })

  it("starts and ends on the 180th meridian", () => {
    expect(INTERNATIONAL_DATE_LINE[0]).toEqual({ lat: 90, lon: 180 })
    expect(INTERNATIONAL_DATE_LINE.at(-1)).toEqual({ lat: -90, lon: 180 })
  })

  it("picks the date line on its bends and not on the unused 180 meridian", () => {
    expect(nearestNamedLineOnGlobe({ lat: 30, lon: 179 }, 4)).toBe(
      "international-date-line"
    )
    expect(nearestNamedLineOnGlobe({ lat: -4, lon: -151 }, 4)).toBe(
      "international-date-line"
    )
    expect(nearestNamedLineOnGlobe({ lat: 53, lon: 168 }, 4)).toBe(
      "international-date-line"
    )
    expect(nearestNamedLineOnGlobe({ lat: -30, lon: 180 }, 4)).toBeNull()
    expect(nearestNamedLineOnGlobe({ lat: 1, lon: 40 }, 4)).toBe("equator")
  })
})
