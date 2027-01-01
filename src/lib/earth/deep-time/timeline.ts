export const DEEP_TIME_MAX_MA = 1800
export const PALEOGEOGRAPHY_FROM_MA = 408.7
export const PALEOGEOGRAPHY_TO_MA = 1.8
export const PRESENT_DAY_FILE = "present-day.json"

export type SnapshotRef = {
  age: number
  start: number
  end: number
  file: string
}

export type MapSelection =
  | {
      kind: "present-day"
      file: string
      start: number
      end: number
    }
  | {
      kind: "snapshot"
      snapshot: SnapshotRef
    }
  | {
      kind: "crust-only"
    }

export function clampDeepTimeAge(ageMa: number): number {
  if (!Number.isFinite(ageMa)) return 0
  return Math.min(DEEP_TIME_MAX_MA, Math.max(0, ageMa))
}

export function prefersReducedMotion(
  matches = typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
): boolean {
  return matches
}

export function initialDeepTimeAge(reducedMotion: boolean): number {
  return reducedMotion ? 0 : DEEP_TIME_MAX_MA
}

export function shouldAutoplayHistory(reducedMotion: boolean): boolean {
  return !reducedMotion
}

export function animationDurationMs(
  fromMa: number,
  toMa: number,
  reducedMotion: boolean
): number {
  if (reducedMotion) return 0
  const span = Math.abs(clampDeepTimeAge(toMa) - clampDeepTimeAge(fromMa))
  if (span < 0.05) return 0
  return Math.min(8000, Math.max(1500, 1500 + span * 3.2))
}

function orderedSnapshots(snapshots: SnapshotRef[]) {
  return [...snapshots].sort((left, right) => right.start - left.start)
}

/** One published map for this age. Shared boundaries belong to the younger map. */
export function mapAt(ageMa: number, snapshots: SnapshotRef[]): MapSelection {
  const age = clampDeepTimeAge(ageMa)
  if (age <= PALEOGEOGRAPHY_TO_MA) {
    return {
      kind: "present-day",
      file: PRESENT_DAY_FILE,
      start: PALEOGEOGRAPHY_TO_MA,
      end: 0,
    }
  }
  if (age > PALEOGEOGRAPHY_FROM_MA) return { kind: "crust-only" }
  for (const snapshot of snapshots) {
    if (snapshot.end < age && age <= snapshot.start) {
      return { kind: "snapshot", snapshot }
    }
  }
  return { kind: "crust-only" }
}

export function mapFile(selection: MapSelection): string | null {
  if (selection.kind === "present-day") return selection.file
  if (selection.kind === "snapshot") return selection.snapshot.file
  return null
}

export function crustOpacity(selection: MapSelection): number {
  return selection.kind === "crust-only" ? 1 : 0.28
}

export function neighboringSnapshotFiles(
  ageMa: number,
  snapshots: SnapshotRef[]
): string[] {
  const selection = mapAt(ageMa, snapshots)
  const ordered = orderedSnapshots(snapshots)
  const files = [...ordered.map((item) => item.file), PRESENT_DAY_FILE]
  const current = mapFile(selection)
  if (!current) {
    return ordered[0] ? [ordered[0].file] : []
  }
  const index = files.indexOf(current)
  return files.slice(Math.max(0, index - 1), index + 2)
}

export function formatMapSpan(startMa: number, endMa: number): string {
  const older = formatSpanAge(startMa)
  if (endMa <= 0) return `Map covers ${older} to today`
  return `Map covers ${older} to ${formatSpanAge(endMa)}`
}

function formatSpanAge(ageMa: number): string {
  if (ageMa < 10) return `${ageMa.toFixed(1)} million years ago`
  return `${Math.round(ageMa)} million years ago`
}
