/// <reference types="node" />
import { readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vite-plus/test"

import boundaries from "../../../../public/data/plate-boundaries.json"
import platesJson from "../../../../public/data/plates.json"

import {
  hawaiiNear,
  himalayasNear,
  lessonClickMatches,
  marianaTrenchNear,
  oldFloorNear,
  ringOfFireNear,
  volcanoNear,
  youngFloorNear,
} from "./lesson-pick"
import type { PlateBoundaries, PlateCatalog } from "./types"

const plates = (platesJson as unknown as PlateCatalog).plates
const plateBoundaries = boundaries as unknown as PlateBoundaries
const seafloorAge = new Uint8Array(
  readFileSync(
    path.resolve(
      path.dirname(fileURLToPath(import.meta.url)),
      "../../../../public/data/seafloor-age.bin"
    )
  )
)
const data = { plates, boundaries: plateBoundaries, seafloorAge }

describe("lesson picking", () => {
  it("accepts classroom clicks for plates, ridges, and places", () => {
    expect(lessonClickMatches("pacific", { lat: 0, lon: -150 }, data)).toBe(
      true
    )
    expect(
      lessonClickMatches("atlantic-ridge", { lat: 0, lon: -25 }, data)
    ).toBe(true)
    expect(hawaiiNear({ lat: 19.5, lon: -155.5 })).toBe(true)
    expect(himalayasNear({ lat: 28, lon: 84 })).toBe(true)
    expect(marianaTrenchNear({ lat: 11.3, lon: 142.2 })).toBe(true)
    expect(hawaiiNear({ lat: 0, lon: 0 })).toBe(false)
  })

  it("finds young floor near the ridge and old floor farther away", () => {
    expect(youngFloorNear(seafloorAge, { lat: 0, lon: -25 })).toBe(true)
    expect(oldFloorNear(seafloorAge, { lat: 0, lon: -40 })).toBe(true)
    expect(youngFloorNear(seafloorAge, { lat: 40, lon: -100 })).toBe(false)
  })

  it("accepts a Ring of Fire click on a Pacific diving edge", () => {
    expect(ringOfFireNear(plateBoundaries, { lat: -23, lon: -70 })).toBe(true)
    expect(ringOfFireNear(plateBoundaries, { lat: 0, lon: -25 })).toBe(false)
  })

  it("picks the nearest volcano when markers sit close together", () => {
    expect(volcanoNear({ lat: 19.48, lon: -155.61 })?.name).toBe("Mauna Loa")
    expect(volcanoNear({ lat: 19.42, lon: -155.29 })?.name).toBe("Kilauea")
    expect(volcanoNear({ lat: 63.98, lon: -19.7 })?.name).toBe("Hekla")
    expect(volcanoNear({ lat: 63.63, lon: -19.62 })?.name).toBe(
      "Eyjafjallajökull"
    )
    expect(volcanoNear({ lat: 0, lon: 0 })).toBeNull()
  })
})
