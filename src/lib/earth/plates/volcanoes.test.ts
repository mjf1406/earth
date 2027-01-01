import { describe, expect, it } from "vite-plus/test"

import { VOLCANO_SETTINGS, VOLCANOES } from "./volcanoes"

describe("classroom volcanoes", () => {
  it("gives every volcano a place, setting, and short fact", () => {
    const names = new Set<string>()
    for (const volcano of VOLCANOES) {
      expect(volcano.name.length).toBeGreaterThan(0)
      expect(volcano.place.length).toBeGreaterThan(0)
      expect(volcano.info.length).toBeGreaterThan(0)
      expect(VOLCANO_SETTINGS).toContain(volcano.setting)
      expect(names.has(volcano.name)).toBe(false)
      names.add(volcano.name)
    }
    expect(VOLCANOES.length).toBeGreaterThan(0)
  })
})
