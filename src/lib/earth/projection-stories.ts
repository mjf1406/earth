import {
  geoAzimuthalEquidistant,
  geoGnomonicRaw,
  geoStereographicRaw,
  geoTransverseMercator,
  geoDistance,
  geoRotation,
  type GeoProjection,
  type GeoRawProjection,
} from "d3-geo"
import {
  geoBoggsRaw,
  geoCylindricalEqualAreaRaw,
  geoMollweideRaw,
  geoPeirceQuincuncial,
  geoSinusoidalRaw,
  geoVanDerGrintenRaw,
} from "d3-geo-projection"

import { latLonToXyz, wrapLongitude } from "./geo-math"
import {
  MERCATOR_MAX_LAT,
  MERCATOR_STAGE,
  MORPH_STRIP_COUNT,
  clamp01,
  cylinderPoint,
  easeInOutCubic,
  equalEarthMorphPoint,
  faceCamera,
  lerpVec,
  mercatorMorphPoint,
  morphCutTrace,
  morphShowsCuts,
  morphShowsTube,
  morphStageCaption,
  morphTubeUnroll,
  spherePoint,
  stageProgress,
  stripIndexForLon,
  stripLonRange,
  unrolledTubePoint,
  type MorphKind,
  type MorphVec,
} from "./map-morph"
import { orteliusRaw } from "./projection-raw"
import type { ProjectionId } from "./projections"

export type StoryKind = MorphKind | ProjectionId

export type StoryPatch = {
  latMin: number
  latMax: number
  lonMin: number
  lonMax: number
  latSteps: number
  lonSteps: number
}

export type StoryClip = {
  lat: number
  lon: number
  angleDeg: number
}

export type StoryLamp = {
  x: number
  y: number
  z: number
  opacity: number
}

export type StoryCard = {
  origin: MorphVec
  normal: MorphVec
  radius: number
  opacity: number
}

export type StoryTube = {
  axis: "polar" | "side"
  opacity: number
  unroll: number
}

export type StoryCuts = {
  meridians: number[]
  opacity: number
  trace: number
}

export type StoryVisuals = {
  lamp: StoryLamp | null
  card: StoryCard | null
  tube: StoryTube | null
  cuts: StoryCuts | null
}

export type ProjectionStory = {
  kind: StoryKind
  patches: StoryPatch[]
  clip: StoryClip | null
  latMin: number
  latMax: number
  point: (lat: number, lon: number, t: number, patchIndex: number) => MorphVec
  caption: (t: number) => string
  visuals: (t: number) => StoryVisuals
  visible: (lat: number, lon: number) => boolean
}

const DEG = Math.PI / 180
const TARGET_WIDTH = Math.PI * 2
const GNOMONIC_CENTER = { lat: 12, lon: 20 }
const GNOMONIC_CLIP = 60
const STEREO_CLIP = 140
const GK_MAX_LON = 85
const PEIRCE_SOUTH_EPS = 0.35
const GOTT_GAP = 0.42

const EMPTY_VISUALS: StoryVisuals = {
  lamp: null,
  card: null,
  tube: null,
  cuts: null,
}

function unitProjection(projection: GeoProjection): GeoProjection {
  return projection.scale(1).translate([0, 0]).precision(0)
}

const peirceProjection = unitProjection(geoPeirceQuincuncial())
const gaussKrugerProjection = unitProjection(geoTransverseMercator())
const gottNorthProjection = unitProjection(
  geoAzimuthalEquidistant().rotate([0, -90]).clipAngle(90)
)
const gottSouthProjection = unitProjection(
  geoAzimuthalEquidistant().rotate([180, 90]).clipAngle(90)
)

const rotateGnomonic = geoRotation([-GNOMONIC_CENTER.lon, -GNOMONIC_CENTER.lat])
const rotateStereo = geoRotation([-GNOMONIC_CENTER.lon, -GNOMONIC_CENTER.lat])

function finitePoint(point: MorphVec): MorphVec {
  if (
    Number.isFinite(point.x) &&
    Number.isFinite(point.y) &&
    Number.isFinite(point.z)
  ) {
    return point
  }
  return { x: 0, y: 0, z: 0 }
}

function rawPoint(raw: GeoRawProjection, lat: number, lon: number): MorphVec {
  const projected = raw(wrapLongitude(lon) * DEG, lat * DEG)
  return finitePoint({ x: projected[0], y: projected[1], z: 0 })
}

function projectionPoint(
  project: (point: [number, number]) => [number, number] | null,
  lat: number,
  lon: number
): MorphVec {
  const projected = project([wrapLongitude(lon), lat])
  if (!projected) return { x: 0, y: 0, z: 0 }
  return finitePoint({ x: projected[0], y: -projected[1], z: 0 })
}

function angularDistance(
  lat: number,
  lon: number,
  center: { lat: number; lon: number }
): number {
  return geoDistance([wrapLongitude(lon), lat], [center.lon, center.lat]) / DEG
}

function clampToClip(
  lat: number,
  lon: number,
  center: { lat: number; lon: number },
  angleDeg: number
): { lat: number; lon: number } {
  const distance = angularDistance(lat, lon, center)
  if (distance <= angleDeg) return { lat, lon: wrapLongitude(lon) }
  const mix = angleDeg / Math.max(distance, 1e-6)
  const from = latLonToXyz(center.lat, center.lon, 1)
  const to = latLonToXyz(lat, lon, 1)
  const clamped = {
    x: from.x + (to.x - from.x) * mix,
    y: from.y + (to.y - from.y) * mix,
    z: from.z + (to.z - from.z) * mix,
  }
  const radius = Math.hypot(clamped.x, clamped.y, clamped.z) || 1
  const nextLat = 90 - (Math.acos(clamped.y / radius) * 180) / Math.PI
  const nextLon = wrapLongitude(
    (Math.atan2(clamped.z, -clamped.x) * 180) / Math.PI - 180
  )
  return { lat: nextLat, lon: nextLon }
}

function stripPatches(
  latMin: number,
  latMax: number,
  lonMin = -180,
  lonMax = 180,
  strips = MORPH_STRIP_COUNT
): StoryPatch[] {
  const width = (lonMax - lonMin) / strips
  const patches: StoryPatch[] = []
  for (let strip = 0; strip < strips; strip += 1) {
    patches.push({
      latMin,
      latMax,
      lonMin: lonMin + strip * width,
      lonMax: lonMin + (strip + 1) * width,
      latSteps: 36,
      lonSteps: 8,
    })
  }
  return patches
}

function bandPatches(
  bands: Array<{ latMin: number; latMax: number }>,
  lonMin: number,
  lonMax: number,
  lonSplits: number[]
): StoryPatch[] {
  const edges = [lonMin, ...lonSplits, lonMax]
  const patches: StoryPatch[] = []
  for (const band of bands) {
    for (let index = 0; index < edges.length - 1; index += 1) {
      patches.push({
        latMin: band.latMin,
        latMax: band.latMax,
        lonMin: edges[index]!,
        lonMax: edges[index + 1]!,
        latSteps: 18,
        lonSteps: 10,
      })
    }
  }
  return patches
}

function sampleBounds(
  pointAt: (lat: number, lon: number) => MorphVec,
  visible: (lat: number, lon: number) => boolean,
  latMin: number,
  latMax: number
) {
  let minX = Infinity
  let maxX = -Infinity
  let minY = Infinity
  let maxY = -Infinity
  for (let lat = latMin; lat <= latMax; lat += 4) {
    for (let lon = -180; lon <= 180; lon += 4) {
      if (!visible(lat, lon)) continue
      const point = pointAt(lat, lon)
      minX = Math.min(minX, point.x)
      maxX = Math.max(maxX, point.x)
      minY = Math.min(minY, point.y)
      maxY = Math.max(maxY, point.y)
    }
  }
  return { minX, maxX, minY, maxY }
}

function fitTransform(
  raw: (lat: number, lon: number) => MorphVec,
  visible: (lat: number, lon: number) => boolean,
  latMin: number,
  latMax: number,
  width = TARGET_WIDTH
) {
  const bounds = sampleBounds(raw, visible, latMin, latMax)
  const span = Math.max(0.2, bounds.maxX - bounds.minX)
  return {
    scale: width / span,
    cx: (bounds.minX + bounds.maxX) / 2,
    cy: (bounds.minY + bounds.maxY) / 2,
  }
}

function applyFit(
  point: MorphVec,
  fit: { scale: number; cx: number; cy: number }
): MorphVec {
  return {
    x: (point.x - fit.cx) * fit.scale,
    y: (point.y - fit.cy) * fit.scale,
    z: 0,
  }
}

function fitToWidth(
  raw: (lat: number, lon: number) => MorphVec,
  visible: (lat: number, lon: number) => boolean,
  latMin: number,
  latMax: number,
  width = TARGET_WIDTH
): (lat: number, lon: number) => MorphVec {
  const fit = fitTransform(raw, visible, latMin, latMax, width)
  return (lat, lon) => applyFit(raw(lat, lon), fit)
}

function alwaysVisible() {
  return true
}

function lerpStages(
  t: number,
  stages: Array<{ until: number; point: MorphVec }>
): MorphVec {
  const progress = clamp01(t)
  let previousT = 0
  let previous = stages[0]!.point
  for (const stage of stages) {
    if (progress <= stage.until) {
      const u = easeInOutCubic(stageProgress(progress, previousT, stage.until))
      return lerpVec(previous, stage.point, u)
    }
    previousT = stage.until
    previous = stage.point
  }
  return stages[stages.length - 1]!.point
}

const gnomonicFitted = fitToWidth(
  (lat, lon) => {
    const rotated = rotateGnomonic([wrapLongitude(lon), lat])
    return rawPoint(geoGnomonicRaw, rotated[1], rotated[0])
  },
  (lat, lon) => angularDistance(lat, lon, GNOMONIC_CENTER) <= GNOMONIC_CLIP,
  -90,
  90
)

const stereoFitted = fitToWidth(
  (lat, lon) => {
    const rotated = rotateStereo([wrapLongitude(lon), lat])
    return rawPoint(geoStereographicRaw, rotated[1], rotated[0])
  },
  (lat, lon) => angularDistance(lat, lon, GNOMONIC_CENTER) <= STEREO_CLIP,
  -90,
  90
)

const orteliusFitted = fitToWidth(
  (lat, lon) => rawPoint(orteliusRaw, lat, lon),
  alwaysVisible,
  -90,
  90
)

const gaussKrugerFitted = fitToWidth(
  (lat, lon) => {
    const clampedLon = Math.max(-GK_MAX_LON, Math.min(GK_MAX_LON, lon))
    return projectionPoint(
      (point) => gaussKrugerProjection(point),
      lat,
      clampedLon
    )
  },
  (_lat, lon) => Math.abs(lon) <= GK_MAX_LON,
  -90,
  90
)

function peirceRawPoint(
  lat: number,
  lon: number,
  patchIndex: number
): MorphVec {
  const patch = peirceStoryPatches[patchIndex]
  let usedLon = lon
  let usedLat = lat
  if (patch) {
    if (usedLon <= patch.lonMin) usedLon = patch.lonMin + 1e-4
    if (usedLon >= patch.lonMax) usedLon = patch.lonMax - 1e-4
  }
  if (lat <= -90 + PEIRCE_SOUTH_EPS) {
    usedLat = -90 + PEIRCE_SOUTH_EPS
  }
  return projectionPoint((point) => peirceProjection(point), usedLat, usedLon)
}

const peirceStoryPatches = bandPatches(
  [
    { latMin: -90, latMax: 0 },
    { latMin: 0, latMax: 90 },
  ],
  -180,
  180,
  [-90, 0, 90]
)

const peirceFit = fitTransform(
  (lat, lon) => projectionPoint((point) => peirceProjection(point), lat, lon),
  alwaysVisible,
  -90,
  90
)

function peirceMapPoint(
  lat: number,
  lon: number,
  patchIndex: number
): MorphVec {
  return applyFit(peirceRawPoint(lat, lon, patchIndex), peirceFit)
}

const vanDerGrintenFitted = fitToWidth(
  (lat, lon) => rawPoint(geoVanDerGrintenRaw, lat, lon),
  alwaysVisible,
  -90,
  90
)

const sinusoidalFitted = fitToWidth(
  (lat, lon) => rawPoint(geoSinusoidalRaw, lat, lon),
  alwaysVisible,
  -90,
  90
)

const mollweideFitted = fitToWidth(
  (lat, lon) => rawPoint(geoMollweideRaw, lat, lon),
  alwaysVisible,
  -90,
  90
)

const boggsFitted = fitToWidth(
  (lat, lon) => rawPoint(geoBoggsRaw, lat, lon),
  alwaysVisible,
  -90,
  90
)

const GALL_PETERS_PARALLEL = 45 * DEG
const gallPetersRaw = geoCylindricalEqualAreaRaw(GALL_PETERS_PARALLEL)

function gallPetersMapPoint(lat: number, lon: number): MorphVec {
  return rawPoint(gallPetersRaw, lat, lon)
}

function gottDiscPoint(lat: number, lon: number, north: boolean): MorphVec {
  const projection = north ? gottNorthProjection : gottSouthProjection
  return projectionPoint((point) => projection(point), lat, lon)
}

function gottHemispherePoint(
  lat: number,
  lon: number,
  north: boolean
): MorphVec {
  const disc = gottDiscPoint(lat, lon, north)
  const offset = Math.PI / 2 + GOTT_GAP / 2
  return {
    x: disc.x + (north ? -offset : offset),
    y: disc.y,
    z: 0,
  }
}

function globularHemispherePoint(lat: number, lon: number): MorphVec {
  const radius = Math.PI / 2
  const y = (lat / 90) * radius
  const halfWidth = Math.sqrt(Math.max(0, radius * radius - y * y))
  const x = (lon / 90) * halfWidth
  return { x, y, z: 0 }
}

function octahedronPoint(lat: number, lon: number): MorphVec {
  const sphere = spherePoint(lat, lon)
  const l1 = Math.abs(sphere.x) + Math.abs(sphere.y) + Math.abs(sphere.z) || 1
  return {
    x: sphere.x / l1,
    y: sphere.y / l1,
    z: sphere.z / l1,
  }
}

function sideCylinderPoint(lat: number, lon: number): MorphVec {
  const lonR = lon * DEG
  const latR = lat * DEG
  return {
    x: Math.sin(lonR),
    y: latR,
    z: Math.cos(lonR),
  }
}

function unrolledSideTubePoint(
  lat: number,
  lon: number,
  unroll: number
): MorphVec {
  const lonR = lon * DEG
  const y = lat * DEG
  const k = Math.max(1e-5, 1 - unroll)
  const angle = lonR * k
  return {
    x: Math.sin(angle) / k,
    y,
    z: 1 + (Math.cos(angle) - 1) / k,
  }
}

function faceCameraSide(point: MorphVec, turn: number): MorphVec {
  const angle = (Math.PI / 2) * turn
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const y = point.y * cos - point.z * sin
  const z = point.y * sin + point.z * cos
  return { x: point.x, y, z: z - turn }
}

function tangentFrame(center: { lat: number; lon: number }) {
  const origin = latLonToXyz(center.lat, center.lon, 1)
  const east = latLonToXyz(center.lat, center.lon + 1, 1)
  const north = latLonToXyz(center.lat + 1, center.lon, 1)
  return { origin, east, north }
}

function cardFromCenter(
  center: { lat: number; lon: number },
  radius: number,
  opacity: number
): StoryCard {
  const { origin } = tangentFrame(center)
  return {
    origin,
    normal: origin,
    radius,
    opacity,
  }
}

function lampAt(point: MorphVec, opacity: number): StoryLamp {
  return { ...point, opacity }
}

function gnomonicVisuals(t: number): StoryVisuals {
  const progress = clamp01(t)
  const lampOpacity =
    progress < 0.08 ? 0 : progress < 0.2 ? (progress - 0.08) / 0.12 : 1
  const cardOpacity =
    progress < 0.18 ? 0 : progress < 0.32 ? (progress - 0.18) / 0.14 : 0.55
  return {
    lamp: lampAt({ x: 0, y: 0, z: 0 }, lampOpacity),
    card: cardFromCenter(
      GNOMONIC_CENTER,
      2.1,
      cardOpacity * (1 - progress * 0.35)
    ),
    tube: null,
    cuts: null,
  }
}

function stereoVisuals(t: number): StoryVisuals {
  const progress = clamp01(t)
  const antipode = latLonToXyz(
    -GNOMONIC_CENTER.lat,
    GNOMONIC_CENTER.lon + 180,
    1
  )
  const travel = easeInOutCubic(stageProgress(progress, 0.08, 0.32))
  const lamp = lerpVec({ x: 0, y: 0, z: 0 }, antipode, travel)
  const lampOpacity = progress < 0.06 ? 0 : 1
  const cardOpacity =
    progress < 0.22 ? 0 : progress < 0.36 ? (progress - 0.22) / 0.14 : 0.5
  return {
    lamp: lampAt(lamp, lampOpacity),
    card: cardFromCenter(
      GNOMONIC_CENTER,
      3.1,
      cardOpacity * (1 - progress * 0.3)
    ),
    tube: null,
    cuts: null,
  }
}

function worldVisible() {
  return true
}

function makeStory(
  partial: Omit<ProjectionStory, "visible"> & {
    visible?: (lat: number, lon: number) => boolean
  }
): ProjectionStory {
  return {
    visible: worldVisible,
    ...partial,
  }
}

const globeStory = makeStory({
  kind: "globe",
  patches: stripPatches(-90, 90),
  clip: null,
  latMin: -90,
  latMax: 90,
  point: (lat, lon) => spherePoint(lat, lon),
  caption: () => "The globe",
  visuals: () => EMPTY_VISUALS,
})

const mercatorStory = makeStory({
  kind: "mercator",
  patches: stripPatches(-MERCATOR_MAX_LAT, MERCATOR_MAX_LAT),
  clip: null,
  latMin: -MERCATOR_MAX_LAT,
  latMax: MERCATOR_MAX_LAT,
  point: (lat, lon, t) => mercatorMorphPoint(lat, lon, t),
  caption: (t) => morphStageCaption("mercator", t),
  visuals: (t) => ({
    ...EMPTY_VISUALS,
    tube: morphShowsTube("mercator", t)
      ? {
          axis: "polar",
          opacity: 0.22 * (1 - morphTubeUnroll(t)),
          unroll: morphTubeUnroll(t),
        }
      : null,
  }),
})

const equalEarthStory = makeStory({
  kind: "equal-earth",
  patches: stripPatches(-90, 90),
  clip: null,
  latMin: -90,
  latMax: 90,
  point: (lat, lon, t, patchIndex) =>
    equalEarthMorphPoint(lat, lon, t, patchIndex),
  caption: (t) => morphStageCaption("equal-earth", t),
  visuals: (t) => ({
    ...EMPTY_VISUALS,
    cuts: morphShowsCuts("equal-earth", t)
      ? {
          meridians: Array.from(
            { length: MORPH_STRIP_COUNT },
            (_, strip) => stripLonRange(strip).west
          ),
          opacity: 0.95,
          trace: morphCutTrace(t),
        }
      : null,
  }),
})

const gnomonicStory = makeStory({
  kind: "gnomonic",
  patches: stripPatches(-90, 90, -180, 180, 16),
  clip: { ...GNOMONIC_CENTER, angleDeg: GNOMONIC_CLIP },
  latMin: -90,
  latMax: 90,
  visible: (lat, lon) =>
    angularDistance(lat, lon, GNOMONIC_CENTER) <= GNOMONIC_CLIP,
  point: (lat, lon, t) => {
    const clipped = clampToClip(lat, lon, GNOMONIC_CENTER, GNOMONIC_CLIP)
    const sphere = spherePoint(clipped.lat, clipped.lon)
    const map = gnomonicFitted(clipped.lat, clipped.lon)
    return lerpStages(t, [
      { until: 0.18, point: sphere },
      { until: 0.42, point: sphere },
      { until: 1, point: map },
    ])
  },
  caption: (t) => {
    const progress = clamp01(t)
    if (progress <= 0.02) return "The globe"
    if (progress < 0.2) return "A lamp sits at the center of Earth"
    if (progress < 0.42) return "A flat card waits beside the globe"
    if (progress < 0.98) return "The lamp throws the land onto the card"
    return "Gnomonic"
  },
  visuals: gnomonicVisuals,
})

const stereographicStory = makeStory({
  kind: "stereographic",
  patches: stripPatches(-90, 90, -180, 180, 16),
  clip: { ...GNOMONIC_CENTER, angleDeg: STEREO_CLIP },
  latMin: -90,
  latMax: 90,
  visible: (lat, lon) =>
    angularDistance(lat, lon, GNOMONIC_CENTER) <= STEREO_CLIP,
  point: (lat, lon, t) => {
    const clipped = clampToClip(lat, lon, GNOMONIC_CENTER, STEREO_CLIP)
    const sphere = spherePoint(clipped.lat, clipped.lon)
    const map = stereoFitted(clipped.lat, clipped.lon)
    return lerpStages(t, [
      { until: 0.16, point: sphere },
      { until: 0.4, point: sphere },
      { until: 1, point: map },
    ])
  },
  caption: (t) => {
    const progress = clamp01(t)
    if (progress <= 0.02) return "The globe"
    if (progress < 0.32) return "The lamp moves to the far side"
    if (progress < 0.48) return "A flat card waits on the near side"
    if (progress < 0.98) return "The lamp casts the land onto the card"
    return "Stereographic"
  },
  visuals: stereoVisuals,
})

const orteliusStory = makeStory({
  kind: "ortelius-oval",
  patches: [
    ...bandPatches([{ latMin: -90, latMax: 90 }], -90, 90, [-45, 0, 45]),
    ...bandPatches([{ latMin: -90, latMax: 90 }], -180, -90, [-135]),
    ...bandPatches([{ latMin: -90, latMax: 90 }], 90, 180, [135]),
  ],
  clip: null,
  latMin: -90,
  latMax: 90,
  point: (lat, lon, t) => {
    const usedLon = wrapLongitude(lon)
    const sphere = spherePoint(lat, usedLon)
    const near = Math.abs(usedLon) <= 90
    const globular = globularHemispherePoint(
      lat,
      Math.max(-90, Math.min(90, usedLon))
    )
    const map = orteliusFitted(lat, usedLon)
    if (near) {
      return lerpStages(t, [
        { until: 0.12, point: sphere },
        { until: 0.48, point: globular },
        { until: 1, point: map },
      ])
    }
    const parked = {
      x: sphere.x * 0.15,
      y: sphere.y,
      z: sphere.z - 0.2,
    }
    return lerpStages(t, [
      { until: 0.12, point: sphere },
      { until: 0.48, point: parked },
      { until: 0.78, point: map },
      { until: 1, point: map },
    ])
  },
  caption: (t) => {
    const progress = clamp01(t)
    if (progress <= 0.02) return "The globe"
    if (progress < 0.48) return "The near half is ruled with circle arcs"
    if (progress < 0.98) return "The far half slides out to the sides"
    return "Ortelius oval"
  },
  visuals: () => EMPTY_VISUALS,
})

const gaussKrugerStory = makeStory({
  kind: "gauss-kruger",
  patches: stripPatches(-90, 90, -GK_MAX_LON, GK_MAX_LON, 12),
  clip: null,
  latMin: -90,
  latMax: 90,
  visible: (_lat, lon) => Math.abs(lon) <= GK_MAX_LON,
  point: (lat, lon, t) => {
    const usedLon = Math.max(-GK_MAX_LON, Math.min(GK_MAX_LON, lon))
    const sphere = spherePoint(lat, usedLon)
    const progress = clamp01(t)
    if (progress <= 0.12) return sphere
    const tube = sideCylinderPoint(lat, usedLon)
    if (progress <= 0.38) {
      return lerpVec(
        sphere,
        tube,
        easeInOutCubic(stageProgress(progress, 0.12, 0.38))
      )
    }
    if (progress <= 0.7) {
      const u = easeInOutCubic(stageProgress(progress, 0.38, 0.7))
      return faceCameraSide(unrolledSideTubePoint(lat, usedLon, u), u)
    }
    const flat = faceCameraSide(unrolledSideTubePoint(lat, usedLon, 1), 1)
    const map = gaussKrugerFitted(lat, usedLon)
    return lerpVec(flat, map, easeInOutCubic(stageProgress(progress, 0.7, 1)))
  },
  caption: (t) => {
    const progress = clamp01(t)
    if (progress <= 0.02) return "The globe"
    if (progress < 0.38) return "A paper tube lies on its side"
    if (progress < 0.7) return "The tube unrolls"
    if (progress < 0.98) return "The map stretches east and west"
    return "Gauss–Krüger"
  },
  visuals: (t) => {
    const progress = clamp01(t)
    if (progress < 0.12 || progress >= 0.7) return EMPTY_VISUALS
    const unroll = easeInOutCubic(stageProgress(progress, 0.38, 0.7))
    return {
      ...EMPTY_VISUALS,
      tube: {
        axis: "side",
        opacity: 0.22 * (1 - unroll),
        unroll,
      },
    }
  },
})

const peirceStory = makeStory({
  kind: "peirce-quincuncial",
  patches: peirceStoryPatches,
  clip: null,
  latMin: -90,
  latMax: 90,
  point: (lat, lon, t, patchIndex) => {
    const sphere = spherePoint(lat, lon)
    const octa = octahedronPoint(lat, lon)
    const map = peirceMapPoint(lat, lon, patchIndex)
    const flatOcta = { x: octa.x * 2.1, y: octa.y * 2.1, z: 0 }
    return lerpStages(t, [
      { until: 0.14, point: sphere },
      { until: 0.42, point: octa },
      { until: 0.68, point: flatOcta },
      { until: 1, point: map },
    ])
  },
  caption: (t) => {
    const progress = clamp01(t)
    if (progress <= 0.02) return "The globe"
    if (progress < 0.42) return "The globe becomes an eight-faced solid"
    if (progress < 0.68) return "The solid unfolds into a square"
    if (progress < 0.98) return "The square becomes the Peirce map"
    return "Peirce quincuncial"
  },
  visuals: () => EMPTY_VISUALS,
})

const vanDerGrintenStory = makeStory({
  kind: "van-der-grinten",
  patches: stripPatches(-90, 90),
  clip: null,
  latMin: -90,
  latMax: 90,
  point: (lat, lon, t) => {
    const sphere = spherePoint(lat, lon)
    const flat = {
      x: wrapLongitude(lon) * DEG,
      y: lat * DEG,
      z: 0,
    }
    const map = vanDerGrintenFitted(lat, lon)
    return lerpStages(t, [
      { until: 0.12, point: sphere },
      { until: 0.5, point: flat },
      { until: 1, point: map },
    ])
  },
  caption: (t) => {
    const progress = clamp01(t)
    if (progress <= 0.02) return "The globe"
    if (progress < 0.5) return "The globe opens flat"
    if (progress < 0.98) return "The map is drawn into one big circle"
    return "Van der Grinten"
  },
  visuals: () => EMPTY_VISUALS,
})

const gallPetersStory = makeStory({
  kind: "gall-peters",
  patches: stripPatches(-90, 90),
  clip: null,
  latMin: -90,
  latMax: 90,
  point: (lat, lon, t) => {
    const usedLon = wrapLongitude(lon)
    const sphere = spherePoint(lat, usedLon)
    const progress = clamp01(t)
    if (progress <= MERCATOR_STAGE.globeEnd) return sphere

    const tube = cylinderPoint(lat, usedLon)
    if (progress <= MERCATOR_STAGE.tubeEnd) {
      return lerpVec(
        sphere,
        tube,
        easeInOutCubic(
          stageProgress(
            progress,
            MERCATOR_STAGE.globeEnd,
            MERCATOR_STAGE.tubeEnd
          )
        )
      )
    }

    if (progress <= MERCATOR_STAGE.unrollEnd) {
      const u = easeInOutCubic(
        stageProgress(
          progress,
          MERCATOR_STAGE.tubeEnd,
          MERCATOR_STAGE.unrollEnd
        )
      )
      return faceCamera(unrolledTubePoint(lat, usedLon, u), u)
    }

    const flat = faceCamera(unrolledTubePoint(lat, usedLon, 1), 1)
    const map = gallPetersMapPoint(lat, usedLon)
    return lerpVec(
      flat,
      map,
      easeInOutCubic(stageProgress(progress, MERCATOR_STAGE.unrollEnd, 1))
    )
  },
  caption: (t) => {
    const progress = clamp01(t)
    if (progress <= 0.02) return "The globe"
    if (progress < MERCATOR_STAGE.globeEnd) return "The globe"
    if (progress < MERCATOR_STAGE.tubeEnd) return "A paper tube wraps the globe"
    if (progress < MERCATOR_STAGE.unrollEnd) return "The tube unrolls"
    if (progress < 0.98)
      return "The map squashes north and south so sizes stay true"
    return "Gall–Peters"
  },
  visuals: (t) => {
    const progress = clamp01(t)
    if (
      progress < MERCATOR_STAGE.globeEnd ||
      progress >= MERCATOR_STAGE.unrollEnd
    ) {
      return EMPTY_VISUALS
    }
    const unroll = easeInOutCubic(
      stageProgress(progress, MERCATOR_STAGE.tubeEnd, MERCATOR_STAGE.unrollEnd)
    )
    return {
      ...EMPTY_VISUALS,
      tube: {
        axis: "polar",
        opacity: 0.22 * (1 - unroll),
        unroll,
      },
    }
  },
})

const boggsStory = makeStory({
  kind: "boggs-eumorphic",
  patches: stripPatches(-90, 90),
  clip: null,
  latMin: -90,
  latMax: 90,
  point: (lat, lon, t) => {
    const sphere = spherePoint(lat, lon)
    const sinusoidal = sinusoidalFitted(lat, lon)
    const mollweide = mollweideFitted(lat, lon)
    const boggs = boggsFitted(lat, lon)
    return lerpStages(t, [
      { until: 0.12, point: sphere },
      { until: 0.4, point: sinusoidal },
      { until: 0.7, point: mollweide },
      { until: 1, point: boggs },
    ])
  },
  caption: (t) => {
    const progress = clamp01(t)
    if (progress <= 0.02) return "The globe"
    if (progress < 0.4) return "A pointed sinusoidal map"
    if (progress < 0.7) return "An oval Mollweide map"
    if (progress < 0.98) return "The two maps average into Boggs"
    return "Boggs eumorphic"
  },
  visuals: () => EMPTY_VISUALS,
})

const gottStory = makeStory({
  kind: "gott-goldberg-vanderbei",
  patches: [
    ...bandPatches([{ latMin: 0, latMax: 90 }], -180, 180, [-90, 0, 90]),
    ...bandPatches([{ latMin: -90, latMax: 0 }], -180, 180, [-90, 0, 90]),
  ],
  clip: null,
  latMin: -90,
  latMax: 90,
  point: (lat, lon, t, patchIndex) => {
    const north = patchIndex < 4
    const sphere = spherePoint(lat, lon)
    const split = {
      x: sphere.x,
      y: sphere.y + (north ? 0.18 : -0.18),
      z: sphere.z,
    }
    const stacked = gottDiscPoint(lat, lon, north)
    const disc = gottHemispherePoint(lat, lon, north)
    return lerpStages(t, [
      { until: 0.12, point: sphere },
      { until: 0.32, point: split },
      { until: 0.62, point: stacked },
      { until: 1, point: disc },
    ])
  },
  caption: (t) => {
    const progress = clamp01(t)
    if (progress <= 0.02) return "The globe"
    if (progress < 0.32) return "The globe splits at the equator"
    if (progress < 0.62) return "Each half flattens into a disc"
    if (progress < 0.98) return "One disc swings out beside the other"
    return "Gott, Goldberg and Vanderbei"
  },
  visuals: (t) => {
    const progress = clamp01(t)
    if (progress < 0.12 || progress > 0.4) return EMPTY_VISUALS
    return {
      ...EMPTY_VISUALS,
      cuts: {
        meridians: [],
        opacity: 0.9,
        trace: stageProgress(progress, 0.12, 0.28),
      },
    }
  },
})

const STORIES: Record<StoryKind, ProjectionStory> = {
  globe: globeStory,
  mercator: mercatorStory,
  "equal-earth": equalEarthStory,
  gnomonic: gnomonicStory,
  stereographic: stereographicStory,
  "ortelius-oval": orteliusStory,
  "gauss-kruger": gaussKrugerStory,
  "peirce-quincuncial": peirceStory,
  "van-der-grinten": vanDerGrintenStory,
  "boggs-eumorphic": boggsStory,
  "gall-peters": gallPetersStory,
  "gott-goldberg-vanderbei": gottStory,
}

export function getStory(kind: StoryKind): ProjectionStory {
  return STORIES[kind]
}

export function storyPoint(
  kind: StoryKind,
  lat: number,
  lon: number,
  t: number,
  patchIndex = 0
): MorphVec {
  return getStory(kind).point(lat, lon, t, patchIndex)
}

export function storyBounds(kind: StoryKind, t: number) {
  const story = getStory(kind)
  const bounds = {
    minX: Infinity,
    maxX: -Infinity,
    minY: Infinity,
    maxY: -Infinity,
    minZ: Infinity,
    maxZ: -Infinity,
  }
  for (let lat = story.latMin; lat <= story.latMax; lat += 10) {
    for (let lon = -180; lon <= 180; lon += 10) {
      if (!story.visible(lat, lon)) continue
      const patchIndex =
        kind === "gott-goldberg-vanderbei"
          ? lat < 0
            ? 4
            : 0
          : kind === "peirce-quincuncial"
            ? peircePatchIndex(lon)
            : stripIndexForLon(lon)
      const point = story.point(lat, lon, t, patchIndex)
      bounds.minX = Math.min(bounds.minX, point.x)
      bounds.maxX = Math.max(bounds.maxX, point.x)
      bounds.minY = Math.min(bounds.minY, point.y)
      bounds.maxY = Math.max(bounds.maxY, point.y)
      bounds.minZ = Math.min(bounds.minZ, point.z)
      bounds.maxZ = Math.max(bounds.maxZ, point.z)
    }
  }
  return bounds
}

export function storyFraming(kind: StoryKind, t: number, aspect: number) {
  const bounds = storyBounds(kind, t)
  const lookAt = {
    x: (bounds.minX + bounds.maxX) / 2,
    y: (bounds.minY + bounds.maxY) / 2,
    z: (bounds.minZ + bounds.maxZ) / 2,
  }
  const width = Math.max(0.4, bounds.maxX - bounds.minX)
  const height = Math.max(0.4, bounds.maxY - bounds.minY)
  const depth = Math.max(0.4, bounds.maxZ - bounds.minZ)
  const safeAspect = aspect > 0 ? aspect : 1
  const fov = (45 * Math.PI) / 180
  const fitHeight = height / 2 / Math.tan(fov / 2)
  const fitWidth = width / 2 / Math.tan(fov / 2) / safeAspect
  const distance = Math.max(fitHeight, fitWidth, depth) * 1.28 + 0.55
  return { distance, lookAt }
}

export function storyLatLonFromUv(
  kind: StoryKind,
  u: number,
  v: number
): { lat: number; lon: number } {
  const story = getStory(kind)
  return {
    lon: wrapLongitude(u * 360 - 180),
    lat: story.latMin + clamp01(v) * (story.latMax - story.latMin),
  }
}

export function clipCenterVector(clip: StoryClip): MorphVec {
  return latLonToXyz(clip.lat, clip.lon, 1)
}

export function fittedMapPoint(
  kind: StoryKind,
  lat: number,
  lon: number
): MorphVec {
  const patchIndex =
    kind === "gott-goldberg-vanderbei" && lat < 0
      ? 4
      : kind === "peirce-quincuncial"
        ? peircePatchIndex(lon)
        : 0
  return getStory(kind).point(lat, lon, 1, patchIndex)
}

function peircePatchIndex(lon: number): number {
  const wrapped = wrapLongitude(lon)
  if (wrapped < -90) return 0
  if (wrapped < 0) return 1
  if (wrapped < 90) return 2
  return 3
}
