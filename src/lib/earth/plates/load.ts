import type {
  EarthquakeCatalog,
  PlateBoundaries,
  PlateCatalog,
  TectonicPlate,
} from "./types"

export type PlateGlobeData = {
  plates: TectonicPlate[]
  boundaries: PlateBoundaries
  earthquakes: Array<[number, number]>
}

let plateDataPromise: Promise<PlateGlobeData> | null = null

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(path)
  if (!response.ok) {
    throw new Error("Could not load Earth.")
  }
  return (await response.json()) as T
}

export async function fetchPlateGlobeData(): Promise<PlateGlobeData> {
  if (!plateDataPromise) {
    plateDataPromise = Promise.all([
      fetchJson<PlateCatalog>("/data/plates.json"),
      fetchJson<PlateBoundaries>("/data/plate-boundaries.json"),
      fetchJson<EarthquakeCatalog>("/data/earthquakes.json"),
    ])
      .then(([catalog, boundaries, earthquakes]) => ({
        plates: catalog.plates,
        boundaries,
        earthquakes: earthquakes.points,
      }))
      .catch((error: unknown) => {
        plateDataPromise = null
        throw error
      })
  }
  return plateDataPromise
}
