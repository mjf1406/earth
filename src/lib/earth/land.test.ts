import { describe, expect, it } from "vite-plus/test"

import {
  alignRingTo,
  landFeatureCollection,
  parseLand,
  polygonIsIce,
  preparePolarRing,
  punchLakeHoles,
  ringContainsPole,
  unwrapRing,
} from "./land"

describe("land data", () => {
  it("keeps polygon holes when parsing land", () => {
    const polygons = parseLand({
      features: [
        {
          geometry: {
            type: "Polygon",
            coordinates: [
              [
                [0, 0],
                [4, 0],
                [4, 4],
                [0, 4],
                [0, 0],
              ],
              [
                [1, 1],
                [1, 2],
                [2, 2],
                [2, 1],
                [1, 1],
              ],
            ],
          },
        },
      ],
    })

    expect(polygons).toHaveLength(1)
    expect(polygons[0]?.holes).toHaveLength(1)
    expect(polygons[0]?.holes[0]?.[0]).toEqual([1, 1])
  })

  it("unwraps a ring that crosses the antimeridian", () => {
    const unwrapped = unwrapRing([
      [170, 10],
      [179, 12],
      [-179, 12],
      [-170, 10],
    ])
    expect(unwrapped.map((pair) => pair[0])).toEqual([170, 179, 181, 190])
  })

  it("detects a ring that winds around the south pole", () => {
    const antarctica: Array<[number, number]> = [
      [-180, -70],
      [-90, -72],
      [0, -71],
      [90, -73],
      [180, -70],
      [180, -90],
      [-180, -90],
      [-180, -70],
    ]
    expect(ringContainsPole(antarctica)).toBe("south")
    expect(
      polygonIsIce({
        outer: antarctica,
        holes: [],
      })
    ).toBe(true)
  })

  it("detects a 50m polar ring that walks the south polar circle", () => {
    const antarctica: Array<[number, number]> = [
      [-180, -70],
      [-90, -72],
      [0, -71],
      [90, -73],
      [180, -70],
      [180, -89.998926],
      [90, -89.998926],
      [0, -89.998926],
      [-90, -89.998926],
      [-180, -89.998926],
      [-180, -70],
    ]
    expect(ringContainsPole(antarctica)).toBe("south")
    expect(
      polygonIsIce({
        outer: antarctica,
        holes: [],
      })
    ).toBe(true)
  })

  it("does not treat a normal continent ring as polar", () => {
    expect(
      ringContainsPole([
        [-10, 35],
        [30, 35],
        [30, 5],
        [-10, 5],
        [-10, 35],
      ])
    ).toBeNull()
  })

  it("shifts a hole so it sits near its outer ring", () => {
    const aligned = alignRingTo(
      [
        [-170, 0],
        [-169, 1],
      ],
      [
        [190, 0],
        [200, 0],
      ]
    )
    expect(aligned[0]?.[0]).toBe(190)
  })

  it("closes a polar ring through the pole after unwrapping", () => {
    const antarctica: Array<[number, number]> = [
      [-180, -70],
      [-90, -72],
      [0, -71],
      [90, -73],
      [180, -70],
      [180, -90],
      [-180, -90],
      [-180, -70],
    ]
    const prepared = preparePolarRing(antarctica, "south")
    const lons = prepared.map((pair) => pair[0])
    expect(Math.max(...lons) - Math.min(...lons)).toBeGreaterThan(350)
    expect(prepared.at(-2)?.[1]).toBe(-90)
    expect(prepared.at(-1)?.[1]).toBe(-90)
    expect(prepared.at(-1)?.[0]).toBe(prepared[0]?.[0])
  })

  it("closes a 50m polar map ring through the pole", () => {
    const antarctica: Array<[number, number]> = [
      [-180, -70],
      [-90, -72],
      [0, -71],
      [90, -73],
      [180, -70],
      [180, -89.998926],
      [90, -89.998926],
      [0, -89.998926],
      [-90, -89.998926],
      [-180, -89.998926],
      [-180, -70],
    ]
    const collection = landFeatureCollection([{ outer: antarctica, holes: [] }])
    const ring = collection.features[0]?.geometry.coordinates[0] ?? []
    expect(ring.some((pair) => pair[1] === -90)).toBe(true)
    expect(ring[0]).toEqual(ring.at(-1))
  })

  it("closes polar map rings through the pole", () => {
    const antarctica: Array<[number, number]> = [
      [-180, -70],
      [-90, -72],
      [0, -71],
      [90, -73],
      [180, -70],
      [180, -90],
      [-180, -90],
      [-180, -70],
    ]
    const collection = landFeatureCollection([{ outer: antarctica, holes: [] }])
    const ring = collection.features[0]?.geometry.coordinates[0] ?? []
    expect(ring.some((pair) => pair[1] === -90)).toBe(true)
    expect(ring[0]).toEqual(ring.at(-1))
  })

  it("cuts lake rings into land as holes", () => {
    const land = [
      {
        outer: [
          [0, 0],
          [10, 0],
          [10, 10],
          [0, 10],
          [0, 0],
        ] as Array<[number, number]>,
        holes: [],
      },
    ]
    const lakes = [
      {
        outer: [
          [3, 3],
          [7, 3],
          [7, 7],
          [3, 7],
          [3, 3],
        ] as Array<[number, number]>,
        holes: [],
      },
    ]
    const punched = punchLakeHoles(land, lakes)
    expect(punched[0]?.holes).toHaveLength(1)
    expect(punched[0]?.holes[0]?.[0]).toEqual([3, 3])
  })
})
