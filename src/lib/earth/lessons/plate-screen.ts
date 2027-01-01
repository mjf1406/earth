import type { LatLon } from "../geo-math"
import type { BoundaryKind } from "../plates/types"
import type { PlateMarker } from "@/components/earth/plate-canvas"

export type PlateDiagramKind =
  | "layers"
  | "apart"
  | "dive"
  | "collide"
  | "slide"
  | "meet"
  | "hotspot"

export type PlateGlobeScreen = {
  visual: "globe"
  focusPoint: LatLon | null
  showFills: boolean
  showNames: boolean
  showBoundaries: boolean
  showEarthquakes: boolean
  showVolcanoes: boolean
  showSeafloorAge: boolean
  highlightPlate: string | null
  highlightBoundary: BoundaryKind | null
  markers: PlateMarker[]
}

export type PlateDiagramScreen = {
  visual: "diagram"
  diagram: PlateDiagramKind
}

export type PlateScreen = PlateGlobeScreen | PlateDiagramScreen

export const PLATE_WORLD: PlateGlobeScreen = {
  visual: "globe",
  focusPoint: { lat: 8, lon: -30 },
  showFills: true,
  showNames: true,
  showBoundaries: true,
  showEarthquakes: false,
  showVolcanoes: false,
  showSeafloorAge: false,
  highlightPlate: null,
  highlightBoundary: null,
  markers: [],
}
