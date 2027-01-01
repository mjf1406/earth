import { describe, expect, it } from "vite-plus/test"

import { CLASSROOM_PROJECTIONS, type ProjectionId } from "./projections"
import {
  fittedMapPoint,
  getStory,
  storyPoint,
  type StoryKind,
} from "./projection-stories"
import { spherePoint } from "./map-morph"

const KINDS: StoryKind[] = [
  "globe",
  ...CLASSROOM_PROJECTIONS.map((projection) => projection.id),
]

function dist(
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number }
) {
  return Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z)
}

function radius(point: { x: number; y: number; z: number }) {
  return Math.hypot(point.x, point.y, point.z)
}

function samplePoints(kind: StoryKind) {
  const story = getStory(kind)
  const points: Array<{ lat: number; lon: number }> = []
  for (let lat = story.latMin; lat <= story.latMax; lat += 15) {
    for (let lon = -180; lon <= 180; lon += 15) {
      if (!story.visible(lat, lon)) continue
      points.push({ lat, lon })
    }
  }
  return points
}

describe("projection stories", () => {
  it("has a story for the globe and every home projection", () => {
    for (const kind of KINDS) {
      const story = getStory(kind)
      expect(story.kind).toBe(kind)
      expect(story.patches.length).toBeGreaterThan(0)
    }
  })

  it("starts every visible point on the unit sphere", () => {
    for (const kind of KINDS) {
      for (const { lat, lon } of samplePoints(kind)) {
        const point = storyPoint(kind, lat, lon, 0)
        expect(radius(point)).toBeCloseTo(1, 5)
        expect(dist(point, spherePoint(lat, lon))).toBeLessThan(1e-6)
      }
    }
  })

  it("lands on the finished map at t = 1", () => {
    for (const projection of CLASSROOM_PROJECTIONS) {
      const kind = projection.id
      const story = getStory(kind)
      story.patches.forEach((patch, patchIndex) => {
        for (const lat of [
          patch.latMin,
          (patch.latMin + patch.latMax) / 2,
          patch.latMax,
        ]) {
          for (const lon of [
            patch.lonMin,
            (patch.lonMin + patch.lonMax) / 2,
            patch.lonMax,
          ]) {
            if (!story.visible(lat, lon)) continue
            const end = story.point(lat, lon, 1, patchIndex)
            expect(end.z).toBeCloseTo(0, 5)
            expect(Number.isFinite(end.x)).toBe(true)
            expect(Number.isFinite(end.y)).toBe(true)
          }
        }
      })
      for (const { lat, lon } of samplePoints(kind)) {
        const map = fittedMapPoint(kind, lat, lon)
        expect(map.z).toBeCloseTo(0, 5)
      }
    }
  })

  it("keeps every sampled position finite", () => {
    for (const kind of KINDS) {
      for (const t of [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1]) {
        for (const { lat, lon } of samplePoints(kind)) {
          const point = storyPoint(kind, lat, lon, t)
          expect(Number.isFinite(point.x)).toBe(true)
          expect(Number.isFinite(point.y)).toBe(true)
          expect(Number.isFinite(point.z)).toBe(true)
        }
      }
    }
  })

  it("does not stretch a patch across a cut at the end", () => {
    for (const projection of CLASSROOM_PROJECTIONS) {
      const story = getStory(projection.id)
      story.patches.forEach((patch, patchIndex) => {
        const latStep = (patch.latMax - patch.latMin) / 6
        const lonStep = (patch.lonMax - patch.lonMin) / 6
        for (
          let lat = patch.latMin;
          lat < patch.latMax - 1e-6;
          lat += latStep
        ) {
          for (
            let lon = patch.lonMin;
            lon < patch.lonMax - 1e-6;
            lon += lonStep
          ) {
            const nextLat = Math.min(patch.latMax, lat + latStep)
            const nextLon = Math.min(patch.lonMax, lon + lonStep)
            if (
              !story.visible(lat, lon) ||
              !story.visible(lat, nextLon) ||
              !story.visible(nextLat, lon)
            ) {
              continue
            }
            const origin = story.point(lat, lon, 1, patchIndex)
            const east = story.point(lat, nextLon, 1, patchIndex)
            const north = story.point(nextLat, lon, 1, patchIndex)
            expect(dist(origin, east)).toBeLessThan(3.3)
            expect(dist(origin, north)).toBeLessThan(3.3)
          }
        }
      })
    }
  })

  it("names a finished caption for every home map", () => {
    const names: Record<ProjectionId, string> = {
      gnomonic: "Gnomonic",
      stereographic: "Stereographic",
      "ortelius-oval": "Ortelius oval",
      mercator: "Mercator",
      "gauss-kruger": "Gauss–Krüger",
      "peirce-quincuncial": "Peirce quincuncial",
      "van-der-grinten": "Van der Grinten",
      "boggs-eumorphic": "Boggs eumorphic",
      "gall-peters": "Gall–Peters",
      "equal-earth": "Equal Earth",
      "gott-goldberg-vanderbei": "Gott, Goldberg and Vanderbei",
    }
    for (const projection of CLASSROOM_PROJECTIONS) {
      expect(getStory(projection.id).caption(1)).toBe(names[projection.id])
    }
  })
})
