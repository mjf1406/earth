import { describe, expect, it } from "vite-plus/test"

import crust from "../../../../public/data/deep-time/crust.json"
import manifest from "../../../../public/data/deep-time/manifest.json"
import presentDay from "../../../../public/data/deep-time/present-day.json"
import rotationsJson from "../../../../public/data/deep-time/rotations.json"
import snapshot90 from "../../../../public/data/deep-time/snapshot-90.json"
import snapshot287 from "../../../../public/data/deep-time/snapshot-287.json"
import { pointInPolygons } from "../land"
import { angularDistanceDeg } from "../pangaea/rotation"
import fixtures from "./gplates-fixtures.json"
import { unpackPolygons, type PackedPolygon } from "./data"
import { DEEP_TIME_PERIODS, periodAt } from "./periods"
import { rotatePlateLonLat, type RotationModel } from "./rotations"
import {
  animationDurationMs,
  initialDeepTimeAge,
  mapAt,
  mapFile,
  neighboringSnapshotFiles,
  shouldAutoplayHistory,
} from "./timeline"

const rotations = rotationsJson as unknown as RotationModel
const snapshots = manifest.snapshots
const mapModules = import.meta.glob(
  "../../../../public/data/deep-time/{snapshot-*,present-day}.json",
  { eager: true }
)

const ICS_2026_06_BASES: Record<string, number> = {
  quaternary: 2.58,
  neogene: 23.04,
  paleogene: 66,
  cretaceous: 143.1,
  jurassic: 201.4,
  triassic: 251.902,
  permian: 298.9,
  carboniferous: 358.86,
  devonian: 419.62,
  silurian: 443.1,
  ordovician: 486.85,
  cambrian: 538.8,
  ediacaran: 635,
  cryogenian: 720,
  tonian: 1000,
  stenian: 1200,
  ectasian: 1400,
  calymmian: 1600,
  statherian: 1800,
}

function iceContains(lon: number, lat: number) {
  return pointInPolygons(
    unpackPolygons(presentDay.i as PackedPolygon[]),
    lon,
    lat
  )
}

function plateIds(value: unknown, found: number[] = []): number[] {
  if (Array.isArray(value)) {
    for (const item of value) plateIds(item, found)
    return found
  }
  if (value && typeof value === "object" && "p" in value) {
    found.push(Number((value as { p: number }).p))
  }
  return found
}

describe("deep-time periods", () => {
  it("covers 1800 million years ago through today with no gaps or overlaps", () => {
    expect(DEEP_TIME_PERIODS).toHaveLength(19)
    expect(DEEP_TIME_PERIODS[0]?.endMa).toBe(0)
    expect(DEEP_TIME_PERIODS[DEEP_TIME_PERIODS.length - 1]?.startMa).toBe(1800)
    for (let index = 0; index < DEEP_TIME_PERIODS.length - 1; index += 1) {
      const younger = DEEP_TIME_PERIODS[index]!
      const older = DEEP_TIME_PERIODS[index + 1]!
      expect(younger.startMa).toBe(older.endMa)
      expect(younger.displayMa).toBeGreaterThanOrEqual(younger.endMa)
      expect(younger.displayMa).toBeLessThanOrEqual(younger.startMa)
    }
    expect(periodAt(0).id).toBe("quaternary")
    expect(periodAt(250).id).toBe("triassic")
    expect(periodAt(1800).id).toBe("statherian")
  })

  it("uses the ICS chart version 2026/06 bases", () => {
    for (const period of DEEP_TIME_PERIODS) {
      expect(period.startMa).toBe(ICS_2026_06_BASES[period.id])
      expect(period.sources[0]?.label).toContain("2026/06")
    }
  })
})

describe("deep-time timeline", () => {
  it("shows one published map for each age", () => {
    expect(mapAt(0, snapshots).kind).toBe("present-day")
    expect(mapAt(1.8, snapshots).kind).toBe("present-day")
    expect(mapFile(mapAt(2, snapshots))).toBe("snapshot-6.json")
    expect(mapFile(mapAt(230, snapshots))).toBe("snapshot-218.json")
    expect(mapFile(mapAt(297, snapshots))).toBe("snapshot-287.json")
    expect(mapFile(mapAt(408.7, snapshots))).toBe("snapshot-396.json")
    expect(mapAt(409, snapshots).kind).toBe("crust-only")
    expect(mapFile(mapAt(382, snapshots))).toBe("snapshot-368.json")
  })

  it("gives each shared map boundary to the younger map", () => {
    const ordered = [...snapshots].sort(
      (left, right) => right.start - left.start
    )
    for (let index = 0; index < ordered.length - 1; index += 1) {
      const older = ordered[index]!
      const younger = ordered[index + 1]!
      expect(older.end).toBe(younger.start)
      expect(mapFile(mapAt(older.end, snapshots))).toBe(younger.file)
    }
    expect(mapAt(1.8, snapshots).kind).toBe("present-day")
  })

  it("places every mapped stop inside one map, away from a boundary", () => {
    for (const period of DEEP_TIME_PERIODS) {
      if (period.displayMa > 408.7) continue
      const selection = mapAt(period.displayMa, snapshots)
      expect(selection.kind).not.toBe("crust-only")
      if (selection.kind === "snapshot") {
        expect(period.displayMa).toBeLessThan(selection.snapshot.start)
        expect(period.displayMa).toBeGreaterThan(selection.snapshot.end)
      }
    }
  })

  it("preloads the current map and the maps on each side", () => {
    const files = neighboringSnapshotFiles(250, snapshots)
    expect(files).toContain("snapshot-255.json")
    expect(files.length).toBeGreaterThan(1)
    expect(neighboringSnapshotFiles(0, snapshots)).toContain("present-day.json")
  })

  it("skips autoplay and long animation when motion is reduced", () => {
    expect(shouldAutoplayHistory(true)).toBe(false)
    expect(shouldAutoplayHistory(false)).toBe(true)
    expect(initialDeepTimeAge(true)).toBe(0)
    expect(initialDeepTimeAge(false)).toBe(1800)
    expect(animationDurationMs(1800, 0, true)).toBe(0)
    expect(animationDurationMs(250, 200, false)).toBeGreaterThanOrEqual(1500)
    expect(animationDurationMs(1800, 0, false)).toBeLessThanOrEqual(8000)
  })
})

function packedLongitudes(value: unknown, found: number[] = []): number[] {
  if (Array.isArray(value)) {
    if (
      value.length >= 2 &&
      value.every((item) => typeof item === "number") &&
      value.length % 2 === 0
    ) {
      for (let index = 0; index < value.length; index += 2) {
        found.push(value[index] as number)
      }
      return found
    }
    for (const item of value) packedLongitudes(item, found)
    return found
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value)) packedLongitudes(item, found)
  }
  return found
}

describe("deep-time packed coordinates", () => {
  it("stores longitudes between -180 and 180", () => {
    const longitudes = [
      ...packedLongitudes(crust),
      ...packedLongitudes(snapshot90),
    ]
    expect(longitudes.length).toBeGreaterThan(100)
    for (const lon of longitudes) {
      expect(lon).toBeGreaterThanOrEqual(-180)
      expect(lon).toBeLessThanOrEqual(180)
    }
  })
})

describe("deep-time maps", () => {
  it("keeps ice on the Permian stop and on the present-day map", () => {
    expect(snapshot287.i.length).toBeGreaterThan(0)
    expect(presentDay.lm.length).toBeGreaterThan(0)
    expect(presentDay.m.length).toBeGreaterThan(0)
    expect(presentDay.i.length).toBeGreaterThan(0)
    expect(iceContains(-40, 72)).toBe(true)
    expect(iceContains(90, -80)).toBe(true)
    expect(iceContains(-110, -79)).toBe(true)
    expect(iceContains(-175, -81)).toBe(true)
    expect(iceContains(-60, -78)).toBe(true)
    expect(iceContains(10, 25)).toBe(false)
  })

  it("uses only plate IDs that have rotations", () => {
    const maps = Object.values(mapModules)
    expect(maps.length).toBeGreaterThan(20)
    for (const packed of maps) {
      for (const plate of plateIds(packed)) {
        expect(rotations.plates[String(plate)]).toBeDefined()
      }
    }
  })
})

describe("deep-time rotations", () => {
  it("matches GPlates Web Service reconstructions within half a degree", () => {
    for (const fixture of fixtures) {
      for (const point of fixture.points) {
        const moved = rotatePlateLonLat(
          rotations,
          point.plate,
          [point.lon, point.lat],
          fixture.age
        )
        const error = angularDistanceDeg(moved, [
          point.paleoLon,
          point.paleoLat,
        ])
        expect(error).toBeLessThan(0.5)
      }
    }
  })
})
