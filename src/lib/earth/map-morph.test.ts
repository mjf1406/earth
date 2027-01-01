import { geoEqualEarthRaw, geoMercatorRaw } from "d3-geo"
import { describe, expect, it } from "vite-plus/test"

import {
  EQUAL_EARTH_STAGE,
  MERCATOR_MAX_LAT,
  MERCATOR_STAGE,
  MORPH_STRIP_COUNT,
  equalEarthMapPoint,
  equalEarthMorphPoint,
  latLonFromUv,
  mapUv,
  mercatorMapPoint,
  mercatorMorphPoint,
  morphBounds,
  morphFraming,
  morphPoint,
  morphStageCaption,
  spherePoint,
  stripIndexForLon,
  stripLonRange,
} from "./map-morph"

const DEG = Math.PI / 180

function dist(
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number }
) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
}

function radius(point: { x: number; y: number; z: number }) {
  return Math.hypot(point.x, point.y, point.z)
}

describe("map morph", () => {
  it("keeps globe points on the unit sphere", () => {
    for (const lat of [-80, -20, 0, 35, 70]) {
      for (const lon of [-180, -90, 0, 40, 150]) {
        expect(radius(spherePoint(lat, lon))).toBeCloseTo(1, 6)
        expect(radius(morphPoint("globe", lat, lon, 0.4))).toBeCloseTo(1, 6)
        expect(radius(mercatorMorphPoint(lat, lon, 0))).toBeCloseTo(1, 6)
        expect(radius(equalEarthMorphPoint(lat, lon, 0))).toBeCloseTo(1, 6)
      }
    }
  })

  it("lands on the Mercator and Equal Earth maps at t = 1", () => {
    for (const lat of [-80, -40, 0, 25, 70]) {
      for (const lon of [-150, -20, 0, 80, 170]) {
        const mercator = mercatorMorphPoint(lat, lon, 1)
        const expectedMercator = mercatorMapPoint(lat, lon)
        expect(dist(mercator, expectedMercator)).toBeLessThan(1e-6)
        const rawMercator = geoMercatorRaw(lon * DEG, lat * DEG)
        expect(mercator.x).toBeCloseTo(rawMercator[0], 6)
        expect(mercator.y).toBeCloseTo(rawMercator[1], 6)
        expect(mercator.z).toBeCloseTo(0, 6)

        const equalEarth = equalEarthMorphPoint(lat, lon, 1)
        const expectedEqualEarth = equalEarthMapPoint(lat, lon)
        expect(dist(equalEarth, expectedEqualEarth)).toBeLessThan(1e-6)
        const rawEqualEarth = geoEqualEarthRaw(lon * DEG, lat * DEG)
        expect(equalEarth.x).toBeCloseTo(rawEqualEarth[0], 6)
        expect(equalEarth.y).toBeCloseTo(rawEqualEarth[1], 6)
        expect(equalEarth.z).toBeCloseTo(0, 6)
      }
    }
  })

  it("trims Mercator at 85 degrees north and south", () => {
    const north = mercatorMapPoint(90, 10)
    const trimmed = mercatorMapPoint(MERCATOR_MAX_LAT, 10)
    expect(north.y).toBeCloseTo(trimmed.y, 6)
    expect(mercatorMorphPoint(-90, 0, 1).y).toBeCloseTo(
      mercatorMapPoint(-MERCATOR_MAX_LAT, 0).y,
      6
    )
  })

  it("joins neighbouring strips with no gap on the globe and on the maps", () => {
    expect(MORPH_STRIP_COUNT).toBe(12)
    for (let strip = 0; strip < MORPH_STRIP_COUNT - 1; strip += 1) {
      const seam = stripLonRange(strip).east
      const left = strip
      const right = strip + 1
      for (const lat of [-60, 0, 45]) {
        expect(
          dist(
            equalEarthMorphPoint(lat, seam, 0, left),
            equalEarthMorphPoint(lat, seam, 0, right)
          )
        ).toBeLessThan(1e-6)
        expect(
          dist(
            equalEarthMorphPoint(lat, seam, 1, left),
            equalEarthMorphPoint(lat, seam, 1, right)
          )
        ).toBeLessThan(1e-6)
        expect(
          dist(
            mercatorMorphPoint(lat, seam, 0),
            mercatorMorphPoint(lat, seam, 0)
          )
        ).toBeLessThan(1e-6)
        expect(
          dist(
            mercatorMorphPoint(lat, seam, 1),
            mercatorMorphPoint(lat, seam, 1)
          )
        ).toBeLessThan(1e-6)
      }
    }
    expect(stripIndexForLon(-180)).toBe(0)
    expect(stripIndexForLon(179)).toBe(11)
    expect(stripIndexForLon(0)).toBe(6)
  })

  it("opens a gap between strips while Equal Earth is peeling", () => {
    const seam = stripLonRange(4).east
    const peeled = EQUAL_EARTH_STAGE.holdEnd
    expect(
      dist(
        equalEarthMorphPoint(0, seam, peeled, 4),
        equalEarthMorphPoint(0, seam, peeled, 5)
      )
    ).toBeGreaterThan(0.05)
  })

  it("names each animation stage", () => {
    expect(morphStageCaption("globe", 0)).toBe("The globe")
    expect(morphStageCaption("mercator", 0)).toBe("The globe")
    expect(morphStageCaption("mercator", 0.2)).toBe(
      "A paper tube wraps the globe"
    )
    expect(morphStageCaption("mercator", 0.5)).toBe("The tube unrolls")
    expect(morphStageCaption("mercator", 0.85)).toBe(
      "The map stretches north and south"
    )
    expect(morphStageCaption("mercator", 1)).toBe("Mercator")
    expect(morphStageCaption("equal-earth", 0.15)).toBe(
      "The globe is cut into strips"
    )
    expect(morphStageCaption("equal-earth", 0.4)).toBe("The strips peel open")
    expect(morphStageCaption("equal-earth", 0.64)).toBe("The strips lie flat")
    expect(morphStageCaption("equal-earth", 0.85)).toBe("The gaps close")
    expect(morphStageCaption("equal-earth", 1)).toBe("Equal Earth")
    expect(MERCATOR_STAGE.unrollEnd).toBeLessThan(1)
  })

  it("frames the globe closer than a finished map", () => {
    const globe = morphFraming("globe", 0, 1.4)
    const mercator = morphFraming("mercator", 1, 1.4)
    const equalEarth = morphFraming("equal-earth", 1, 1.4)
    expect(globe.distance).toBeGreaterThan(1.5)
    expect(mercator.distance).toBeGreaterThan(globe.distance)
    expect(equalEarth.distance).toBeGreaterThan(globe.distance)
    expect(morphBounds("mercator", 1).maxY).toBeGreaterThan(2)
  })

  it("round-trips texture coordinates", () => {
    const uv = mapUv("mercator", 0, 0)
    expect(uv.u).toBeCloseTo(0.5, 6)
    expect(uv.v).toBeCloseTo(0.5, 6)
    const back = latLonFromUv("equal-earth", 0.5, 0.5)
    expect(back.lat).toBeCloseTo(0, 6)
    expect(back.lon).toBeCloseTo(0, 6)
  })
})
