import { geoArea, geoPath, type GeoProjection } from "d3-geo"

import { landFeatureCollection, type LandPolygon } from "@/lib/earth/land"

export type SvgLandPath = {
  d: string
  ice: boolean
}

function reversed(
  feature: ReturnType<typeof landFeatureCollection>["features"][number]
) {
  if (geoArea(feature) <= 2 * Math.PI) return feature
  return {
    ...feature,
    geometry: {
      ...feature.geometry,
      coordinates: feature.geometry.coordinates.map((ring) =>
        [...ring].reverse()
      ),
    },
  }
}

export function svgLandPaths(
  projection: GeoProjection,
  polygons: LandPolygon[],
  polarRings = true
): SvgLandPath[] {
  const path = geoPath(projection)
  const features = landFeatureCollection(polygons, { polarRings }).features
  const drawn: SvgLandPath[] = []
  for (const feature of features) {
    const next = reversed(feature)
    const d = path(next)
    if (!d) continue
    drawn.push({ d, ice: Boolean(next.properties.ice) })
  }
  return drawn
}

export function svgSpherePath(projection: GeoProjection): string {
  return geoPath(projection)({ type: "Sphere" }) ?? ""
}

export function svgLinePath(
  projection: GeoProjection,
  points: Array<[number, number]>
): string {
  return (
    geoPath(projection)({
      type: "LineString",
      coordinates: points,
    }) ?? ""
  )
}

export function svgPolygonPath(
  projection: GeoProjection,
  rings: Array<Array<[number, number]>>
): string {
  return (
    geoPath(projection)({
      type: "Polygon",
      coordinates: rings,
    }) ?? ""
  )
}
