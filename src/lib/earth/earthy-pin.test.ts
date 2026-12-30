import { describe, expect, it } from "vite-plus/test"

import { earthyCountries, earthyZones } from "./earthy-data"
import { countryFromTimeZone } from "./earthy-country"
import { EARTHY_VIEW_CENTERS, pinPos, pickEarthyView } from "./earthy-pin"

describe("earthy pin", () => {
  it("places the view center on the origin of that view", () => {
    const [lon, lat] = EARTHY_VIEW_CENTERS.africa
    const pin = pinPos(lon, lat, EARTHY_VIEW_CENTERS.africa)
    expect(pin.visible).toBe(true)
    expect(pin.x).toBeCloseTo(0, 0)
    expect(pin.y).toBeCloseTo(0, 0)
  })

  it("hides pins on the far side of the globe", () => {
    const pin = pinPos(-120, -30, EARTHY_VIEW_CENTERS.asia)
    expect(pin.visible).toBe(false)
  })

  it("resolves legacy zone aliases", () => {
    expect(countryFromTimeZone("Asia/Calcutta")).toBe("IN")
    expect(earthyZones["Asia/Calcutta"]).toBe("IN")
  })

  it("keeps every country pin visible in its assigned view", () => {
    for (const [code, country] of Object.entries(earthyCountries)) {
      const pin = pinPos(
        country.lon,
        country.lat,
        EARTHY_VIEW_CENTERS[country.view]
      )
      expect(pin.visible, `${code} on ${country.view}`).toBe(true)
    }
  })

  it("assigns views that remain visible", () => {
    const view = pickEarthyView(-51.73, 64.18, "North America")
    expect(pinPos(-51.73, 64.18, EARTHY_VIEW_CENTERS[view]).visible).toBe(true)
  })
})
