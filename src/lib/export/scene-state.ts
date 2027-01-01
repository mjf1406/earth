import {
  CONTINENT_MODEL_ORDER,
  type ContinentModelId,
  type DisplayedContinentId,
} from "@/lib/earth/continents"
import {
  CONTINENT_IDS,
  OCEAN_IDS,
  type NamedLineId,
  type OceanId,
} from "@/lib/earth/geo-math"
import {
  CLASSROOM_PROJECTIONS,
  type ProjectionId,
} from "@/lib/earth/projections"

import type { ExportCatalogItem, SceneId } from "./types"

export type DiagramView = "globe" | "map"
export type HemisphereTint = "north-south" | "east-west" | "all"
export type HemisphereSplit = "north-south" | "east-west"
export type MorphKind = "equirectangular" | "mercator"
export type HighlightOcean = OceanId | "world"

export type SceneState = {
  scene: SceneId
  view: DiagramView
  lat: number
  lon: number
  projection: ProjectionId | "equirectangular"
  labels: boolean
  grid: boolean
  equator: boolean
  primeMeridian: boolean
  tropics: boolean
  polarCircles: boolean
  dateLine: boolean
  latitudeLines: boolean
  longitudeLines: boolean
  degreeLabels: boolean
  highlightContinent: DisplayedContinentId | null
  highlightOcean: HighlightOcean | null
  continentModel: ContinentModelId
  continentFills: boolean
  oceanFills: boolean
  split: HemisphereSplit | null
  splitAmount: number
  hemisphereTint: HemisphereTint | null
  blank: boolean
  morphKind: MorphKind
  shape: "sphere" | "exaggerated"
  drawProgress: number
  time: number
}

export type DiagramEditorSearch = {
  view?: DiagramView
  lat?: number
  lon?: number
  projection?: string
  labels?: boolean
  grid?: boolean
  equator?: boolean
  prime_meridian?: boolean
  tropics?: boolean
  polar_circles?: boolean
  date_line?: boolean
  latitude?: boolean
  longitude?: boolean
  degrees?: boolean
  continent?: string
  ocean?: string
  model?: ContinentModelId
  fills?: boolean
  ocean_fills?: boolean
  split?: HemisphereSplit
  split_amount?: number
  tint?: HemisphereTint
  blank?: boolean
  morph?: MorphKind
  shape?: "sphere" | "exaggerated"
}

const PROJECTION_IDS = new Set<string>([
  "equirectangular",
  ...CLASSROOM_PROJECTIONS.map((projection) => projection.id),
])
const CONTINENT_SET = new Set<string>([
  ...CONTINENT_IDS,
  "eurasia",
  "americas",
  "america",
  "oceania",
  "afro-eurasia",
])
const OCEAN_SET = new Set<string>([...OCEAN_IDS, "world"])
const MODEL_SET = new Set<string>(CONTINENT_MODEL_ORDER)

function presetRecord(
  item: ExportCatalogItem
): Record<string, string | number | boolean> {
  return item.preset ?? {}
}

function presetNumber(
  preset: Record<string, string | number | boolean>,
  key: string,
  fallback: number
): number {
  const value = preset[key]
  return typeof value === "number" && Number.isFinite(value) ? value : fallback
}

function presetString(
  preset: Record<string, string | number | boolean>,
  key: string,
  fallback: string
): string {
  const value = preset[key]
  return typeof value === "string" && value.trim() !== "" ? value : fallback
}

function presetBool(
  preset: Record<string, string | number | boolean>,
  key: string,
  fallback: boolean
): boolean {
  const value = preset[key]
  return typeof value === "boolean" ? value : fallback
}

function parseString(value: unknown): string | undefined {
  if (typeof value === "string" && value.trim() !== "") return value.trim()
  return undefined
}

function parseNumber(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim() !== "") {
    const next = Number(value)
    if (Number.isFinite(next)) return next
  }
  return undefined
}

function parseBool(value: unknown): boolean | undefined {
  if (typeof value === "boolean") return value
  if (value === "true" || value === "1") return true
  if (value === "false" || value === "0") return false
  return undefined
}

function defaultState(item: ExportCatalogItem): SceneState {
  const view: DiagramView = item.scene === "map" ? "map" : "globe"
  return {
    scene: item.scene,
    view,
    lat: 12,
    lon: 20,
    projection: "equal-earth",
    labels: false,
    grid: item.scene === "map",
    equator: false,
    primeMeridian: false,
    tropics: false,
    polarCircles: false,
    dateLine: false,
    latitudeLines: false,
    longitudeLines: false,
    degreeLabels: false,
    highlightContinent: null,
    highlightOcean: null,
    continentModel: "seven",
    continentFills: false,
    oceanFills: false,
    split: null,
    splitAmount: 0,
    hemisphereTint: null,
    blank: false,
    morphKind: "equirectangular",
    shape: "sphere",
    drawProgress: 1,
    time: 0,
  }
}

export function sceneStateFromItem(item: ExportCatalogItem): SceneState {
  const preset = presetRecord(item)
  const state = defaultState(item)
  const viewRaw = presetString(preset, "view", state.view)
  const projectionRaw = presetString(preset, "projection", state.projection)
  const continentRaw = presetString(preset, "highlightContinent", "")
  const oceanRaw = presetString(preset, "highlightOcean", "")
  const splitRaw = presetString(preset, "split", "")
  const tintRaw = presetString(preset, "hemisphereTint", "")
  const morphRaw = presetString(preset, "morphKind", state.morphKind)
  const shapeRaw = presetString(preset, "shape", state.shape)

  return {
    ...state,
    view: viewRaw === "map" || viewRaw === "globe" ? viewRaw : state.view,
    lat: presetNumber(preset, "lat", state.lat),
    lon: presetNumber(preset, "lon", state.lon),
    projection: PROJECTION_IDS.has(projectionRaw)
      ? (projectionRaw as SceneState["projection"])
      : state.projection,
    labels: presetBool(preset, "labels", state.labels),
    grid: presetBool(preset, "grid", state.grid),
    equator: presetBool(preset, "equator", state.equator),
    primeMeridian: presetBool(preset, "primeMeridian", state.primeMeridian),
    tropics: presetBool(preset, "tropics", state.tropics),
    polarCircles: presetBool(preset, "polarCircles", state.polarCircles),
    dateLine: presetBool(preset, "dateLine", state.dateLine),
    latitudeLines: presetBool(preset, "latitudeLines", state.latitudeLines),
    longitudeLines: presetBool(preset, "longitudeLines", state.longitudeLines),
    degreeLabels: presetBool(preset, "degreeLabels", state.degreeLabels),
    highlightContinent: CONTINENT_SET.has(continentRaw)
      ? (continentRaw as DisplayedContinentId)
      : null,
    highlightOcean: OCEAN_SET.has(oceanRaw)
      ? (oceanRaw as HighlightOcean)
      : null,
    continentFills: presetBool(preset, "continentFills", state.continentFills),
    oceanFills: presetBool(preset, "oceanFills", state.oceanFills),
    split:
      splitRaw === "north-south" || splitRaw === "east-west" ? splitRaw : null,
    splitAmount: presetNumber(preset, "splitAmount", state.splitAmount),
    hemisphereTint:
      tintRaw === "north-south" || tintRaw === "east-west" || tintRaw === "all"
        ? tintRaw
        : null,
    blank: presetBool(preset, "blank", state.blank),
    morphKind:
      morphRaw === "mercator" || morphRaw === "equirectangular"
        ? morphRaw
        : state.morphKind,
    shape: shapeRaw === "exaggerated" ? "exaggerated" : "sphere",
  }
}

export function parseDiagramEditorSearch(
  search: Record<string, unknown>
): DiagramEditorSearch {
  const out: DiagramEditorSearch = {}
  const view = parseString(search.view)
  if (view === "globe" || view === "map") out.view = view
  const lat = parseNumber(search.lat)
  if (lat != null) out.lat = lat
  const lon = parseNumber(search.lon)
  if (lon != null) out.lon = lon
  const projection = parseString(search.projection)
  if (projection && PROJECTION_IDS.has(projection)) out.projection = projection
  const labels = parseBool(search.labels)
  if (labels != null) out.labels = labels
  const grid = parseBool(search.grid)
  if (grid != null) out.grid = grid
  const equator = parseBool(search.equator)
  if (equator != null) out.equator = equator
  const prime = parseBool(search.prime_meridian)
  if (prime != null) out.prime_meridian = prime
  const tropics = parseBool(search.tropics)
  if (tropics != null) out.tropics = tropics
  const polar = parseBool(search.polar_circles)
  if (polar != null) out.polar_circles = polar
  const dateLine = parseBool(search.date_line)
  if (dateLine != null) out.date_line = dateLine
  const latitude = parseBool(search.latitude)
  if (latitude != null) out.latitude = latitude
  const longitude = parseBool(search.longitude)
  if (longitude != null) out.longitude = longitude
  const degrees = parseBool(search.degrees)
  if (degrees != null) out.degrees = degrees
  const continent = parseString(search.continent)
  if (continent && CONTINENT_SET.has(continent)) out.continent = continent
  const ocean = parseString(search.ocean)
  if (ocean && OCEAN_SET.has(ocean)) out.ocean = ocean
  const model = parseString(search.model)
  if (model && MODEL_SET.has(model)) out.model = model as ContinentModelId
  const fills = parseBool(search.fills)
  if (fills != null) out.fills = fills
  const oceanFills = parseBool(search.ocean_fills)
  if (oceanFills != null) out.ocean_fills = oceanFills
  if (search.split === "north-south" || search.split === "east-west") {
    out.split = search.split
  }
  const splitAmount = parseNumber(search.split_amount)
  if (splitAmount != null) out.split_amount = splitAmount
  if (
    search.tint === "north-south" ||
    search.tint === "east-west" ||
    search.tint === "all"
  ) {
    out.tint = search.tint
  }
  const blank = parseBool(search.blank)
  if (blank != null) out.blank = blank
  if (search.morph === "equirectangular" || search.morph === "mercator") {
    out.morph = search.morph
  }
  if (search.shape === "sphere" || search.shape === "exaggerated") {
    out.shape = search.shape
  }
  return out
}

export function sceneStateFromSearch(
  item: ExportCatalogItem,
  search: DiagramEditorSearch
): SceneState {
  const defaults = sceneStateFromItem(item)
  return {
    ...defaults,
    view: search.view ?? defaults.view,
    lat: search.lat ?? defaults.lat,
    lon: search.lon ?? defaults.lon,
    projection:
      search.projection && PROJECTION_IDS.has(search.projection)
        ? (search.projection as SceneState["projection"])
        : defaults.projection,
    labels: search.labels ?? defaults.labels,
    grid: search.grid ?? defaults.grid,
    equator: search.equator ?? defaults.equator,
    primeMeridian: search.prime_meridian ?? defaults.primeMeridian,
    tropics: search.tropics ?? defaults.tropics,
    polarCircles: search.polar_circles ?? defaults.polarCircles,
    dateLine: search.date_line ?? defaults.dateLine,
    latitudeLines: search.latitude ?? defaults.latitudeLines,
    longitudeLines: search.longitude ?? defaults.longitudeLines,
    degreeLabels: search.degrees ?? defaults.degreeLabels,
    highlightContinent:
      search.continent && CONTINENT_SET.has(search.continent)
        ? (search.continent as DisplayedContinentId)
        : defaults.highlightContinent,
    highlightOcean:
      search.ocean && OCEAN_SET.has(search.ocean)
        ? (search.ocean as HighlightOcean)
        : defaults.highlightOcean,
    continentModel: search.model ?? defaults.continentModel,
    continentFills: search.fills ?? defaults.continentFills,
    oceanFills: search.ocean_fills ?? defaults.oceanFills,
    split: search.split ?? defaults.split,
    splitAmount: search.split_amount ?? defaults.splitAmount,
    hemisphereTint: search.tint ?? defaults.hemisphereTint,
    blank: search.blank ?? defaults.blank,
    morphKind: search.morph ?? defaults.morphKind,
    shape: search.shape ?? defaults.shape,
  }
}

function omitEqual<T>(value: T, fallback: T): T | undefined {
  return value === fallback ? undefined : value
}

export function serializeDiagramEditorSearch(
  item: ExportCatalogItem,
  state: SceneState
): DiagramEditorSearch {
  const defaults = sceneStateFromItem(item)
  const out: DiagramEditorSearch = {}
  const view = omitEqual(state.view, defaults.view)
  if (view) out.view = view
  const lat = omitEqual(state.lat, defaults.lat)
  if (lat != null) out.lat = lat
  const lon = omitEqual(state.lon, defaults.lon)
  if (lon != null) out.lon = lon
  const projection = omitEqual(state.projection, defaults.projection)
  if (projection) out.projection = projection
  const labels = omitEqual(state.labels, defaults.labels)
  if (labels != null) out.labels = labels
  const grid = omitEqual(state.grid, defaults.grid)
  if (grid != null) out.grid = grid
  const equator = omitEqual(state.equator, defaults.equator)
  if (equator != null) out.equator = equator
  const prime = omitEqual(state.primeMeridian, defaults.primeMeridian)
  if (prime != null) out.prime_meridian = prime
  const tropics = omitEqual(state.tropics, defaults.tropics)
  if (tropics != null) out.tropics = tropics
  const polar = omitEqual(state.polarCircles, defaults.polarCircles)
  if (polar != null) out.polar_circles = polar
  const dateLine = omitEqual(state.dateLine, defaults.dateLine)
  if (dateLine != null) out.date_line = dateLine
  const latitude = omitEqual(state.latitudeLines, defaults.latitudeLines)
  if (latitude != null) out.latitude = latitude
  const longitude = omitEqual(state.longitudeLines, defaults.longitudeLines)
  if (longitude != null) out.longitude = longitude
  const degrees = omitEqual(state.degreeLabels, defaults.degreeLabels)
  if (degrees != null) out.degrees = degrees
  if (
    state.highlightContinent &&
    state.highlightContinent !== defaults.highlightContinent
  ) {
    out.continent = state.highlightContinent
  }
  if (
    state.highlightOcean &&
    state.highlightOcean !== defaults.highlightOcean
  ) {
    out.ocean = state.highlightOcean
  }
  const model = omitEqual(state.continentModel, defaults.continentModel)
  if (model) out.model = model
  const fills = omitEqual(state.continentFills, defaults.continentFills)
  if (fills != null) out.fills = fills
  const oceanFills = omitEqual(state.oceanFills, defaults.oceanFills)
  if (oceanFills != null) out.ocean_fills = oceanFills
  if (state.split && state.split !== defaults.split) out.split = state.split
  const splitAmount = omitEqual(state.splitAmount, defaults.splitAmount)
  if (splitAmount != null) out.split_amount = splitAmount
  if (
    state.hemisphereTint &&
    state.hemisphereTint !== defaults.hemisphereTint
  ) {
    out.tint = state.hemisphereTint
  }
  const blank = omitEqual(state.blank, defaults.blank)
  if (blank != null) out.blank = blank
  const morph = omitEqual(state.morphKind, defaults.morphKind)
  if (morph) out.morph = morph
  const shape = omitEqual(state.shape, defaults.shape)
  if (shape) out.shape = shape
  return out
}

export function namedLinesFromState(state: SceneState): NamedLineId[] {
  const lines: NamedLineId[] = []
  if (state.equator) lines.push("equator")
  if (state.primeMeridian) lines.push("prime-meridian")
  if (state.tropics) {
    lines.push("tropic-of-cancer", "tropic-of-capricorn")
  }
  if (state.polarCircles) {
    lines.push("arctic-circle", "antarctic-circle")
  }
  if (state.dateLine) lines.push("international-date-line")
  return lines
}

export function sceneStateAtTime(
  item: ExportCatalogItem,
  state: SceneState,
  time: number
): SceneState {
  const t = Math.min(1, Math.max(0, time))
  const kind = item.animation?.kind
  if (!kind) return { ...state, time: t, drawProgress: 1 }
  if (kind === "spin") {
    return { ...state, time: t, lon: state.lon + t * 360, drawProgress: 1 }
  }
  if (kind === "draw-lines") {
    return { ...state, time: t, drawProgress: t }
  }
  if (kind === "split") {
    return { ...state, time: t, splitAmount: t, drawProgress: 1 }
  }
  if (kind === "grid-build") {
    return {
      ...state,
      time: t,
      latitudeLines: t > 0.15,
      longitudeLines: t > 0.45,
      equator: t > 0.05,
      primeMeridian: t > 0.35,
      degreeLabels: t > 0.75,
      drawProgress: t,
    }
  }
  if (kind === "morph") {
    return { ...state, time: t, drawProgress: t }
  }
  if (kind === "squish") {
    return {
      ...state,
      time: t,
      shape: t > 0.5 ? "exaggerated" : "sphere",
      drawProgress: t,
    }
  }
  return { ...state, time: t, drawProgress: 1 }
}
