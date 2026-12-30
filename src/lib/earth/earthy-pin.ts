export const EARTHY_VIEW_BOX = "-152 -152 304 304"

export type EarthyView =
  | "north-america"
  | "south-america"
  | "europe"
  | "africa"
  | "asia"
  | "oceania"
  | "antarctica"

export type ViewCenter = [lon: number, lat: number, roll: number]

export const EARTHY_VIEW_CENTERS: Record<EarthyView, ViewCenter> = {
  "north-america": [-98, 18, 0],
  "south-america": [-60, -40, 0],
  europe: [15, 25, 0],
  africa: [20, -18, 0],
  asia: [92, 12, 0],
  oceania: [132, -56, 30],
  antarctica: [20, -45, 180],
}

export const EARTHY_VIEW_IDS = Object.keys(EARTHY_VIEW_CENTERS) as EarthyView[]

export type PinPosition = {
  x: number
  y: number
  visible: boolean
  z: number
}

/** Pin glyph is ~36 units tall; tip sits at (x, y). */
export const PIN_BOX = {
  left: -12,
  right: 12,
  top: -30,
  bottom: 0,
} as const

const VIEW_LIMIT = 152

export function pinPos(
  lon: number,
  lat: number,
  center: ViewCenter
): PinPosition {
  const [lon0, lat0, roll] = center
  const R = Math.PI / 180
  const f = lat * R
  const f0 = lat0 * R
  const d = (lon - lon0) * R
  const g = roll * R
  const x = Math.cos(f) * Math.sin(d)
  const y =
    Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(d)
  const z =
    Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(d)
  return {
    x: 150 * (x * Math.cos(g) - y * Math.sin(g)),
    y: -150 * (x * Math.sin(g) + y * Math.cos(g)),
    visible: z > 0,
    z,
  }
}

export function pinBoundingBox(pin: Pick<PinPosition, "x" | "y">) {
  return {
    left: pin.x + PIN_BOX.left,
    right: pin.x + PIN_BOX.right,
    top: pin.y + PIN_BOX.top,
    bottom: pin.y + PIN_BOX.bottom,
  }
}

export function pinClipped(pin: Pick<PinPosition, "x" | "y">): boolean {
  const box = pinBoundingBox(pin)
  return (
    box.left < -VIEW_LIMIT ||
    box.right > VIEW_LIMIT ||
    box.top < -VIEW_LIMIT ||
    box.bottom > VIEW_LIMIT
  )
}

export const CONTINENT_TO_VIEW: Record<string, EarthyView | undefined> = {
  Africa: "africa",
  Antarctica: "antarctica",
  Asia: "asia",
  Oceania: "oceania",
  Europe: "europe",
  "North America": "north-america",
  "South America": "south-america",
  "Seven seas (open ocean)": "antarctica",
}

export function pickEarthyView(
  lon: number,
  lat: number,
  continent: string | null | undefined
): EarthyView {
  const preferred = continent ? CONTINENT_TO_VIEW[continent] : undefined
  if (preferred) {
    const p = pinPos(lon, lat, EARTHY_VIEW_CENTERS[preferred])
    if (p.visible && !pinClipped(p)) {
      return preferred
    }
  }

  let best: { view: EarthyView; score: number } | null = null
  for (const view of EARTHY_VIEW_IDS) {
    const p = pinPos(lon, lat, EARTHY_VIEW_CENTERS[view])
    if (!p.visible) continue
    const clipped = pinClipped(p)
    const score = (clipped ? 0 : 100) + p.z
    if (!best || score > best.score) {
      best = { view, score }
    }
  }

  return best?.view ?? preferred ?? "north-america"
}

export const FACE_GLINTS = [
  { id: "left-glint", left: -98, right: -50, top: -28, bottom: 20 },
  { id: "right-glint", left: 18, right: 66, top: -28, bottom: 20 },
] as const

export const FACE_MOUTH = {
  id: "mouth",
  left: -20.5,
  right: 20.5,
  top: 71.5,
  bottom: 96.5,
} as const

type Box = { left: number; right: number; top: number; bottom: number }

export function boxesOverlap(a: Box, b: Box): boolean {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  )
}

export function pinFaceHits(pin: Pick<PinPosition, "x" | "y">): string[] {
  const box = pinBoundingBox(pin)
  const hits: string[] = []
  for (const glint of FACE_GLINTS) {
    if (boxesOverlap(box, glint)) hits.push(glint.id)
  }
  if (boxesOverlap(box, FACE_MOUTH)) hits.push(FACE_MOUTH.id)
  return hits
}
