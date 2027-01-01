/**
 * Builds compact deep-time globe data.
 * Run: bun scripts/generate-deep-time.ts
 *
 * Plate motions and continental crust: Cao et al. 2024, CC BY 4.0.
 * Ancient land, shallow seas, mountains, and ice: Cao et al. 2017, CC BY 4.0.
 * Those maps already carry Matthews 2016 plate IDs. Every one of those IDs
 * also exists in the Cao 2024 rotation file, so each polygon keeps its
 * source ID. A missing or zero ID falls back to the Cao 2024 plate that
 * contains the polygon today.
 * Present-day ice, ice shelves, and mountain ranges: Natural Earth, public domain.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { gunzipSync, unzipSync } from "fflate"
import { XMLParser } from "fast-xml-parser"
import * as shapefile from "shapefile"

import { wrapLongitude } from "../src/lib/earth/geo-math"
import {
  closeRing,
  pointInPolygons,
  unwrapRing,
  type LandPolygon,
  type LonLat,
} from "../src/lib/earth/land"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const cacheDir = path.join(tmpdir(), "earth-deep-time")
const outDir = path.join(root, "public/data/deep-time")

const CAO_2024_URL =
  "https://zenodo.org/api/records/13628813/files/1.8Ga_model_GSF.zip/content"
const CAO_2017_URL =
  "https://www.earthbyte.org/webdav/ftp/Data_Collections/Cao_etal_2017_BG_Supplement.zip"
const NATURAL_EARTH_BASE = "https://naciscdn.org/naturalearth/50m/physical"
const PRESENT_DAY_FROM_MA = 1.8

const DISTANT_PAST = 1_000_000_000
const DISTANT_FUTURE = -1_000_000_000

type RotSample = [number, number, number, number, number]
type PackedPolygon = {
  p: number
  a: number
  b: number
  r: number[][]
}
type SnapshotLayer = "lm" | "sm" | "m" | "i"

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  removeNSPrefix: true,
  isArray: (name) =>
    ["featureMember", "posList", "Polygon", "interior"].includes(name),
})

async function download(url: string, file: string) {
  await mkdir(cacheDir, { recursive: true })
  const dest = path.join(cacheDir, file)
  try {
    await readFile(dest)
    return dest
  } catch {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Download failed (${response.status}): ${url}`)
    }
    await writeFile(dest, Buffer.from(await response.arrayBuffer()))
    return dest
  }
}

async function unzipTo(zipPath: string, dest: string) {
  const files = unzipSync(new Uint8Array(await readFile(zipPath)))
  for (const [name, data] of Object.entries(files)) {
    if (name.endsWith("/")) continue
    const out = path.join(dest, name)
    await mkdir(path.dirname(out), { recursive: true })
    await writeFile(out, data)
  }
  return dest
}

function timePosition(node: unknown): number {
  const instant =
    node && typeof node === "object" && "TimeInstant" in node
      ? (node as { TimeInstant?: { timePosition?: unknown } }).TimeInstant
      : undefined
  const raw = instant?.timePosition
  const text =
    raw && typeof raw === "object" && "#text" in raw
      ? (raw as { "#text": unknown })["#text"]
      : raw
  if (text === "http://gplates.org/times/distantPast") return DISTANT_PAST
  if (text === "http://gplates.org/times/distantFuture") return DISTANT_FUTURE
  const value = Number(text)
  return Number.isFinite(value) ? value : DISTANT_PAST
}

function plateId(feature: Record<string, unknown>): number {
  const plate = feature.reconstructionPlateId as
    | { ConstantValue?: { value?: unknown } }
    | undefined
  return Number(plate?.ConstantValue?.value ?? 0)
}

function posListText(value: unknown): string {
  if (typeof value === "string") return value
  if (value && typeof value === "object" && "#text" in value) {
    const text = (value as { "#text": unknown })["#text"]
    return typeof text === "string" || typeof text === "number"
      ? String(text)
      : ""
  }
  return ""
}

function ringFromPosList(value: unknown): LonLat[] {
  const numbers = posListText(value)
    .trim()
    .split(/\s+/)
    .map(Number)
    .filter((item) => Number.isFinite(item))
  const ring: LonLat[] = []
  for (let index = 0; index + 1 < numbers.length; index += 2) {
    ring.push([numbers[index + 1]!, numbers[index]!])
  }
  return ring
}

function polygonsFromGeometry(value: unknown, into: LandPolygon[]) {
  if (!value || typeof value !== "object") return
  const record = value as Record<string, unknown>
  if (Array.isArray(record.Polygon)) {
    for (const polygon of record.Polygon) {
      const item = polygon as {
        exterior?: { LinearRing?: { posList?: unknown[] } }
        interior?: Array<{ LinearRing?: { posList?: unknown[] } }>
      }
      const outer = ringFromPosList(item.exterior?.LinearRing?.posList?.[0])
      if (outer.length < 3) continue
      const holes = (item.interior ?? [])
        .map((hole) => ringFromPosList(hole.LinearRing?.posList?.[0]))
        .filter((hole) => hole.length >= 3)
      into.push({ outer, holes })
    }
  }
  for (const child of Object.values(record)) {
    if (child && typeof child === "object") polygonsFromGeometry(child, into)
  }
}

function parseGpml(xml: string): Array<{
  plate: number
  from: number
  to: number
  polygons: LandPolygon[]
}> {
  const doc = parser.parse(xml) as {
    FeatureCollection?: { featureMember?: Array<Record<string, unknown>> }
  }
  const members = doc.FeatureCollection?.featureMember ?? []
  const features: Array<{
    plate: number
    from: number
    to: number
    polygons: LandPolygon[]
  }> = []
  for (const member of members) {
    const feature = member[Object.keys(member)[0]!] as Record<string, unknown>
    const polygons: LandPolygon[] = []
    polygonsFromGeometry(feature, polygons)
    if (polygons.length === 0) continue
    const valid = feature.validTime as
      | { TimePeriod?: { begin?: unknown; end?: unknown } }
      | undefined
    features.push({
      plate: plateId(feature),
      from: timePosition(valid?.TimePeriod?.begin),
      to: timePosition(valid?.TimePeriod?.end),
      polygons,
    })
  }
  return features
}

function parseRotations(text: string): Map<number, RotSample[]> {
  const plates = new Map<number, RotSample[]>()
  for (const line of text.split(/\r?\n/)) {
    const match = line
      .trim()
      .match(/^(\d+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+(\d+)/)
    if (!match) continue
    const id = Number(match[1])
    const sample: RotSample = [
      Number(match[2]),
      Number(match[3]),
      Number(match[4]),
      Number(match[5]),
      Number(match[6]),
    ]
    const list = plates.get(id) ?? []
    list.push(sample)
    plates.set(id, list)
  }
  for (const [id, samples] of plates) {
    // Keep both records when a plate changes conjugate at one age.
    // GPlates writes that crossover as two lines with the same time.
    samples.sort((left, right) => left[0] - right[0])
    plates.set(id, samples)
  }
  return plates
}

function mergeRotations(
  younger: Map<number, RotSample[]>,
  older: Map<number, RotSample[]>
): Record<string, RotSample[]> {
  const ids = new Set([...younger.keys(), ...older.keys()])
  const merged: Record<string, RotSample[]> = {}
  for (const id of ids) {
    const young = younger.get(id) ?? []
    const old = older.get(id) ?? []
    // The 1.8-1.0 Ga file also carries the younger history of plates that
    // never appear in the 1.0-0 Ga file. Dropping those samples pins the
    // plate to a deep-time rotation for the whole Phanerozoic.
    const samples =
      young.length === 0
        ? old
        : old.length === 0
          ? young
          : [
              ...young.filter((sample) => sample[0] <= 1000),
              ...old.filter((sample) => sample[0] > 1000),
            ]
    samples.sort((left, right) => left[0] - right[0])
    if (samples.length > 0) merged[String(id)] = samples
  }
  return merged
}

function perpendicularDistance(point: LonLat, start: LonLat, end: LonLat) {
  const dx = end[0] - start[0]
  const dy = end[1] - start[1]
  const length = Math.hypot(dx, dy)
  if (length === 0) return Math.hypot(point[0] - start[0], point[1] - start[1])
  return (
    Math.abs(
      dy * point[0] - dx * point[1] + end[0] * start[1] - end[1] * start[0]
    ) / length
  )
}

function douglasPeucker(points: LonLat[], tolerance: number): LonLat[] {
  if (points.length <= 2) return points
  let maxDistance = 0
  let index = 0
  const last = points.length - 1
  for (let i = 1; i < last; i += 1) {
    const distance = perpendicularDistance(
      points[i]!,
      points[0]!,
      points[last]!
    )
    if (distance > maxDistance) {
      maxDistance = distance
      index = i
    }
  }
  if (maxDistance <= tolerance) return [points[0]!, points[last]!]
  const left = douglasPeucker(points.slice(0, index + 1), tolerance)
  const right = douglasPeucker(points.slice(index), tolerance)
  return [...left.slice(0, -1), ...right]
}

function roundCoord(value: number, digits: number) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function simplifyRing(
  ring: LonLat[],
  tolerance: number,
  digits: number
): LonLat[] | null {
  const open = unwrapRing(closeRing(ring))
  if (open.length < 3) return null
  const simplified = douglasPeucker([...open, open[0]!], tolerance)
  const rounded: LonLat[] = []
  for (const point of simplified) {
    const next: LonLat = [
      roundCoord(point[0], digits),
      roundCoord(Math.max(-90, Math.min(90, point[1])), digits),
    ]
    const previous = rounded[rounded.length - 1]
    if (previous && previous[0] === next[0] && previous[1] === next[1]) continue
    rounded.push(next)
  }
  if (rounded.length >= 2) {
    const first = rounded[0]!
    const last = rounded[rounded.length - 1]!
    if (first[0] === last[0] && first[1] === last[1]) rounded.pop()
  }
  return rounded.length >= 3 ? rounded : null
}

function packRing(ring: LonLat[]): number[] {
  const packed: number[] = []
  // Simplification unwraps rings across the date line. Store longitudes
  // back in [-180, 180] so the globe can unwrap them again when drawing.
  for (const point of ring) packed.push(wrapLongitude(point[0]), point[1])
  return packed
}

function ringArea(ring: LonLat[]): number {
  let area = 0
  for (let index = 0; index < ring.length; index += 1) {
    const current = ring[index]!
    const next = ring[(index + 1) % ring.length]!
    area += current[0] * next[1] - next[0] * current[1]
  }
  return Math.abs(area) / 2
}

function packPolygons(
  polygons: LandPolygon[],
  plate: number,
  from: number,
  to: number,
  tolerance: number,
  digits: number,
  minArea: number
): PackedPolygon[] {
  const packed: PackedPolygon[] = []
  for (const polygon of polygons) {
    const outer = simplifyRing(polygon.outer, tolerance, digits)
    if (!outer || ringArea(outer) < minArea) continue
    const rings = [packRing(outer)]
    for (const hole of polygon.holes) {
      const simplified = simplifyRing(hole, tolerance, digits)
      if (simplified && ringArea(simplified) >= minArea) {
        rings.push(packRing(simplified))
      }
    }
    packed.push({ p: plate, a: from, b: to, r: rings })
  }
  return packed
}

function ringCentroid(ring: LonLat[]): LonLat {
  let lon = 0
  let lat = 0
  for (const point of ring) {
    lon += point[0]
    lat += point[1]
  }
  const count = ring.length || 1
  return [lon / count, lat / count]
}

type StaticIndex = {
  polygons: Array<LandPolygon & { plate: number; from: number; to: number }>
}

function buildStaticIndex(
  features: Array<{
    plate: number
    from: number
    to: number
    polygons: LandPolygon[]
  }>
): StaticIndex {
  const polygons: StaticIndex["polygons"] = []
  for (const feature of features) {
    if (!(feature.from >= 0 && feature.to <= 0)) continue
    for (const polygon of feature.polygons) {
      polygons.push({
        ...polygon,
        plate: feature.plate,
        from: feature.from,
        to: feature.to,
      })
    }
  }
  return { polygons }
}

function assignPlate(
  index: StaticIndex,
  polygon: LandPolygon,
  fallback: number
) {
  const samples: LonLat[] = [ringCentroid(polygon.outer)]
  const step = Math.max(1, Math.floor(polygon.outer.length / 6))
  for (let i = 0; i < polygon.outer.length; i += step) {
    samples.push(polygon.outer[i]!)
  }
  const votes = new Map<number, number>()
  for (const [lon, lat] of samples) {
    const hit = index.polygons.find((item) => pointInPolygons([item], lon, lat))
    if (!hit) continue
    votes.set(hit.plate, (votes.get(hit.plate) ?? 0) + 1)
  }
  let best = fallback
  let bestVotes = 0
  for (const [plate, count] of votes) {
    if (count > bestVotes) {
      best = plate
      bestVotes = count
    }
  }
  if (bestVotes > 0) return best

  const [lon, lat] = samples[0]!
  let nearest = fallback
  let nearestDistance = Infinity
  for (const item of index.polygons) {
    const center = ringCentroid(item.outer)
    const distance = Math.hypot(center[0] - lon, center[1] - lat)
    if (distance < nearestDistance) {
      nearestDistance = distance
      nearest = item.plate
    }
  }
  return nearest
}

async function readNaturalEarthPolygons(
  base: string,
  keep: (properties: Record<string, unknown>) => boolean
): Promise<LandPolygon[]> {
  const source = await shapefile.open(`${base}.shp`, `${base}.dbf`)
  const polygons: LandPolygon[] = []
  while (true) {
    const result = await source.read()
    if (result.done) break
    const properties = (result.value.properties ?? {}) as Record<
      string,
      unknown
    >
    if (!keep(properties)) continue
    const geometry = result.value.geometry
    if (!geometry) continue
    const parts =
      geometry.type === "Polygon"
        ? [geometry.coordinates]
        : geometry.type === "MultiPolygon"
          ? geometry.coordinates
          : []
    for (const rings of parts) {
      const outer = (rings[0] ?? []).map(
        (pair) => [Number(pair[0]), Number(pair[1])] as LonLat
      )
      if (outer.length < 3) continue
      polygons.push({
        outer,
        holes: rings
          .slice(1)
          .map((ring) =>
            ring.map((pair) => [Number(pair[0]), Number(pair[1])] as LonLat)
          ),
      })
    }
  }
  return polygons
}

async function readShapefile(base: string): Promise<
  Array<{
    polygon: LandPolygon
    time: number
    start: number
    end: number
    plate: number
  }>
> {
  const source = await shapefile.open(`${base}.shp`, `${base}.dbf`)
  const features: Array<{
    polygon: LandPolygon
    time: number
    start: number
    end: number
    plate: number
  }> = []
  while (true) {
    const result = await source.read()
    if (result.done) break
    const geometry = result.value.geometry
    if (!geometry) continue
    const polygons =
      geometry.type === "Polygon"
        ? [geometry.coordinates]
        : geometry.type === "MultiPolygon"
          ? geometry.coordinates
          : []
    const props = result.value.properties as Record<string, unknown>
    for (const rings of polygons) {
      const outer = (rings[0] ?? []).map(
        (pair) => [Number(pair[0]), Number(pair[1])] as LonLat
      )
      if (outer.length < 3) continue
      features.push({
        polygon: {
          outer,
          holes: rings
            .slice(1)
            .map((ring) =>
              ring.map((pair) => [Number(pair[0]), Number(pair[1])] as LonLat)
            ),
        },
        time: Number(props.TIME),
        start: Number(props.START_ICS),
        end: Number(props.END_ICS),
        plate: Number(props.PLATEID1 ?? 0),
      })
    }
  }
  return features
}

async function gunzipGpmlz(file: string) {
  return new TextDecoder().decode(
    gunzipSync(new Uint8Array(await readFile(file)))
  )
}

const caoZip = await download(CAO_2024_URL, "cao2024.zip")
const paleoZip = await download(CAO_2017_URL, "cao2017.zip")
const caoDir = await unzipTo(caoZip, path.join(cacheDir, "cao2024"))
const paleoDir = await unzipTo(paleoZip, path.join(cacheDir, "cao2017"))
const modelDir = path.join(caoDir, "1.8Ga_model_GSF")
const paleoBase = path.join(
  paleoDir,
  "bg-2017-94-supplement/PresentDay_Palegeog_Matthews2016_Revised_402-2Ma/Revised_Palegeog_Matthews2016_ModernCoor_402-2Ma_Integrated"
)

const rotations = mergeRotations(
  parseRotations(
    await readFile(path.join(modelDir, "1000_0_rotfile.rot"), "utf8")
  ),
  parseRotations(
    await readFile(path.join(modelDir, "1800_1000_rotfile.rot"), "utf8")
  )
)

const continents = parseGpml(
  await gunzipGpmlz(path.join(modelDir, "shapes_continents.gpmlz"))
)
const coasts = parseGpml(
  await gunzipGpmlz(path.join(modelDir, "shapes_coasts.gpmlz"))
)
const staticPolygons = parseGpml(
  await gunzipGpmlz(path.join(modelDir, "static_polygons.gpmlz"))
)
const staticIndex = buildStaticIndex(staticPolygons)

const crust = continents.flatMap((feature) =>
  packPolygons(
    feature.polygons,
    feature.plate,
    feature.from,
    feature.to,
    0.35,
    2,
    0.04
  )
)
const coastPolygons = coasts.flatMap((feature) =>
  packPolygons(
    feature.polygons,
    feature.plate,
    feature.from,
    feature.to,
    0.28,
    2,
    0.02
  )
)

const layers: SnapshotLayer[] = ["lm", "sm", "m", "i"]
const layerTolerance: Record<SnapshotLayer, number> = {
  lm: 0.32,
  sm: 0.38,
  m: 0.4,
  i: 0.35,
}
const layerMinArea: Record<SnapshotLayer, number> = {
  lm: 0.03,
  sm: 0.04,
  m: 0.05,
  i: 0.04,
}

const snapshots = new Map<
  number,
  { start: number; end: number; layers: Record<SnapshotLayer, PackedPolygon[]> }
>()

let fallbackPlates = 0
function sourcePlate(polygon: LandPolygon, plate: number) {
  if (plate !== 0 && rotations[String(plate)]) return plate
  fallbackPlates += 1
  return assignPlate(staticIndex, polygon, plate)
}

for (const layer of layers) {
  const features = await readShapefile(path.join(paleoBase, `${layer}_402_2`))
  for (const feature of features) {
    const plate = sourcePlate(feature.polygon, feature.plate)
    const packed = packPolygons(
      [feature.polygon],
      plate,
      feature.start,
      feature.end,
      layerTolerance[layer],
      1,
      layerMinArea[layer]
    )
    if (packed.length === 0) continue
    const snapshot = snapshots.get(feature.time) ?? {
      start: feature.start,
      end: feature.end,
      layers: { lm: [], sm: [], m: [], i: [] },
    }
    snapshot.layers[layer].push(...packed)
    snapshots.set(feature.time, snapshot)
  }
}

async function naturalEarthBase(name: string) {
  const zipPath = await download(
    `${NATURAL_EARTH_BASE}/${name}.zip`,
    `${name}.zip`
  )
  const dir = await unzipTo(zipPath, path.join(cacheDir, "natural-earth", name))
  return path.join(dir, name)
}

function packNaturalEarth(
  polygons: LandPolygon[],
  tolerance: number,
  minArea: number
) {
  const packed: PackedPolygon[] = []
  for (const polygon of polygons) {
    const plate = assignPlate(staticIndex, polygon, 0)
    packed.push(
      ...packPolygons(
        [polygon],
        plate,
        PRESENT_DAY_FROM_MA,
        0,
        tolerance,
        1,
        minArea
      )
    )
  }
  return packed
}

const glaciated = await readNaturalEarthPolygons(
  await naturalEarthBase("ne_50m_glaciated_areas"),
  () => true
)
const iceShelves = await readNaturalEarthPolygons(
  await naturalEarthBase("ne_50m_antarctic_ice_shelves_polys"),
  () => true
)
const mountains = await readNaturalEarthPolygons(
  await naturalEarthBase("ne_50m_geography_regions_polys"),
  (properties) => properties.FEATURECLA === "Range/mtn"
)
const presentDay = {
  lm: coastPolygons.filter((polygon) => polygon.a >= 0 && polygon.b <= 0),
  sm: [] as PackedPolygon[],
  m: packNaturalEarth(mountains, layerTolerance.m, layerMinArea.m),
  i: packNaturalEarth(
    [...glaciated, ...iceShelves],
    layerTolerance.i,
    layerMinArea.i
  ),
}

function assertKnownPlates(label: string, polygons: PackedPolygon[]) {
  for (const polygon of polygons) {
    if (!rotations[String(polygon.p)]) {
      throw new Error(
        `${label} uses plate ${polygon.p}, which has no rotation.`
      )
    }
  }
}

for (const [age, snapshot] of snapshots) {
  for (const layer of layers) {
    assertKnownPlates(`snapshot ${age} ${layer}`, snapshot.layers[layer])
  }
}
assertKnownPlates("present-day land", presentDay.lm)
assertKnownPlates("present-day mountains", presentDay.m)
assertKnownPlates("present-day ice", presentDay.i)
console.log(`plate fallbacks ${fallbackPlates}`)

await mkdir(outDir, { recursive: true })
const snapshotMeta = [...snapshots.entries()]
  .sort((left, right) => right[0] - left[0])
  .map(([age, snapshot]) => ({
    age,
    start: snapshot.start,
    end: snapshot.end,
    file: `snapshot-${age}.json`,
  }))

await writeFile(
  path.join(outDir, "rotations.json"),
  JSON.stringify({ anchor: 0, plates: rotations })
)
await writeFile(path.join(outDir, "crust.json"), JSON.stringify(crust))
await writeFile(path.join(outDir, "coasts.json"), JSON.stringify(coastPolygons))
await writeFile(
  path.join(outDir, "present-day.json"),
  JSON.stringify(presentDay)
)
for (const [age, snapshot] of snapshots) {
  await writeFile(
    path.join(outDir, `snapshot-${age}.json`),
    JSON.stringify(snapshot.layers)
  )
}
const paleogeographyFromMa = Math.max(...snapshotMeta.map((item) => item.start))
const paleogeographyToMa = Math.min(...snapshotMeta.map((item) => item.end))
await writeFile(
  path.join(outDir, "manifest.json"),
  JSON.stringify({
    oldestMa: 1800,
    paleogeographyFromMa,
    paleogeographyToMa,
    presentDayFile: "present-day.json",
    snapshots: snapshotMeta,
  })
)

const sizes = await Promise.all(
  [
    "manifest.json",
    "rotations.json",
    "crust.json",
    "coasts.json",
    "present-day.json",
    ...snapshotMeta.map((item) => item.file),
  ].map(async (file) => {
    const bytes = (await readFile(path.join(outDir, file))).byteLength
    return [file, bytes] as const
  })
)
const total = sizes.reduce((sum, [, bytes]) => sum + bytes, 0)
const firstFrame =
  (sizes.find(([file]) => file === "manifest.json")?.[1] ?? 0) +
  (sizes.find(([file]) => file === "rotations.json")?.[1] ?? 0) +
  (sizes.find(([file]) => file === "crust.json")?.[1] ?? 0) +
  (sizes.find(([file]) => file === "coasts.json")?.[1] ?? 0)
console.log(
  sizes
    .map(([file, bytes]) => `${file} ${(bytes / 1024).toFixed(1)} KB`)
    .join("\n")
)
console.log(`total ${(total / 1024 / 1024).toFixed(2)} MB`)
console.log(`first frame ${(firstFrame / 1024 / 1024).toFixed(2)} MB`)
console.log(`snapshots ${snapshotMeta.length}`)
