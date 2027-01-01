import { wrapLongitude } from "@/lib/earth/geo-math"

export const SEAFLOOR_AGE_WIDTH = 720
export const SEAFLOOR_AGE_HEIGHT = 360
export const SEAFLOOR_AGE_NO_DATA = 255

export type SeafloorAgeGrid = Uint8Array

let seafloorAgePromise: Promise<SeafloorAgeGrid> | null = null

export function seafloorAgeIndex(lat: number, lon: number): number {
  const wrapped = wrapLongitude(lon)
  const col = Math.min(
    SEAFLOOR_AGE_WIDTH - 1,
    Math.max(0, Math.floor(((wrapped + 180) / 360) * SEAFLOOR_AGE_WIDTH))
  )
  const row = Math.min(
    SEAFLOOR_AGE_HEIGHT - 1,
    Math.max(0, Math.floor(((90 - lat) / 180) * SEAFLOOR_AGE_HEIGHT))
  )
  return row * SEAFLOOR_AGE_WIDTH + col
}

/** Age of the ocean floor in millions of years, or null on land and gaps. */
export function seafloorAgeAt(
  grid: SeafloorAgeGrid,
  lat: number,
  lon: number
): number | null {
  const value = grid[seafloorAgeIndex(lat, lon)]
  if (value == null || value === SEAFLOOR_AGE_NO_DATA) return null
  return value
}

export async function fetchSeafloorAge(): Promise<SeafloorAgeGrid> {
  if (!seafloorAgePromise) {
    seafloorAgePromise = fetch("/data/seafloor-age.bin")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load Earth.")
        const buffer = await response.arrayBuffer()
        const grid = new Uint8Array(buffer)
        if (grid.length !== SEAFLOOR_AGE_WIDTH * SEAFLOOR_AGE_HEIGHT) {
          throw new Error("Could not load Earth.")
        }
        return grid
      })
      .catch((error: unknown) => {
        seafloorAgePromise = null
        throw error
      })
  }
  return seafloorAgePromise
}

/** Colorblind-safe scale from young gold to old purple. */
export const SEAFLOOR_AGE_STOPS: Array<{ age: number; color: string }> = [
  { age: 0, color: "#FDE047" },
  { age: 40, color: "#F59E0B" },
  { age: 80, color: "#D97706" },
  { age: 120, color: "#9F1239" },
  { age: 180, color: "#4C1D95" },
]

export function seafloorAgeColor(age: number): string {
  if (age <= SEAFLOOR_AGE_STOPS[0]!.age) return SEAFLOOR_AGE_STOPS[0]!.color
  for (let index = 1; index < SEAFLOOR_AGE_STOPS.length; index += 1) {
    const previous = SEAFLOOR_AGE_STOPS[index - 1]!
    const next = SEAFLOOR_AGE_STOPS[index]!
    if (age <= next.age) {
      return age - previous.age < next.age - age ? previous.color : next.color
    }
  }
  return SEAFLOOR_AGE_STOPS.at(-1)!.color
}
