import type { NamedLineId } from "@/lib/earth/geo-math"
import type { LandPolygon } from "@/lib/earth/land"

import type { PaperGlobeDrawing, PaperGlobeGeometry } from "./drawing"
import type { LineMarker } from "./markers"
import type { PageSize } from "./page-size"
import type { SolidId } from "./solids"

export type PaperGlobeWorkerRequest =
  | { type: "land"; land: LandPolygon[]; lakes: LandPolygon[] }
  | {
      type: "build"
      id: number
      solidId: SolidId
      page: PageSize
      lineIds: NamedLineId[]
    }
  | { type: "markers"; id: number; lineIds: NamedLineId[] }

export type PaperGlobeWorkerResponse =
  | { type: "landed" }
  | {
      type: "drawing"
      id: number
      geometry: PaperGlobeGeometry
      drawing: PaperGlobeDrawing
    }
  | {
      type: "markers"
      id: number
      markers: LineMarker[]
      answerMarkers: LineMarker[]
    }
  | { type: "error"; id: number; message: string }
