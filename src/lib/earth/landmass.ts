import { geoArea, geoPath } from "d3-geo"

import type { LandPolygon, LonLat } from "@/lib/earth/land"

const HEMISPHERE_AREA = Math.PI * 2

export function ringCentroid(ring: LonLat[]): LonLat {
  let lon = 0
  let lat = 0
  for (const pair of ring) {
    lon += pair[0]
    lat += pair[1]
  }
  const count = ring.length || 1
  return [lon / count, lat / count]
}

export function sphericalArea(polygon: LandPolygon): number {
  const area = geoArea({
    type: "Polygon",
    coordinates: [polygon.outer, ...polygon.holes],
  })
  return area > HEMISPHERE_AREA ? 4 * Math.PI - area : area
}

export function largestPolygon(polygons: LandPolygon[]): LandPolygon | null {
  let best: LandPolygon | null = null
  let bestArea = -1
  for (const polygon of polygons) {
    const area = sphericalArea(polygon)
    if (area > bestArea) {
      bestArea = area
      best = polygon
    }
  }
  return best
}

export function snapKey(point: LonLat): string {
  return `${point[0].toFixed(3)},${point[1].toFixed(3)}`
}

function polygonsTouch(left: LandPolygon, right: LandPolygon): boolean {
  const keys = new Set(left.outer.map(snapKey))
  let shared = 0
  for (const point of right.outer) {
    if (!keys.has(snapKey(point))) continue
    shared += 1
    if (shared >= 2) return true
  }
  return false
}

export function landmassComponents(polygons: LandPolygon[]): LandPolygon[][] {
  const remaining = polygons.map((_, index) => index)
  const seen = new Set<number>()
  const components: LandPolygon[][] = []
  for (const start of remaining) {
    if (seen.has(start)) continue
    const stack = [start]
    const component: LandPolygon[] = []
    seen.add(start)
    while (stack.length > 0) {
      const index = stack.pop()!
      const polygon = polygons[index]!
      component.push(polygon)
      for (const other of remaining) {
        if (seen.has(other)) continue
        if (!polygonsTouch(polygon, polygons[other]!)) continue
        seen.add(other)
        stack.push(other)
      }
    }
    components.push(component)
  }
  return components
}

export function largestLandmass(polygons: LandPolygon[]): LandPolygon[] {
  let best: LandPolygon[] = []
  let bestArea = -1
  for (const component of landmassComponents(polygons)) {
    const area = component.reduce(
      (sum, polygon) => sum + sphericalArea(polygon),
      0
    )
    if (area > bestArea) {
      bestArea = area
      best = component
    }
  }
  return best
}

export function coastlineEdges(
  polygons: LandPolygon[],
  skipEdge?: (a: LonLat, b: LonLat) => boolean
): Array<[LonLat, LonLat]> {
  const counts = new Map<string, { a: LonLat; b: LonLat; count: number }>()
  for (const polygon of polygons) {
    const ring = polygon.outer
    for (let index = 0; index < ring.length; index += 1) {
      const a = ring[index]!
      const b = ring[(index + 1) % ring.length]!
      const left = snapKey(a)
      const right = snapKey(b)
      const key = left < right ? `${left}|${right}` : `${right}|${left}`
      const existing = counts.get(key)
      if (existing) existing.count += 1
      else counts.set(key, { a, b, count: 1 })
    }
  }
  const edges: Array<[LonLat, LonLat]> = []
  for (const edge of counts.values()) {
    if (edge.count !== 1) continue
    if (skipEdge?.(edge.a, edge.b)) continue
    edges.push([edge.a, edge.b])
  }
  return edges
}

export function coastlinePath(
  polygons: LandPolygon[],
  path: ReturnType<typeof geoPath>,
  skipEdge?: (a: LonLat, b: LonLat) => boolean
): string[] {
  const parts: string[] = []
  for (const [a, b] of coastlineEdges(polygons, skipEdge)) {
    const d = path({
      type: "LineString",
      coordinates: [a, b],
    })
    if (d) parts.push(d)
  }
  return parts
}
