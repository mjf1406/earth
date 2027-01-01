import type { PlatesSandboxView } from "./sequence"

export type PlatesSandboxSearch = {
  view?: PlatesSandboxView
}

const VIEWS = new Set<PlatesSandboxView>([
  "layers",
  "seafloor",
  "plates",
  "earthquakes",
  "volcanoes",
  "mountains",
])

export function parsePlatesSandboxSearch(
  search: Record<string, unknown>
): PlatesSandboxSearch {
  const view = search.view
  if (typeof view === "string" && VIEWS.has(view as PlatesSandboxView)) {
    return { view: view as PlatesSandboxView }
  }
  return {}
}
