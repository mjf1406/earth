import type {
  CoordinateHuntSheet,
  HuntData,
  HuntMode,
} from "@/lib/teachers/coordinate-hunt"
import type { DigThroughSheet } from "@/lib/teachers/dig-through-the-earth"
import type { VoyageLogSheet } from "@/lib/teachers/voyage-log"

export type WorksheetPuzzleKind = "hunt" | "voyage" | "dig"

export type WorksheetPuzzleSheet =
  | CoordinateHuntSheet
  | VoyageLogSheet
  | DigThroughSheet

export type WorksheetPuzzleWorkerRequest =
  | { type: "data"; data: HuntData }
  | {
      type: "generate"
      id: number
      kind: "hunt"
      seed: number
      mode: HuntMode
    }
  | { type: "generate"; id: number; kind: "voyage"; seed: number }
  | { type: "generate"; id: number; kind: "dig"; seed: number }

export type WorksheetPuzzleWorkerResponse =
  | { type: "ready" }
  | { type: "sheet"; id: number; sheet: WorksheetPuzzleSheet }
  | { type: "error"; id: number; message: string }
