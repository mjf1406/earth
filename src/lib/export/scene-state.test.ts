import { describe, expect, it } from "vite-plus/test"

import { catalogItemById } from "./catalog"
import {
  parseDiagramEditorSearch,
  sceneStateFromItem,
  sceneStateFromSearch,
  serializeDiagramEditorSearch,
} from "./scene-state"

describe("diagram editor search", () => {
  it("round-trips customized state through the URL", () => {
    const item = catalogItemById("lines-equator")
    expect(item).toBeDefined()
    const defaults = sceneStateFromItem(item!)
    const next = {
      ...defaults,
      lat: 4,
      lon: -40,
      labels: false,
      grid: true,
      primeMeridian: true,
    }
    const search = serializeDiagramEditorSearch(item!, next)
    const parsed = parseDiagramEditorSearch(search as Record<string, unknown>)
    expect(sceneStateFromSearch(item!, parsed)).toMatchObject({
      lat: 4,
      lon: -40,
      labels: false,
      grid: true,
      primeMeridian: true,
    })
  })
})
