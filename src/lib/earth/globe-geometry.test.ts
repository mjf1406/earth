import * as THREE from "three"
import { describe, expect, it } from "vite-plus/test"

import {
  cloneWithClipping,
  countryFill,
  countryOutline,
  hemisphereClipPlane,
  hemisphereCutFace,
  hemisphereForSplitPoint,
  hemisphereHalves,
  hemisphereSplitOffset,
  localPointInHemisphere,
  landFill,
  landOutline,
  thickLineFromLatLon,
} from "./globe-geometry"
import { latLonToXyz, xyzToLatLon } from "./geo-math"
import type { LandPolygon } from "./land"

function minTriangleCentroidRadius(object: THREE.Object3D) {
  let minRadius = Infinity
  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return
    const position = child.geometry.getAttribute("position")
    for (let index = 0; index < position.count; index += 3) {
      const ax = position.getX(index)
      const ay = position.getY(index)
      const az = position.getZ(index)
      const bx = position.getX(index + 1)
      const by = position.getY(index + 1)
      const bz = position.getZ(index + 1)
      const cx = position.getX(index + 2)
      const cy = position.getY(index + 2)
      const cz = position.getZ(index + 2)
      const radius = Math.hypot(
        (ax + bx + cx) / 3,
        (ay + by + cy) / 3,
        (az + bz + cz) / 3
      )
      minRadius = Math.min(minRadius, radius)
    }
  })
  return minRadius
}

function fillCovers(object: THREE.Object3D, lat: number, lon: number) {
  const meshes: THREE.Mesh[] = []
  object.traverse((child) => {
    if (child instanceof THREE.Mesh) meshes.push(child)
  })
  const outer = latLonToXyz(lat, lon, 2)
  const inner = latLonToXyz(lat, lon, 0.5)
  const origin = new THREE.Vector3(outer.x, outer.y, outer.z)
  const target = new THREE.Vector3(inner.x, inner.y, inner.z)
  const raycaster = new THREE.Raycaster()
  raycaster.set(origin, target.sub(origin).normalize())
  return raycaster
    .intersectObjects(meshes, false)
    .some((hit) => hit.distance < 1.5)
}

function outlinePoints(object: THREE.Object3D) {
  const points: Array<{ lat: number; lon: number }> = []
  object.traverse((child) => {
    if (!(child instanceof THREE.Line)) return
    const position = child.geometry.getAttribute("position")
    for (let index = 0; index < position.count; index += 1) {
      points.push(
        xyzToLatLon(
          position.getX(index),
          position.getY(index),
          position.getZ(index)
        )
      )
    }
  })
  return points
}

function outlineSegments(object: THREE.Object3D) {
  const segments: Array<{
    start: { lat: number; lon: number }
    end: { lat: number; lon: number }
  }> = []
  object.traverse((child) => {
    if (!(child instanceof THREE.Line)) return
    const position = child.geometry.getAttribute("position")
    const stride = child instanceof THREE.LineSegments ? 2 : 1
    for (let index = 0; index + 1 < position.count; index += stride) {
      segments.push({
        start: xyzToLatLon(
          position.getX(index),
          position.getY(index),
          position.getZ(index)
        ),
        end: xyzToLatLon(
          position.getX(index + 1),
          position.getY(index + 1),
          position.getZ(index + 1)
        ),
      })
    }
  })
  return segments
}

const antarcticaPolygon: LandPolygon = {
  outer: [
    [-179, -64],
    [-90, -76],
    [0, -74],
    [90, -77],
    [179, -75],
    [180, -90],
    [-180, -90],
    [-180, -75],
    [-179, -64],
  ],
  holes: [],
}

describe("globe fill geometry", () => {
  it("keeps land fill triangles outside the ocean sphere", () => {
    const africa: LandPolygon = {
      outer: [
        [-18, 35],
        [52, 35],
        [52, -35],
        [-18, -35],
        [-18, 35],
      ],
      holes: [],
    }
    expect(
      minTriangleCentroidRadius(landFill(africa, "#2fbf2a"))
    ).toBeGreaterThan(1)
  })

  it("keeps polar ice fill triangles outside the ocean sphere", () => {
    const antarctica: LandPolygon = {
      outer: [
        [-180, -70],
        [-90, -72],
        [0, -71],
        [90, -73],
        [180, -70],
        [180, -90],
        [-180, -90],
        [-180, -70],
      ],
      holes: [],
    }
    expect(
      minTriangleCentroidRadius(landFill(antarctica, "#d6fcfd"))
    ).toBeGreaterThan(1)
  })

  it("keeps Antarctica fill on the coast instead of a polar circle", () => {
    const points = outlinePoints(landOutline(antarcticaPolygon))
    const lonBuckets = new Set(
      points.map((point) => Math.floor((point.lon + 180) / 30))
    )
    expect(points.some((point) => point.lat > -70)).toBe(true)
    expect(lonBuckets.size).toBeGreaterThan(4)
    expect(points.every((point) => point.lat > -86)).toBe(true)
  })

  it("fills 50m Antarctica from the coast instead of the polar circle", () => {
    const antarctica50m: LandPolygon = {
      outer: [
        [-180, -70],
        [-90, -72],
        [0, -71],
        [90, -73],
        [180, -70],
        [180, -89.998926],
        [90, -89.998926],
        [0, -89.998926],
        [-90, -89.998926],
        [-180, -89.998926],
        [-180, -70],
      ],
      holes: [],
    }
    const points = outlinePoints(landOutline(antarctica50m))
    expect(
      minTriangleCentroidRadius(landFill(antarctica50m, "#d6fcfd"))
    ).toBeGreaterThan(1)
    expect(points.some((point) => point.lat > -74)).toBe(true)
    expect(points.every((point) => point.lat > -86)).toBe(true)
  })

  it("leaves polygon holes uncovered by land fill", () => {
    const polygon: LandPolygon = {
      outer: [
        [0, 0],
        [12, 0],
        [12, 12],
        [0, 12],
        [0, 0],
      ],
      holes: [
        [
          [4, 4],
          [8, 4],
          [8, 8],
          [4, 8],
          [4, 4],
        ],
      ],
    }
    const fill = landFill(polygon, "#2fbf2a")
    expect(fillCovers(fill, 2, 2)).toBe(true)
    expect(fillCovers(fill, 6, 6)).toBe(false)
  })

  it("does not fill a concave coastal bay", () => {
    const polygon: LandPolygon = {
      outer: [
        [0, 0],
        [12, 0],
        [12, 12],
        [0, 12],
        [0, 8],
        [8, 8],
        [8, 4],
        [0, 4],
        [0, 0],
      ],
      holes: [],
    }
    const fill = landFill(polygon, "#2fbf2a")
    expect(fillCovers(fill, 2, 2)).toBe(true)
    expect(fillCovers(fill, 6, 4)).toBe(false)
  })

  it("keeps country fill triangles outside the ocean sphere", () => {
    const africa: LandPolygon = {
      outer: [
        [-18, 35],
        [52, 35],
        [52, -35],
        [-18, -35],
        [-18, 35],
      ],
      holes: [],
    }
    expect(
      minTriangleCentroidRadius(countryFill(africa, "#e0b15a", 0.42))
    ).toBeGreaterThan(1)
  })

  it("keeps Antarctica country fill triangles outside the ocean sphere", () => {
    expect(
      minTriangleCentroidRadius(countryFill(antarcticaPolygon, "#e8eef5", 0.42))
    ).toBeGreaterThan(1)
  })
})

describe("globe outline geometry", () => {
  it("keeps Antarctica land and country outlines off the south pole", () => {
    const landPoints = outlinePoints(landOutline(antarcticaPolygon))
    const countryPoints = outlinePoints(
      countryOutline(antarcticaPolygon, 0x1f3b2c)
    )
    const polarSpike = (point: { lat: number; lon: number }) =>
      point.lat < -86 && Math.abs(point.lon) > 179
    expect(landPoints.some(polarSpike)).toBe(false)
    expect(countryPoints.some(polarSpike)).toBe(false)
    expect(landPoints.every((point) => point.lat > -86)).toBe(true)
    expect(countryPoints.every((point) => point.lat > -86)).toBe(true)
  })

  it("omits synthetic antimeridian seam segments", () => {
    const fijiWest: LandPolygon = {
      outer: [
        [179.4, -16.1],
        [180, -16.07],
        [180, -16.56],
        [179.4, -16.5],
        [179.4, -16.1],
      ],
      holes: [],
    }
    const segments = outlineSegments(countryOutline(fijiWest, 0x1f3b2c))
    const seam = segments.filter(
      (segment) =>
        Math.abs(segment.start.lon) >= 179.9 &&
        Math.abs(segment.end.lon) >= 179.9
    )
    expect(segments.length).toBeGreaterThan(0)
    expect(seam).toHaveLength(0)
  })
})

describe("hemisphere split geometry", () => {
  it("pairs north with south and east with west", () => {
    expect(hemisphereHalves("north-south")).toEqual(["north", "south"])
    expect(hemisphereHalves("east-west")).toEqual(["east", "west"])
  })

  it("keeps northern points and clips southern points on the north plane", () => {
    const plane = hemisphereClipPlane("north")
    const north = latLonToXyz(40, 10, 1)
    const south = latLonToXyz(-40, 10, 1)
    expect(
      plane.distanceToPoint(new THREE.Vector3(north.x, north.y, north.z))
    ).toBeGreaterThan(0)
    expect(
      plane.distanceToPoint(new THREE.Vector3(south.x, south.y, south.z))
    ).toBeLessThan(0)
  })

  it("keeps eastern points and clips western points on the east plane", () => {
    const plane = hemisphereClipPlane("east")
    const east = latLonToXyz(10, 90, 1)
    const west = latLonToXyz(10, -90, 1)
    expect(
      plane.distanceToPoint(new THREE.Vector3(east.x, east.y, east.z))
    ).toBeGreaterThan(0)
    expect(
      plane.distanceToPoint(new THREE.Vector3(west.x, west.y, west.z))
    ).toBeLessThan(0)
  })

  it("moves clip planes with the split halves", () => {
    const north = hemisphereClipPlane("north", { x: 0, y: 0.9, z: 0 })
    const northPoint = latLonToXyz(20, 0, 1)
    const southOfMovedEquator = { x: 0, y: 0.4, z: 0 }
    expect(
      north.distanceToPoint(
        new THREE.Vector3(northPoint.x, northPoint.y + 0.9, northPoint.z)
      )
    ).toBeGreaterThan(0)
    expect(
      north.distanceToPoint(
        new THREE.Vector3(
          southOfMovedEquator.x,
          southOfMovedEquator.y,
          southOfMovedEquator.z
        )
      )
    ).toBeLessThan(0)
  })

  it("offsets split halves away from the cut", () => {
    expect(hemisphereSplitOffset("north", 1, 1)).toEqual({ x: 0, y: 1, z: 0 })
    expect(hemisphereSplitOffset("south", 1, 1)).toEqual({ x: 0, y: -1, z: 0 })
    expect(hemisphereSplitOffset("east", 1, 1)).toEqual({ x: 0, y: 0, z: -1 })
    expect(hemisphereSplitOffset("west", 1, 1)).toEqual({ x: 0, y: 0, z: 1 })
    expect(hemisphereSplitOffset("north", 0, 1)).toEqual({ x: 0, y: 0, z: 0 })
  })

  it("keeps split hits on the matching side of the cut", () => {
    expect(localPointInHemisphere("north", { x: 0, y: 0.2, z: 0 })).toBe(true)
    expect(localPointInHemisphere("north", { x: 0, y: -0.2, z: 0 })).toBe(false)
    expect(localPointInHemisphere("south", { x: 0, y: -0.2, z: 0 })).toBe(true)
    expect(localPointInHemisphere("east", { x: 0, y: 0, z: -0.2 })).toBe(true)
    expect(localPointInHemisphere("west", { x: 0, y: 0, z: -0.2 })).toBe(false)
  })

  it("maps a picked place onto the matching split half", () => {
    expect(hemisphereForSplitPoint("north-south", 12, -40)).toBe("north")
    expect(hemisphereForSplitPoint("north-south", -12, -40)).toBe("south")
    expect(hemisphereForSplitPoint("east-west", 12, 40)).toBe("east")
    expect(hemisphereForSplitPoint("east-west", 12, -40)).toBe("west")
  })

  it("clones materials so clipping does not affect the source mesh", () => {
    const source = landFill(
      {
        outer: [
          [0, 0],
          [8, 0],
          [8, 8],
          [0, 8],
          [0, 0],
        ],
        holes: [],
      },
      "#2fbf2a"
    )
    const cloned = cloneWithClipping(source, [hemisphereClipPlane("north")])
    const sourceMesh = source.children[0] as THREE.Mesh
    const clonedMesh = cloned.children[0] as THREE.Mesh
    expect(clonedMesh.material).not.toBe(sourceMesh.material)
    expect(
      (clonedMesh.material as THREE.MeshBasicMaterial).clippingPlanes
    ).toHaveLength(1)
    expect(
      (sourceMesh.material as THREE.MeshBasicMaterial).clippingPlanes
    ).toBeNull()
  })

  it("orients cut faces toward each hemisphere", () => {
    const north = hemisphereCutFace("north")
    const south = hemisphereCutFace("south")
    const east = hemisphereCutFace("east")
    const west = hemisphereCutFace("west")
    const northNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(
      north.quaternion
    )
    const southNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(
      south.quaternion
    )
    const eastNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(
      east.quaternion
    )
    const westNormal = new THREE.Vector3(0, 0, 1).applyQuaternion(
      west.quaternion
    )
    expect(northNormal.y).toBeGreaterThan(0.9)
    expect(southNormal.y).toBeLessThan(-0.9)
    expect(eastNormal.z).toBeLessThan(-0.9)
    expect(westNormal.z).toBeGreaterThan(0.9)
    expect(north.position.y).toBeGreaterThan(0)
    expect(south.position.y).toBeLessThan(0)
    expect(east.position.z).toBeLessThan(0)
    expect(west.position.z).toBeGreaterThan(0)
  })
})

describe("thick globe lines", () => {
  it("builds a dashed Line2 with the requested screen-space width", () => {
    const line = thickLineFromLatLon(
      [
        { lat: 23.44, lon: -180 },
        { lat: 23.44, lon: 0 },
        { lat: 23.44, lon: 180 },
      ],
      {
        color: "#e69f00",
        linewidth: 3,
        dashed: true,
        resolution: { width: 800, height: 600 },
      }
    )
    expect(line.isLine2).toBe(true)
    expect(line.material.linewidth).toBe(3)
    expect(line.material.dashed).toBe(true)
    expect(line.material.resolution.x).toBe(800)
    expect(line.material.resolution.y).toBe(600)
  })
})
