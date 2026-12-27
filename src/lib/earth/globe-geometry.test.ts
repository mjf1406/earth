import * as THREE from "three"
import { describe, expect, it } from "vite-plus/test"

import {
  countryFill,
  landFill,
  landOutline,
  thickLineFromLatLon,
} from "./globe-geometry"
import { xyzToLatLon } from "./geo-math"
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
    const antarctica: LandPolygon = {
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
    const outlinePoints: Array<{ lat: number; lon: number }> = []
    landOutline(antarctica).traverse((child) => {
      if (!(child instanceof THREE.Line)) return
      const position = child.geometry.getAttribute("position")
      for (let index = 0; index < position.count; index += 1) {
        outlinePoints.push(
          xyzToLatLon(
            position.getX(index),
            position.getY(index),
            position.getZ(index)
          )
        )
      }
    })
    const northern = outlinePoints.filter((point) => point.lat > -70)
    const lonBuckets = new Set(
      northern.map((point) => Math.floor((point.lon + 180) / 30))
    )
    expect(northern.length).toBeGreaterThan(0)
    expect(lonBuckets.size).toBeLessThan(4)
  })

  it("keeps country fill triangles outside the ocean sphere", () => {
    const africa: Array<[number, number]> = [
      [-18, 35],
      [52, 35],
      [52, -35],
      [-18, -35],
      [-18, 35],
    ]
    expect(
      minTriangleCentroidRadius(countryFill(africa, "#e0b15a", 0.42))
    ).toBeGreaterThan(1)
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
