import * as THREE from "three"
import { Line2 } from "three/addons/lines/Line2.js"
import { LineGeometry } from "three/addons/lines/LineGeometry.js"
import { LineMaterial } from "three/addons/lines/LineMaterial.js"

import { HALF_MARK_ORANGE, HALF_MARK_WHITE } from "./half-marks"
import {
  EARTH_COAST,
  EARTH_ICE_COAST,
  HEMISPHERE_CUT_FACE,
  OCEAN_FILL,
  OCEAN_FILL_DIM,
  OCEAN_PAINT,
  WORLD_OCEAN_FILL,
} from "./earth-style"
import {
  latLonToXyz,
  wrapLongitude,
  type HemisphereId,
  type LatLon,
  type OceanId,
} from "./geo-math"
import { oceanFromLatLon } from "./oceans"
import {
  alignRingTo,
  closeRing,
  polygonIsIce,
  ringContainsPole,
  unwrapRing,
  type LandPolygon,
  type LonLat,
} from "./land"

const EARTH_RADIUS = 1
const LAND_FILL_RADIUS = EARTH_RADIUS * 1.003
const LAND_OUTLINE_RADIUS = EARTH_RADIUS * 1.006
const COUNTRY_FILL_RADIUS = EARTH_RADIUS * 1.008
const COUNTRY_OUTLINE_RADIUS = EARTH_RADIUS * 1.01
const LAKE_FILL_RADIUS = EARTH_RADIUS * 1.011
const LAKE_OUTLINE_RADIUS = EARTH_RADIUS * 1.0115
const GRID_LINE_RADIUS = EARTH_RADIUS * 1.012
const REFERENCE_LINE_RADIUS = EARTH_RADIUS * 1.014
const BAND_TINT_RADIUS = EARTH_RADIUS * 1.016
const OCEAN_FILL_RADIUS = EARTH_RADIUS * 1.001
const OCEAN_TEXTURE_WIDTH = 1024
const OCEAN_TEXTURE_HEIGHT = 512
const POLE_LAT_EPSILON = 0.05
const ANTIMERIDIAN_LON = 179.999
const OUTLINE_STEP_DEG = 4

export function lineFromLatLon(
  points: LatLon[],
  color: number,
  radius = GRID_LINE_RADIUS
) {
  const positions = points.flatMap((point) => {
    const xyz = latLonToXyz(point.lat, point.lon, radius)
    return [xyz.x, xyz.y, xyz.z]
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  return new THREE.Line(
    geometry,
    new THREE.LineBasicMaterial({ color, linewidth: 2 })
  )
}

export type ThickLineOptions = {
  color: number | string
  linewidth?: number
  dashed?: boolean
  dashSize?: number
  gapSize?: number
  radius?: number
  resolution?: { width: number; height: number }
}

export function thickLineFromLatLon(
  points: LatLon[],
  options: ThickLineOptions
) {
  const radius = options.radius ?? REFERENCE_LINE_RADIUS
  const positions = points.flatMap((point) => {
    const xyz = latLonToXyz(point.lat, point.lon, radius)
    return [xyz.x, xyz.y, xyz.z]
  })
  const geometry = new LineGeometry()
  geometry.setPositions(positions)
  const material = new LineMaterial({
    color: options.color,
    dashed: options.dashed ?? false,
    dashSize: options.dashSize ?? 0.12,
    gapSize: options.gapSize ?? 0.08,
    worldUnits: false,
  })
  material.linewidth = options.linewidth ?? 2
  if (options.resolution) {
    material.resolution.set(options.resolution.width, options.resolution.height)
  }
  const line = new Line2(geometry, material)
  if (options.dashed) line.computeLineDistances()
  return line
}

export function setLineMaterialResolution(
  object: THREE.Object3D,
  width: number,
  height: number
) {
  object.traverse((child) => {
    if (!(child instanceof Line2)) return
    child.material.resolution.set(width, height)
  })
}

function isPoleVertex(lat: number) {
  return Math.abs(lat) > 90 - POLE_LAT_EPSILON
}

function isAntimeridianVertex(lon: number) {
  return Math.abs(lon) >= ANTIMERIDIAN_LON
}

function shouldSkipOutlineEdge(start: LonLat, end: LonLat) {
  if (isPoleVertex(start[1]) || isPoleVertex(end[1])) return true
  if (Math.abs(end[0] - start[0]) > 180) return true
  if (isAntimeridianVertex(start[0]) && isAntimeridianVertex(end[0]))
    return true
  return false
}

function densifyOutlineEdge(
  start: LonLat,
  end: LonLat,
  maxStepDeg = OUTLINE_STEP_DEG
): LonLat[] {
  const points: LonLat[] = [start]
  let lonDelta = end[0] - start[0]
  while (lonDelta > 180) lonDelta -= 360
  while (lonDelta < -180) lonDelta += 360
  const latDelta = end[1] - start[1]
  const steps = Math.max(
    1,
    Math.ceil(Math.max(Math.abs(lonDelta), Math.abs(latDelta)) / maxStepDeg)
  )
  for (let step = 1; step < steps; step += 1) {
    const t = step / steps
    points.push([start[0] + lonDelta * t, start[1] + latDelta * t])
  }
  points.push(end)
  return points
}

function appendRingOutlinePositions(
  ring: LonLat[],
  radius: number,
  positions: number[]
) {
  const open = closeRing(ring)
  if (open.length < 2) return
  for (let index = 0; index < open.length; index += 1) {
    const start = open[index]!
    const end = open[(index + 1) % open.length]!
    if (shouldSkipOutlineEdge(start, end)) continue
    const dense = densifyOutlineEdge(start, end)
    for (let pointIndex = 1; pointIndex < dense.length; pointIndex += 1) {
      const from = dense[pointIndex - 1]!
      const to = dense[pointIndex]!
      const fromXyz = latLonToXyz(from[1], from[0], radius)
      const toXyz = latLonToXyz(to[1], to[0], radius)
      positions.push(fromXyz.x, fromXyz.y, fromXyz.z, toXyz.x, toXyz.y, toXyz.z)
    }
  }
}

export function appendPolygonOutlinePositions(
  polygon: LandPolygon,
  radius: number,
  positions: number[]
) {
  appendRingOutlinePositions(polygon.outer, radius, positions)
  for (const hole of polygon.holes) {
    appendRingOutlinePositions(hole, radius, positions)
  }
}

export function lineSegmentsFromPositions(positions: number[], color: number) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  return new THREE.LineSegments(
    geometry,
    new THREE.LineBasicMaterial({ color })
  )
}

export function countryOutline(
  polygon: LandPolygon,
  color: number,
  radius = COUNTRY_OUTLINE_RADIUS
) {
  const positions: number[] = []
  appendPolygonOutlinePositions(polygon, radius, positions)
  return lineSegmentsFromPositions(positions, color)
}

function densifyUnwrappedRing(ring: LonLat[], maxStepDeg = 4): LonLat[] {
  const open = closeRing(ring)
  if (open.length === 0) return []
  const points: LonLat[] = []
  for (let index = 0; index < open.length; index += 1) {
    const current = open[index]!
    const next = open[(index + 1) % open.length]!
    points.push(current)
    let lonDelta = next[0] - current[0]
    while (lonDelta > 180) lonDelta -= 360
    while (lonDelta < -180) lonDelta += 360
    const latDelta = next[1] - current[1]
    const steps = Math.max(
      1,
      Math.ceil(Math.max(Math.abs(lonDelta), Math.abs(latDelta)) / maxStepDeg)
    )
    for (let step = 1; step < steps; step += 1) {
      const t = step / steps
      points.push([current[0] + lonDelta * t, current[1] + latDelta * t])
    }
  }
  return points
}

function preparedLandRings(polygon: LandPolygon) {
  const outer = densifyUnwrappedRing(unwrapRing(closeRing(polygon.outer)))
  const holes = polygon.holes
    .map((hole) =>
      densifyUnwrappedRing(alignRingTo(unwrapRing(closeRing(hole)), outer))
    )
    .filter((hole) => hole.length >= 3)
  return { outer, holes }
}

const MAX_FILL_EDGE_RAD = (5 * Math.PI) / 180
const MAX_FILL_EDGE_DEG = 4

function midpointOnSphere(a: THREE.Vector3, b: THREE.Vector3, radius: number) {
  return a.clone().add(b).normalize().multiplyScalar(radius)
}

function lonLatEdgeDeg(start: LonLat, end: LonLat) {
  return Math.max(Math.abs(end[0] - start[0]), Math.abs(end[1] - start[1]))
}

function midpointLonLat(start: LonLat, end: LonLat): LonLat {
  return [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2]
}

function subdivideLonLatTriangle(
  a: LonLat,
  b: LonLat,
  c: LonLat,
  maxStepDeg: number,
  emit: (a: LonLat, b: LonLat, c: LonLat) => void
) {
  const ab = lonLatEdgeDeg(a, b)
  const bc = lonLatEdgeDeg(b, c)
  const ca = lonLatEdgeDeg(c, a)
  if (ab <= maxStepDeg && bc <= maxStepDeg && ca <= maxStepDeg) {
    emit(a, b, c)
    return
  }
  if (ab >= bc && ab >= ca) {
    const mid = midpointLonLat(a, b)
    subdivideLonLatTriangle(a, mid, c, maxStepDeg, emit)
    subdivideLonLatTriangle(mid, b, c, maxStepDeg, emit)
    return
  }
  if (bc >= ca) {
    const mid = midpointLonLat(b, c)
    subdivideLonLatTriangle(b, mid, a, maxStepDeg, emit)
    subdivideLonLatTriangle(mid, c, a, maxStepDeg, emit)
    return
  }
  const mid = midpointLonLat(c, a)
  subdivideLonLatTriangle(c, mid, b, maxStepDeg, emit)
  subdivideLonLatTriangle(mid, a, b, maxStepDeg, emit)
}

function lonLatToVector(lon: number, lat: number, radius: number) {
  const xyz = latLonToXyz(lat, lon, radius)
  return new THREE.Vector3(xyz.x, xyz.y, xyz.z)
}

function subdivideSphereTriangleToFit(
  a: THREE.Vector3,
  b: THREE.Vector3,
  c: THREE.Vector3,
  radius: number,
  positions: number[],
  maxAngle = MAX_FILL_EDGE_RAD
) {
  if (
    a.angleTo(b) <= maxAngle &&
    b.angleTo(c) <= maxAngle &&
    c.angleTo(a) <= maxAngle
  ) {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
    return
  }
  const ab = midpointOnSphere(a, b, radius)
  const bc = midpointOnSphere(b, c, radius)
  const ca = midpointOnSphere(c, a, radius)
  subdivideSphereTriangleToFit(a, ab, ca, radius, positions, maxAngle)
  subdivideSphereTriangleToFit(b, bc, ab, radius, positions, maxAngle)
  subdivideSphereTriangleToFit(c, ca, bc, radius, positions, maxAngle)
  subdivideSphereTriangleToFit(ab, bc, ca, radius, positions, maxAngle)
}

function geometryFromLonLatTriangles(
  vertices: Array<[number, number]>,
  triangles: number[][],
  radius: number
) {
  const positions: number[] = []
  for (const triangle of triangles) {
    const a = vertices[triangle[0] ?? -1]
    const b = vertices[triangle[1] ?? -1]
    const c = vertices[triangle[2] ?? -1]
    if (!a || !b || !c) continue
    subdivideLonLatTriangle(a, b, c, MAX_FILL_EDGE_DEG, (p, q, r) => {
      subdivideSphereTriangleToFit(
        lonLatToVector(p[0], p[1], radius),
        lonLatToVector(q[0], q[1], radius),
        lonLatToVector(r[0], r[1], radius),
        radius,
        positions
      )
    })
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.computeVertexNormals()
  return geometry
}

type FillMaterialOptions = {
  opacity?: number
  transparent?: boolean
}

function fillMaterial(color: string, options?: FillMaterialOptions) {
  const transparent = options?.transparent ?? false
  return new THREE.MeshBasicMaterial({
    color,
    transparent,
    opacity: options?.opacity ?? 1,
    side: THREE.DoubleSide,
    depthWrite: !transparent,
  })
}

function polarPlanePoint(
  lon: number,
  lat: number,
  pole: "north" | "south"
): [number, number] {
  const rho = pole === "south" ? lat + 90 : 90 - lat
  const rad = (lon * Math.PI) / 180
  return [rho * Math.cos(rad), rho * Math.sin(rad)]
}

function polarPlaneToLonLat(
  x: number,
  y: number,
  pole: "north" | "south"
): LonLat {
  const rho = Math.hypot(x, y)
  const lon = (Math.atan2(y, x) * 180) / Math.PI
  const lat = pole === "south" ? rho - 90 : 90 - rho
  return [lon, lat]
}

function subdividePolarPlaneTriangle(
  a: [number, number],
  b: [number, number],
  c: [number, number],
  pole: "north" | "south",
  radius: number,
  positions: number[]
) {
  const ab = Math.hypot(b[0] - a[0], b[1] - a[1])
  const bc = Math.hypot(c[0] - b[0], c[1] - b[1])
  const ca = Math.hypot(a[0] - c[0], a[1] - c[1])
  if (
    ab <= MAX_FILL_EDGE_DEG &&
    bc <= MAX_FILL_EDGE_DEG &&
    ca <= MAX_FILL_EDGE_DEG
  ) {
    const lonLatA = polarPlaneToLonLat(a[0], a[1], pole)
    const lonLatB = polarPlaneToLonLat(b[0], b[1], pole)
    const lonLatC = polarPlaneToLonLat(c[0], c[1], pole)
    subdivideSphereTriangleToFit(
      lonLatToVector(lonLatA[0], lonLatA[1], radius),
      lonLatToVector(lonLatB[0], lonLatB[1], radius),
      lonLatToVector(lonLatC[0], lonLatC[1], radius),
      radius,
      positions
    )
    return
  }
  if (ab >= bc && ab >= ca) {
    const mid: [number, number] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    subdividePolarPlaneTriangle(a, mid, c, pole, radius, positions)
    subdividePolarPlaneTriangle(mid, b, c, pole, radius, positions)
    return
  }
  if (bc >= ca) {
    const mid: [number, number] = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]
    subdividePolarPlaneTriangle(b, mid, a, pole, radius, positions)
    subdividePolarPlaneTriangle(mid, c, a, pole, radius, positions)
    return
  }
  const mid: [number, number] = [(c[0] + a[0]) / 2, (c[1] + a[1]) / 2]
  subdividePolarPlaneTriangle(c, mid, b, pole, radius, positions)
  subdividePolarPlaneTriangle(mid, a, b, pole, radius, positions)
}

function polarLandFill(
  polygon: LandPolygon,
  pole: "north" | "south",
  color: string,
  radius: number,
  materialOptions?: FillMaterialOptions
) {
  const group = new THREE.Group()
  const coast = densifyUnwrappedRing(
    unwrapRing(
      closeRing(polygon.outer).filter(
        (pair) => Math.abs(pair[1]) < 90 - POLE_LAT_EPSILON
      )
    )
  )
  if (coast.length < 3) return group

  const contour = coast.map((pair) => {
    const plane = polarPlanePoint(pair[0], pair[1], pole)
    return new THREE.Vector2(plane[0], plane[1])
  })
  const holeContours = polygon.holes
    .map((hole) =>
      densifyUnwrappedRing(unwrapRing(closeRing(hole))).map((pair) => {
        const plane = polarPlanePoint(pair[0], pair[1], pole)
        return new THREE.Vector2(plane[0], plane[1])
      })
    )
    .filter((hole) => hole.length >= 3)
  const triangles = THREE.ShapeUtils.triangulateShape(contour, holeContours)
  if (triangles.length === 0) return group

  const planeVertices = [
    ...contour.map((point) => [point.x, point.y] as [number, number]),
    ...holeContours.flatMap((hole) =>
      hole.map((point) => [point.x, point.y] as [number, number])
    ),
  ]
  const positions: number[] = []
  for (const triangle of triangles) {
    const a = planeVertices[triangle[0] ?? -1]
    const b = planeVertices[triangle[1] ?? -1]
    const c = planeVertices[triangle[2] ?? -1]
    if (!a || !b || !c) continue
    subdividePolarPlaneTriangle(a, b, c, pole, radius, positions)
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.computeVertexNormals()
  group.add(new THREE.Mesh(geometry, fillMaterial(color, materialOptions)))
  return group
}

function triangulatedFill(
  polygon: LandPolygon,
  color: string,
  radius: number,
  materialOptions?: FillMaterialOptions
) {
  const group = new THREE.Group()
  const { outer, holes } = preparedLandRings(polygon)
  if (outer.length < 3) return group

  const contour = outer.map((pair) => new THREE.Vector2(pair[0], pair[1]))
  const holeContours = holes.map((hole) =>
    hole.map((pair) => new THREE.Vector2(pair[0], pair[1]))
  )
  const triangles = THREE.ShapeUtils.triangulateShape(contour, holeContours)
  if (triangles.length === 0) return group

  const geometry = geometryFromLonLatTriangles(
    [...outer, ...holes.flat()],
    triangles,
    radius
  )
  group.add(new THREE.Mesh(geometry, fillMaterial(color, materialOptions)))
  return group
}

function polygonFill(
  polygon: LandPolygon,
  color: string,
  radius: number,
  materialOptions?: FillMaterialOptions
) {
  const pole = ringContainsPole(polygon.outer)
  if (pole) return polarLandFill(polygon, pole, color, radius, materialOptions)
  return triangulatedFill(polygon, color, radius, materialOptions)
}

export function landFill(
  polygon: LandPolygon,
  color: string,
  radius = LAND_FILL_RADIUS
) {
  return polygonFill(polygon, color, radius)
}

export function landOutline(
  polygon: LandPolygon,
  radius = LAND_OUTLINE_RADIUS
) {
  const ice = polygonIsIce(polygon)
  const color = new THREE.Color(ice ? EARTH_ICE_COAST : EARTH_COAST).getHex()
  const positions: number[] = []
  appendPolygonOutlinePositions(polygon, radius, positions)
  return lineSegmentsFromPositions(positions, color)
}

export function countryFill(
  polygon: LandPolygon,
  color: string,
  opacity: number,
  radius = COUNTRY_FILL_RADIUS
) {
  return polygonFill(polygon, color, radius, {
    opacity,
    transparent: true,
  })
}

export function lakeFill(
  polygon: LandPolygon,
  color: string,
  radius = LAKE_FILL_RADIUS
) {
  return polygonFill(polygon, color, radius)
}

export function lakeOutline(
  polygon: LandPolygon,
  radius = LAKE_OUTLINE_RADIUS
) {
  const color = new THREE.Color(EARTH_COAST).getHex()
  const positions: number[] = []
  appendPolygonOutlinePositions(polygon, radius, positions)
  return lineSegmentsFromPositions(positions, color)
}

function bandContains(
  hemisphere: HemisphereId | "arctic" | "southern",
  lat: number,
  lon: number
) {
  if (hemisphere === "north") return lat >= 0
  if (hemisphere === "south") return lat <= 0
  if (hemisphere === "east") return lon >= 0
  if (hemisphere === "west") return lon <= 0
  if (hemisphere === "arctic") return lat >= 66
  return lat <= -60
}

function latLonSphereGeometry(
  radius: number,
  latSteps: number,
  lonSteps: number
) {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let latIndex = 0; latIndex <= latSteps; latIndex += 1) {
    const lat = 90 - (latIndex / latSteps) * 180
    for (let lonIndex = 0; lonIndex <= lonSteps; lonIndex += 1) {
      const lon = -180 + (lonIndex / lonSteps) * 360
      const xyz = latLonToXyz(lat, wrapLongitude(lon), radius)
      positions.push(xyz.x, xyz.y, xyz.z)
      uvs.push(lonIndex / lonSteps, 1 - latIndex / latSteps)
    }
  }
  const stride = lonSteps + 1
  for (let latIndex = 0; latIndex < latSteps; latIndex += 1) {
    for (let lonIndex = 0; lonIndex < lonSteps; lonIndex += 1) {
      const a = latIndex * stride + lonIndex
      const b = a + stride
      indices.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function oceanTextureColor(
  view: "one" | "five",
  ocean: OceanId,
  highlight: OceanId | null
) {
  if (view === "one") return WORLD_OCEAN_FILL
  if (highlight && ocean !== highlight) return OCEAN_FILL_DIM[ocean]
  return OCEAN_FILL[ocean]
}

function sampleOceanIds(): OceanId[] {
  const oceans: OceanId[] = []
  for (let y = 0; y < OCEAN_TEXTURE_HEIGHT; y += 1) {
    const lat = 90 - ((y + 0.5) / OCEAN_TEXTURE_HEIGHT) * 180
    for (let x = 0; x < OCEAN_TEXTURE_WIDTH; x += 1) {
      const lon = -180 + ((x + 0.5) / OCEAN_TEXTURE_WIDTH) * 360
      oceans.push(oceanFromLatLon(lat, lon))
    }
  }
  return oceans
}

function oceanNeighborIds(oceans: OceanId[], x: number, y: number) {
  const ocean = oceans[y * OCEAN_TEXTURE_WIDTH + x]!
  const right =
    oceans[y * OCEAN_TEXTURE_WIDTH + ((x + 1) % OCEAN_TEXTURE_WIDTH)]!
  const down =
    y + 1 < OCEAN_TEXTURE_HEIGHT
      ? oceans[(y + 1) * OCEAN_TEXTURE_WIDTH + x]!
      : ocean
  return { ocean, right, down }
}

function oceanTextureMesh(
  paint: (
    oceans: OceanId[],
    x: number,
    y: number
  ) => { color: string; alpha: number },
  transparent: boolean
) {
  const canvas = document.createElement("canvas")
  canvas.width = OCEAN_TEXTURE_WIDTH
  canvas.height = OCEAN_TEXTURE_HEIGHT
  const context = canvas.getContext("2d")
  if (!context) {
    return new THREE.Mesh(
      latLonSphereGeometry(OCEAN_FILL_RADIUS, 48, 96),
      new THREE.MeshPhongMaterial({
        color: WORLD_OCEAN_FILL,
        shininess: 18,
        transparent,
        opacity: transparent ? 0 : 1,
      })
    )
  }

  const oceans = sampleOceanIds()
  const image = context.createImageData(
    OCEAN_TEXTURE_WIDTH,
    OCEAN_TEXTURE_HEIGHT
  )
  for (let y = 0; y < OCEAN_TEXTURE_HEIGHT; y += 1) {
    for (let x = 0; x < OCEAN_TEXTURE_WIDTH; x += 1) {
      const index = y * OCEAN_TEXTURE_WIDTH + x
      const painted = paint(oceans, x, y)
      const rgb = new THREE.Color(painted.color)
      const offset = index * 4
      image.data[offset] = Math.round(rgb.r * 255)
      image.data[offset + 1] = Math.round(rgb.g * 255)
      image.data[offset + 2] = Math.round(rgb.b * 255)
      image.data[offset + 3] = painted.alpha
    }
  }
  context.putImageData(image, 0, 0)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  const material = new THREE.MeshPhongMaterial({
    map: texture,
    shininess: 18,
    transparent,
    depthWrite: !transparent,
  })
  const mesh = new THREE.Mesh(
    latLonSphereGeometry(OCEAN_FILL_RADIUS, 64, 128),
    material
  )
  mesh.userData.oceanTexture = texture
  return mesh
}

export function oceanRegionMesh(
  view: "one" | "five",
  highlight: OceanId | null
) {
  return oceanTextureMesh((oceans, x, y) => {
    const { ocean, right, down } = oceanNeighborIds(oceans, x, y)
    let color = oceanTextureColor(view, ocean, highlight)
    if (view === "five" && (right !== ocean || down !== ocean)) {
      color = "#f8fafc"
    }
    return { color, alpha: 255 }
  }, false)
}

export function paintedOceanMesh(painted: OceanId[], distinct = false) {
  const shown = new Set(painted)
  return oceanTextureMesh((oceans, x, y) => {
    const { ocean, right, down } = oceanNeighborIds(oceans, x, y)
    if (!shown.has(ocean)) {
      return { color: HALF_MARK_ORANGE, alpha: 0 }
    }
    const fill = distinct ? OCEAN_PAINT[ocean] : HALF_MARK_ORANGE
    const edge = distinct
      ? right !== ocean || down !== ocean
      : !shown.has(right) || !shown.has(down)
    return {
      color: edge ? HALF_MARK_WHITE : fill,
      alpha: 255,
    }
  }, true)
}

export function latLonBandTint(
  band: HemisphereId | "arctic" | "southern",
  color: number,
  opacity: number
) {
  const positions: number[] = []
  const indices: number[] = []
  const latStep = 6
  const lonStep = 6
  const radius = BAND_TINT_RADIUS
  let vertex = 0

  for (let lat = -90; lat < 90; lat += latStep) {
    for (let lon = -180; lon < 180; lon += lonStep) {
      const corners: LatLon[] = [
        { lat, lon },
        { lat, lon: lon + lonStep },
        { lat: lat + latStep, lon: lon + lonStep },
        { lat: lat + latStep, lon },
      ]
      if (
        !corners.every((corner) =>
          bandContains(band, corner.lat, wrapLongitude(corner.lon))
        )
      ) {
        continue
      }
      for (const corner of corners) {
        const xyz = latLonToXyz(corner.lat, wrapLongitude(corner.lon), radius)
        positions.push(xyz.x, xyz.y, xyz.z)
      }
      indices.push(
        vertex,
        vertex + 1,
        vertex + 2,
        vertex,
        vertex + 2,
        vertex + 3
      )
      vertex += 4
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  )
}

function lonInTimezoneBand(lon: number, offsetHours: number) {
  const wrapped = wrapLongitude(lon)
  if (offsetHours === 12) return wrapped >= 172.5
  if (offsetHours === -12) return wrapped < -172.5
  const center = offsetHours * 15
  return wrapped >= center - 7.5 && wrapped < center + 7.5
}

export function timezoneBandsTint(
  colorA: number,
  colorB: number,
  opacity: number
) {
  const group = new THREE.Group()
  const latStep = 6
  const lonStep = 3
  const radius = BAND_TINT_RADIUS

  for (let offset = -12; offset <= 12; offset += 1) {
    const positions: number[] = []
    const indices: number[] = []
    let vertex = 0
    for (let lat = -90; lat < 90; lat += latStep) {
      for (let lon = -180; lon < 180; lon += lonStep) {
        const centerLon = wrapLongitude(lon + lonStep / 2)
        if (!lonInTimezoneBand(centerLon, offset)) continue
        const corners: LatLon[] = [
          { lat, lon },
          { lat, lon: lon + lonStep },
          { lat: lat + latStep, lon: lon + lonStep },
          { lat: lat + latStep, lon },
        ]
        for (const corner of corners) {
          const xyz = latLonToXyz(corner.lat, wrapLongitude(corner.lon), radius)
          positions.push(xyz.x, xyz.y, xyz.z)
        }
        indices.push(
          vertex,
          vertex + 1,
          vertex + 2,
          vertex,
          vertex + 2,
          vertex + 3
        )
        vertex += 4
      }
    }
    if (positions.length === 0) continue
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(positions, 3)
    )
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    group.add(
      new THREE.Mesh(
        geometry,
        new THREE.MeshBasicMaterial({
          color: offset % 2 === 0 ? colorA : colorB,
          transparent: true,
          opacity,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      )
    )
  }
  return group
}

export function disposeObject(object: THREE.Object3D) {
  object.traverse((child) => {
    if (child instanceof THREE.Mesh || child instanceof THREE.Line) {
      child.geometry.dispose()
      const material = child.material
      if (Array.isArray(material)) {
        for (const entry of material) {
          if ("map" in entry && entry.map) entry.map.dispose()
          entry.dispose()
        }
      } else {
        if ("map" in material && material.map) material.map.dispose()
        material.dispose()
      }
    }
  })
}

export type HemisphereSplit = "north-south" | "east-west"

export const HEMISPHERE_SPLIT_DISTANCE = 0.92
export const HEMISPHERE_SPLIT_EPSILON = 0.001

export function hemisphereHalves(
  split: HemisphereSplit
): [HemisphereId, HemisphereId] {
  return split === "north-south" ? ["north", "south"] : ["east", "west"]
}

export function hemisphereClipPlane(
  half: HemisphereId,
  offset: { x: number; y: number; z: number } = { x: 0, y: 0, z: 0 }
) {
  if (half === "north") {
    return new THREE.Plane(new THREE.Vector3(0, 1, 0), -offset.y)
  }
  if (half === "south") {
    return new THREE.Plane(new THREE.Vector3(0, -1, 0), offset.y)
  }
  if (half === "east") {
    return new THREE.Plane(new THREE.Vector3(0, 0, -1), offset.z)
  }
  return new THREE.Plane(new THREE.Vector3(0, 0, 1), -offset.z)
}

export function setHemisphereClipPlaneOffset(
  plane: THREE.Plane,
  half: HemisphereId,
  offset: { x: number; y: number; z: number }
) {
  plane.copy(hemisphereClipPlane(half, offset))
}

export function hemisphereSplitOffset(
  half: HemisphereId,
  amount: number,
  distance = HEMISPHERE_SPLIT_DISTANCE
) {
  const travel = amount * distance
  if (half === "north") return { x: 0, y: travel, z: 0 }
  if (half === "south") return { x: 0, y: -travel, z: 0 }
  if (half === "east") return { x: 0, y: 0, z: -travel }
  return { x: 0, y: 0, z: travel }
}

export function hemisphereForSplitPoint(
  split: HemisphereSplit,
  lat: number,
  lon: number
): HemisphereId {
  if (split === "north-south") return lat >= 0 ? "north" : "south"
  return wrapLongitude(lon) >= 0 ? "east" : "west"
}

export function localPointInHemisphere(
  half: HemisphereId,
  point: { x: number; y: number; z: number },
  epsilon = 0.03
) {
  if (half === "north") return point.y >= -epsilon
  if (half === "south") return point.y <= epsilon
  if (half === "east") return point.z <= epsilon
  return point.z >= -epsilon
}

function cloneMaterialWithClipping(
  material: THREE.Material,
  planes: THREE.Plane[]
) {
  const cloned = material.clone()
  cloned.clippingPlanes = planes
  cloned.clipShadows = true
  cloned.needsUpdate = true
  return cloned
}

export function cloneWithClipping(
  source: THREE.Object3D,
  planes: THREE.Plane[]
) {
  const cloned = source.clone(true)
  cloned.traverse((child) => {
    if (
      !(child instanceof THREE.Mesh) &&
      !(child instanceof THREE.Line) &&
      !(child instanceof THREE.LineSegments)
    ) {
      return
    }
    if (Array.isArray(child.material)) {
      child.material = child.material.map((material) =>
        cloneMaterialWithClipping(material, planes)
      )
      return
    }
    child.material = cloneMaterialWithClipping(child.material, planes)
  })
  return cloned
}

export function disposeClonedMaterials(object: THREE.Object3D) {
  object.traverse((child) => {
    if (
      !(child instanceof THREE.Mesh) &&
      !(child instanceof THREE.Line) &&
      !(child instanceof THREE.LineSegments)
    ) {
      return
    }
    const material = child.material
    if (Array.isArray(material)) {
      for (const entry of material) entry.dispose()
    } else {
      material.dispose()
    }
  })
}

export function hemisphereCutFace(
  half: HemisphereId,
  color = HEMISPHERE_CUT_FACE
) {
  const geometry = new THREE.CircleGeometry(EARTH_RADIUS, 64)
  const material = new THREE.MeshBasicMaterial({
    color,
    side: THREE.DoubleSide,
  })
  const mesh = new THREE.Mesh(geometry, material)
  if (half === "north") {
    mesh.rotation.x = -Math.PI / 2
    mesh.position.y = 0.004
  }
  if (half === "south") {
    mesh.rotation.x = Math.PI / 2
    mesh.position.y = -0.004
  }
  if (half === "east") {
    mesh.rotation.y = Math.PI
    mesh.position.z = -0.004
  }
  if (half === "west") mesh.position.z = 0.004
  mesh.userData.hemisphereCutFace = half
  return mesh
}

export function applyHemisphereSplitOffset(
  object: THREE.Object3D,
  half: HemisphereId,
  amount: number
) {
  const offset = hemisphereSplitOffset(half, amount)
  object.position.set(offset.x, offset.y, offset.z)
}
