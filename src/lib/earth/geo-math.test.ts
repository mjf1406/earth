import { describe, expect, it } from "vite-plus/test"

import {
  continentFromNaturalEarth,
  formatLatLon,
  formatPreciseLatLon,
  formatPreciseLatitude,
  formatPreciseLongitude,
  formatUtcOffset,
  globeFitDistance,
  hemispheresFor,
  latLonToXyz,
  nearestNamedLine,
  nearLatLon,
  projectLatLon,
  timezoneOffsetFromLongitude,
  wrapLongitude,
  xyzToLatLon,
} from "./geo-math"

describe("geo math", () => {
  it("wraps longitude into -180 to 180", () => {
    expect(wrapLongitude(190)).toBe(-170)
    expect(wrapLongitude(-190)).toBe(170)
  })

  it("projects the prime meridian and equator to the map center", () => {
    expect(projectLatLon(0, 0)).toEqual({ x: 180, y: 90 })
  })

  it("round-trips a globe point through xyz", () => {
    const point = { lat: 40, lon: -74 }
    const xyz = latLonToXyz(point.lat, point.lon, 1)
    const back = xyzToLatLon(xyz.x, xyz.y, xyz.z)
    expect(back.lat).toBeCloseTo(point.lat, 5)
    expect(back.lon).toBeCloseTo(point.lon, 5)
  })

  it("places New York in the northern and western hemispheres", () => {
    expect(hemispheresFor(40.7, -74)).toEqual(["north", "west"])
  })

  it("places Sydney in the southern and eastern hemispheres", () => {
    expect(hemispheresFor(-33.9, 151.2)).toEqual(["south", "east"])
  })

  it("maps Oceania to the Australia continent", () => {
    expect(continentFromNaturalEarth("Oceania")).toBe("australia")
  })

  it("formats a sample coordinate", () => {
    expect(formatLatLon({ lat: 0, lon: 0 })).toBe("0°, 0°")
  })

  it("formats precise decimal-degree coordinates", () => {
    expect(formatPreciseLatitude(0)).toBe("0.0000°")
    expect(formatPreciseLatitude(37.4219)).toBe("37.4219° N")
    expect(formatPreciseLatitude(-33.8688)).toBe("33.8688° S")
    expect(formatPreciseLongitude(0)).toBe("0.0000°")
    expect(formatPreciseLongitude(-122.084)).toBe("122.0840° W")
    expect(formatPreciseLongitude(151.2093)).toBe("151.2093° E")
    expect(formatPreciseLongitude(180)).toBe("180.0000°")
    expect(formatPreciseLongitude(-180)).toBe("180.0000°")
    expect(formatPreciseLatLon({ lat: 40.7128, lon: -74.006 })).toBe(
      "40.7128° N, 74.0060° W"
    )
    expect(formatLatLon({ lat: 40.7128, lon: -74.006 })).toBe("41° N, 74° W")
  })

  it("accepts a nearby click as a match", () => {
    expect(nearLatLon({ lat: 1, lon: 2 }, { lat: 0, lon: 0 }, 8)).toBe(true)
    expect(nearLatLon({ lat: 20, lon: 20 }, { lat: 0, lon: 0 }, 8)).toBe(false)
  })

  it("maps longitude onto classroom timezone hours", () => {
    expect(timezoneOffsetFromLongitude(0)).toBe(0)
    expect(timezoneOffsetFromLongitude(7.4)).toBe(0)
    expect(timezoneOffsetFromLongitude(7.6)).toBe(1)
    expect(timezoneOffsetFromLongitude(15)).toBe(1)
    expect(timezoneOffsetFromLongitude(-15)).toBe(-1)
    expect(timezoneOffsetFromLongitude(180)).toBe(12)
    expect(timezoneOffsetFromLongitude(-180)).toBe(-12)
    expect(formatUtcOffset(0)).toBe("UTC")
    expect(formatUtcOffset(3)).toBe("UTC+3")
    expect(formatUtcOffset(-5)).toBe("UTC−5")
  })

  it("picks the nearest named imaginary line", () => {
    expect(nearestNamedLine({ lat: 1, lon: 40 }, 4)).toBe("equator")
    expect(nearestNamedLine({ lat: 40, lon: 1 }, 4)).toBe("prime-meridian")
    expect(nearestNamedLine({ lat: 23, lon: 80 }, 4)).toBe("tropic-of-cancer")
    expect(nearestNamedLine({ lat: -66, lon: 20 }, 4)).toBe("antarctic-circle")
    expect(nearestNamedLine({ lat: 10, lon: 179 }, 4)).toBeNull()
    expect(nearestNamedLine({ lat: 40, lon: 40 }, 4)).toBeNull()
  })

  it("pulls the camera back as the canvas gets narrower", () => {
    const wide = globeFitDistance(1536 / 1024)
    const half = globeFitDistance(576 / 1024)
    const mobile = globeFitDistance(390 / 728)
    expect(wide).toBeGreaterThan(2.55)
    expect(half).toBeGreaterThan(wide)
    expect(mobile).toBeGreaterThan(half)
    expect(mobile).toBeLessThanOrEqual(6.5)
  })
})
