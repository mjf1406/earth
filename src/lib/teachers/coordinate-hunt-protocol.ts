import type {
  CoordinateHuntSheet,
  HuntData,
  HuntMode,
} from "@/lib/teachers/coordinate-hunt"

export type CoordinateHuntWorkerRequest =
  | { type: "data"; data: HuntData }
  | { type: "generate"; id: number; seed: number; mode: HuntMode }

export type CoordinateHuntWorkerResponse =
  | { type: "ready" }
  | { type: "sheet"; id: number; sheet: CoordinateHuntSheet }
  | { type: "error"; id: number; message: string }
