import { describe, expect, it } from "vite-plus/test"

import { parseClassroomCountries } from "@/lib/earth/countries"
import { parseLand } from "@/lib/earth/land"
import countriesGeoText from "../../../public/data/countries.geojson?raw"
import lakesGeoText from "../../../public/data/lakes.geojson?raw"
import landGeoText from "../../../public/data/land.geojson?raw"
import microstatesGeoText from "../../../public/data/countries-microstates.geojson?raw"

import {
  angularDistance,
  generateCoordinateHunt,
  huntPointIsClear,
  type HuntData,
} from "./coordinate-hunt"

const data: HuntData = {
  land: parseLand(JSON.parse(landGeoText) as Parameters<typeof parseLand>[0]),
  lakes: parseLand(JSON.parse(lakesGeoText) as Parameters<typeof parseLand>[0]),
  countries: parseClassroomCountries(
    JSON.parse(countriesGeoText) as Parameters<
      typeof parseClassroomCountries
    >[0],
    JSON.parse(microstatesGeoText) as Parameters<
      typeof parseClassroomCountries
    >[1]
  ),
}

describe("coordinate hunt", () => {
  it("reprints seed 42 as the same mix sheet", () => {
    const sheet = generateCoordinateHunt(42, "mix", data)
    expect(
      sheet.items.map((item) => ({
        letter: item.letter,
        task: item.task,
        coordinates: item.coordinates,
        place: item.place,
      }))
    ).toEqual([
      {
        letter: "A",
        task: "plot",
        coordinates: "20° N, 100° W",
        place: "North America",
      },
      {
        letter: "B",
        task: "plot",
        coordinates: "20° S, 160° W",
        place: "Pacific Ocean",
      },
      {
        letter: "C",
        task: "plot",
        coordinates: "30° S, 70° E",
        place: "Indian Ocean",
      },
      {
        letter: "D",
        task: "plot",
        coordinates: "60° N, 70° E",
        place: "Asia",
      },
      {
        letter: "E",
        task: "read",
        coordinates: "20° S, 20° E",
        place: "Africa",
      },
      {
        letter: "F",
        task: "read",
        coordinates: "40° S, 30° E",
        place: "Indian Ocean",
      },
      {
        letter: "G",
        task: "read",
        coordinates: "60° N, 30° W",
        place: "Atlantic Ocean",
      },
      {
        letter: "H",
        task: "read",
        coordinates: "40° N, 100° E",
        place: "Asia",
      },
    ])
  }, 20000)

  it("builds the same sheet from the same seed", () => {
    const first = generateCoordinateHunt(42, "mix", data)
    const second = generateCoordinateHunt(42, "mix", data)
    expect(second).toEqual(first)
    expect(first.items).toHaveLength(8)
    expect(first.items.map((item) => item.letter)).toEqual([
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
    ])
    expect(first.items.slice(0, 4).every((item) => item.task === "plot")).toBe(
      true
    )
    expect(first.items.slice(4).every((item) => item.task === "read")).toBe(
      true
    )
  }, 20000)

  it("keeps many seeds inside the point rules", () => {
    for (let seed = 1; seed <= 25; seed += 1) {
      const sheet = generateCoordinateHunt(seed * 17, "plot", data)
      const continents = new Set<string>()
      let landCount = 0
      let oceanCount = 0
      for (const [index, item] of sheet.items.entries()) {
        expect(Math.abs(item.point.lat)).toBeLessThanOrEqual(70)
        expect(item.point.lat / 10).toBe(Math.round(item.point.lat / 10))
        expect(item.point.lon / 10).toBe(Math.round(item.point.lon / 10))
        const clear = huntPointIsClear(item.point, data)
        expect(clear?.place).toBe(item.place)
        if (item.kind === "continent") {
          landCount += 1
          continents.add(item.id)
          if (item.id === "australia") {
            expect(item.place).toBe("Australia")
          }
        } else {
          oceanCount += 1
        }
        for (const other of sheet.items.slice(index + 1)) {
          expect(
            angularDistance(item.point, other.point)
          ).toBeGreaterThanOrEqual(20)
        }
      }
      expect(landCount).toBeGreaterThanOrEqual(4)
      expect(continents.size).toBeGreaterThanOrEqual(3)
      expect(oceanCount).toBeGreaterThanOrEqual(2)
    }
  }, 20000)
})
