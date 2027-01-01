import type { LandPolygon, LonLat } from "../land"
import type { RotationModel } from "./rotations"
import type { SnapshotRef } from "./timeline"

export type PackedPolygon = {
  p: number
  a: number
  b: number
  r: number[][]
}

export type DeepTimePolygon = LandPolygon & {
  plate: number
  from: number
  to: number
}

export type SnapshotLayers = {
  lm: DeepTimePolygon[]
  sm: DeepTimePolygon[]
  m: DeepTimePolygon[]
  i: DeepTimePolygon[]
}

export type DeepTimeManifest = {
  oldestMa: number
  paleogeographyFromMa: number
  paleogeographyToMa: number
  presentDayFile: string
  snapshots: SnapshotRef[]
}

export type DeepTimeBase = {
  manifest: DeepTimeManifest
  rotations: RotationModel
  crust: DeepTimePolygon[]
  coasts: DeepTimePolygon[]
}

function unpackRing(packed: number[]): LonLat[] {
  const ring: LonLat[] = []
  for (let index = 0; index + 1 < packed.length; index += 2) {
    ring.push([packed[index]!, packed[index + 1]!])
  }
  return ring
}

export function unpackPolygons(packed: PackedPolygon[]): DeepTimePolygon[] {
  return packed.flatMap((item) => {
    const outer = unpackRing(item.r[0] ?? [])
    if (outer.length < 3) return []
    return [
      {
        plate: item.p,
        from: item.a,
        to: item.b,
        outer,
        holes: item.r
          .slice(1)
          .map(unpackRing)
          .filter((ring) => ring.length >= 3),
      },
    ]
  })
}

export function polygonVisible(polygon: DeepTimePolygon, ageMa: number) {
  return polygon.from >= ageMa && polygon.to <= ageMa
}

async function fetchJson<T>(path: string): Promise<T> {
  const response = await fetch(path)
  if (!response.ok) {
    throw new Error("Could not load the deep-time Earth.")
  }
  return (await response.json()) as T
}

let basePromise: Promise<DeepTimeBase> | null = null
const snapshotPromises = new Map<string, Promise<SnapshotLayers>>()

export async function fetchDeepTimeBase(): Promise<DeepTimeBase> {
  if (!basePromise) {
    basePromise = Promise.all([
      fetchJson<DeepTimeManifest>("/data/deep-time/manifest.json"),
      fetchJson<RotationModel>("/data/deep-time/rotations.json"),
      fetchJson<PackedPolygon[]>("/data/deep-time/crust.json"),
      fetchJson<PackedPolygon[]>("/data/deep-time/coasts.json"),
    ])
      .then(([manifest, rotations, crust, coasts]) => ({
        manifest,
        rotations,
        crust: unpackPolygons(crust),
        coasts: unpackPolygons(coasts),
      }))
      .catch((error: unknown) => {
        basePromise = null
        throw error
      })
  }
  return basePromise
}

export async function fetchDeepTimeSnapshot(
  file: string
): Promise<SnapshotLayers> {
  const cached = snapshotPromises.get(file)
  if (cached) return cached
  const pending = fetchJson<Record<string, PackedPolygon[]>>(
    `/data/deep-time/${file}`
  )
    .then((layers) => ({
      lm: unpackPolygons(layers.lm ?? []),
      sm: unpackPolygons(layers.sm ?? []),
      m: unpackPolygons(layers.m ?? []),
      i: unpackPolygons(layers.i ?? []),
    }))
    .catch((error: unknown) => {
      snapshotPromises.delete(file)
      throw error
    })
  snapshotPromises.set(file, pending)
  return pending
}

export function preloadDeepTimeSnapshots(files: string[]) {
  for (const file of files) {
    void fetchDeepTimeSnapshot(file).catch(() => undefined)
  }
}
