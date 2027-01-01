import type { LonLat } from "@/lib/earth/land"

export type BoundaryKind = "apart" | "together" | "slide"

export type PlatePolygon = {
  outer: LonLat[]
  holes: LonLat[][]
}

export type TectonicPlate = {
  id: string
  code: string
  name: string
  polygons: PlatePolygon[]
}

export type PlateCatalog = {
  plates: TectonicPlate[]
}

export type PlateBoundaries = Record<BoundaryKind, LonLat[][]>

export type EarthquakeCatalog = {
  points: Array<[number, number]>
}

export const BOUNDARY_KINDS: BoundaryKind[] = ["apart", "together", "slide"]

export const BOUNDARY_LABELS: Record<BoundaryKind, string> = {
  apart: "Moving apart",
  together: "Coming together",
  slide: "Sliding past",
}

export const BOUNDARY_COLORS: Record<BoundaryKind, string> = {
  apart: "#F0E442",
  together: "#E69F00",
  slide: "#56B4E9",
}

export const PLATE_FILL: Record<string, string> = {
  pacific: "#0072B2",
  "north-america": "#CC79A7",
  "south-america": "#56B4E9",
  africa: "#D55E00",
  eurasia: "#E69F00",
  antarctica: "#E8F4FC",
  australia: "#009E73",
  nazca: "#882255",
  india: "#F97316",
  arabia: "#A3E635",
  caribbean: "#C084FC",
  cocos: "#FB7185",
  "philippine-sea": "#38BDF8",
  scotia: "#67E8F9",
  "juan-de-fuca": "#FDE047",
}

export const MAJOR_PLATE_IDS = [
  "pacific",
  "north-america",
  "south-america",
  "africa",
  "eurasia",
  "antarctica",
  "australia",
  "nazca",
  "india",
  "arabia",
  "caribbean",
  "cocos",
  "philippine-sea",
] as const

export const FOUND_PLATE_FILL = "#F0E442"
export const DEFAULT_PLATE_FILL = "#94A3B8"
