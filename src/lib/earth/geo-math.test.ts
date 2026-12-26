import { describe, expect, it } from "vite-plus/test"

import {
  continentFromNaturalEarth,
  formatLatLon,
  hemispheresFor,
  latLonToXyz,
  nearLatLon,
  oceanFromLatLon,
  projectLatLon,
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

  it("classifies classroom ocean regions", () => {
    expect(oceanFromLatLon(80, 0)).toBe("arctic")
    expect(oceanFromLatLon(-70, 0)).toBe("southern")
    expect(oceanFromLatLon(0, -30)).toBe("atlantic")
    expect(oceanFromLatLon(-20, 80)).toBe("indian")
    expect(oceanFromLatLon(0, -150)).toBe("pacific")
  })

  it("formats a sample coordinate", () => {
    expect(formatLatLon({ lat: 0, lon: 0 })).toBe("0°, 0°")
  })

  it("accepts a nearby click as a match", () => {
    expect(nearLatLon({ lat: 1, lon: 2 }, { lat: 0, lon: 0 }, 8)).toBe(true)
    expect(nearLatLon({ lat: 20, lon: 20 }, { lat: 0, lon: 0 }, 8)).toBe(false)
  })
})
