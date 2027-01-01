import { describe, expect, it } from "vite-plus/test"

import { PAGE_MARGIN_MM } from "@/lib/teachers/page-size"
import { WORKSHEET_TEST_PAGES } from "@/lib/teachers/worksheet-pages"

import {
  hemisphereReachLabel,
  hemisphereSortLayout,
  hemisphereSortRows,
} from "./hemisphere-sort"

describe("hemisphere sort", () => {
  it("marks the seven-continent hemispheres, including partial crossings", () => {
    const rows = hemisphereSortRows("seven")
    expect(rows.map((row) => row.id)).toEqual([
      "africa",
      "antarctica",
      "asia",
      "australia",
      "europe",
      "north-america",
      "south-america",
    ])
    expect(rows.find((row) => row.id === "africa")).toMatchObject({
      north: "yes",
      south: "yes",
      east: "yes",
      west: "yes",
    })
    expect(rows.find((row) => row.id === "asia")).toMatchObject({
      south: "part",
      west: "part",
    })
    expect(rows.find((row) => row.id === "south-america")?.north).toBe("part")
    expect(hemisphereReachLabel("part")).toBe("a little")
  })

  it("keeps the strongest hemisphere value when continents combine", () => {
    const eurasia = hemisphereSortRows("six-eurasia").find(
      (row) => row.id === "eurasia"
    )
    expect(eurasia).toMatchObject({
      north: "yes",
      south: "part",
      east: "yes",
      west: "yes",
    })
    const america = hemisphereSortRows("five").find(
      (row) => row.id === "america"
    )
    expect(america).toMatchObject({
      north: "yes",
      south: "yes",
      east: "no",
      west: "yes",
    })
    expect(
      hemisphereSortRows("five").some((row) => row.id === "antarctica")
    ).toBe(false)
    const afro = hemisphereSortRows("four").find(
      (row) => row.id === "afro-eurasia"
    )
    expect(afro).toMatchObject({
      north: "yes",
      south: "yes",
      east: "yes",
      west: "yes",
    })
  })

  it("keeps both maps and the table on the page", () => {
    for (const page of WORKSHEET_TEST_PAGES) {
      const layout = hemisphereSortLayout(page)
      for (const box of [layout.northSouth, layout.eastWest]) {
        expect(box.x).toBeGreaterThanOrEqual(PAGE_MARGIN_MM - 0.01)
        expect(box.y).toBeGreaterThanOrEqual(PAGE_MARGIN_MM)
        expect(box.x + box.width).toBeLessThanOrEqual(
          page.widthMm - PAGE_MARGIN_MM + 0.01
        )
        expect(box.y + box.height).toBeLessThanOrEqual(
          page.heightMm - PAGE_MARGIN_MM
        )
      }
      expect(layout.tableTop + layout.tableHeight).toBeLessThanOrEqual(
        page.heightMm - PAGE_MARGIN_MM
      )
    }
  })
})
