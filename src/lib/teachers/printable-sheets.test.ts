import { describe, expect, it } from "vite-plus/test"

import { PRINTABLE_SHEET_FILES } from "./printable-sheets"

const sheetSources = import.meta.glob("../../components/teachers/*-sheet.tsx", {
  eager: true,
  query: "?raw",
  import: "default",
}) as Record<string, string>

const frameSources = import.meta.glob(
  "../../components/teachers/worksheet-frame.tsx",
  {
    eager: true,
    query: "?raw",
    import: "default",
  }
) as Record<string, string>

function fileName(path: string): string {
  return path.split("/").at(-1) ?? path
}

describe("printable sheets", () => {
  it("registers every teacher sheet module", () => {
    const discovered = Object.keys(sheetSources).map(fileName).sort()
    expect(discovered).toEqual([...PRINTABLE_SHEET_FILES].sort())
  })

  it("requires the shared WorksheetBrand stamp on every sheet", () => {
    for (const file of PRINTABLE_SHEET_FILES) {
      const source = Object.entries(sheetSources).find(([path]) =>
        path.endsWith(file)
      )?.[1]
      expect(source, `${file} should be registered`).toBeDefined()
      expect(
        source?.includes("WorksheetBrand") || source?.includes("WorksheetFrame")
      ).toBe(true)
    }
  })

  it("stamps WorksheetBrand from the shared worksheet frame", () => {
    const frame = Object.values(frameSources)[0]
    expect(frame).toContain("WorksheetBrand")
  })
})
