import {
  geoCircle,
  geoEquirectangular,
  geoGraticule10,
  geoPath,
  type GeoProjection,
} from "d3-geo"

import type { CountryFeature } from "@/lib/earth/countries"
import type { ContinentId } from "@/lib/earth/geo-math"
import {
  EARTH_COAST,
  EARTH_ICE,
  EARTH_ICE_COAST,
  EARTH_LAND,
  EARTH_OCEAN,
  EQUATOR_LINE,
  PRIME_MERIDIAN_LINE,
} from "@/lib/earth/earth-style"
import { geoGottGoldbergVanderbeiHemispheres } from "@/lib/earth/projection-raw"
import { landFeatureCollection, type LandPolygon } from "@/lib/earth/land"
import { MERCATOR_MAX_LAT } from "@/lib/earth/map-morph"
import type { ClassroomProjection } from "@/lib/earth/projections"

export type MapCircle = {
  lat: number
  lon: number
  radiusDeg: number
}

export type MapHighlight = {
  name: string
  fill: string
}

export type DrawProjectedMapOptions = {
  lineWidthScale?: number
  showEquator?: boolean
  showPrimeMeridian?: boolean
  circles?: MapCircle[]
  highlights?: MapHighlight[]
  highlightContinents?: Array<{ id: ContinentId; fill: string }>
  countries?: CountryFeature[] | null
  latMin?: number
  latMax?: number
  /** Land and water only, with no grid or outline. Used for a globe texture. */
  plain?: boolean
  /** Draw the 10° graticule. Defaults to true unless `plain` is set. */
  showGraticule?: boolean
}

const DEFAULT_LINE_SCALE = 1

function drawCountryShape(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  country: CountryFeature,
  fill: string
) {
  for (const polygon of country.polygons) {
    context.beginPath()
    path({
      type: "Polygon",
      coordinates: [polygon.outer, ...polygon.holes],
    })
    context.fillStyle = fill
    context.globalAlpha = 0.72
    context.fill()
    context.globalAlpha = 1
    context.strokeStyle = "#fff7d6"
    context.lineWidth = 1.4
    context.stroke()
  }
}

function drawCountryHighlights(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  countries: CountryFeature[],
  highlights: MapHighlight[],
  highlightContinents: Array<{ id: ContinentId; fill: string }>
) {
  for (const highlight of highlights) {
    for (const country of countries) {
      if (country.name !== highlight.name) continue
      drawCountryShape(context, path, country, highlight.fill)
    }
  }
  for (const highlight of highlightContinents) {
    for (const country of countries) {
      if (country.continent !== highlight.id) continue
      drawCountryShape(context, path, country, highlight.fill)
    }
  }
}

function drawReferenceLines(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  lineWidthScale: number,
  latMin: number,
  latMax: number
) {
  const equator: [number, number][] = []
  const meridian: [number, number][] = []
  for (let lon = -180; lon <= 180; lon += 3) equator.push([lon, 0])
  for (let lat = latMin; lat <= latMax; lat += 3) meridian.push([0, lat])
  context.beginPath()
  path({ type: "LineString", coordinates: equator })
  context.strokeStyle = EQUATOR_LINE
  context.lineWidth = 2.2 * lineWidthScale
  context.stroke()
  context.beginPath()
  path({ type: "LineString", coordinates: meridian })
  context.strokeStyle = PRIME_MERIDIAN_LINE
  context.lineWidth = 2.2 * lineWidthScale
  context.stroke()
}

function drawCircles(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  circles: MapCircle[],
  lineWidthScale: number
) {
  for (const circle of circles) {
    const shape = geoCircle()
      .center([circle.lon, circle.lat])
      .radius(circle.radiusDeg)()
    context.beginPath()
    path(shape)
    context.fillStyle = "rgba(253, 224, 71, 0.55)"
    context.fill()
    context.strokeStyle = "rgba(120, 53, 15, 0.9)"
    context.lineWidth = 1.1 * lineWidthScale
    context.stroke()
  }
}

export function drawProjectedMap(
  context: CanvasRenderingContext2D,
  land: LandPolygon[],
  lakes: LandPolygon[],
  projection: GeoProjection,
  fitObject: ClassroomProjection["fitObject"],
  polarRings: boolean,
  extent: [[number, number], [number, number]],
  options: DrawProjectedMapOptions = {}
) {
  const lineWidthScale = options.lineWidthScale ?? DEFAULT_LINE_SCALE
  const latMin = options.latMin ?? -90
  const latMax = options.latMax ?? 90
  projection.fitExtent(extent, fitObject)
  const path = geoPath(projection, context)
  const features = landFeatureCollection(land, { polarRings })
  const sphereArea = path.area({ type: "Sphere" })
  const plain = Boolean(options.plain)

  context.beginPath()
  path({ type: "Sphere" })
  context.fillStyle = EARTH_OCEAN
  context.fill()

  const showGraticule = options.showGraticule ?? !plain
  if (showGraticule) {
    context.beginPath()
    path(geoGraticule10())
    context.strokeStyle = "rgba(215, 243, 255, 0.35)"
    context.lineWidth = 1 * lineWidthScale
    context.stroke()
  }

  for (const feature of features.features) {
    const drawnFeature =
      path.area(feature) > sphereArea / 2
        ? {
            ...feature,
            geometry: {
              ...feature.geometry,
              coordinates: feature.geometry.coordinates.map((ring) =>
                [...ring].reverse()
              ),
            },
          }
        : feature
    const ice = drawnFeature.properties.ice
    context.beginPath()
    path(drawnFeature)
    context.fillStyle = ice ? EARTH_ICE : EARTH_LAND
    context.fill()
    context.strokeStyle = ice ? EARTH_ICE_COAST : EARTH_COAST
    context.lineWidth = 0.8 * lineWidthScale
    context.stroke()
  }

  const lakeFeatures = landFeatureCollection(lakes, { polarRings: false })
  for (const feature of lakeFeatures.features) {
    context.beginPath()
    path(feature)
    context.fillStyle = EARTH_OCEAN
    context.fill()
    context.strokeStyle = EARTH_COAST
    context.lineWidth = 0.7 * lineWidthScale
    context.stroke()
  }

  if (
    options.countries &&
    (options.highlights?.length || options.highlightContinents?.length)
  ) {
    drawCountryHighlights(
      context,
      path,
      options.countries,
      options.highlights ?? [],
      options.highlightContinents ?? []
    )
  }

  if (options.circles?.length) {
    drawCircles(context, path, options.circles, lineWidthScale)
  }

  if (options.showEquator || options.showPrimeMeridian) {
    drawReferenceLines(context, path, lineWidthScale, latMin, latMax)
  }

  if (!plain) {
    context.beginPath()
    path({ type: "Sphere" })
    context.strokeStyle = "rgba(10, 75, 205, 0.55)"
    context.lineWidth = 1.5 * lineWidthScale
    context.stroke()
  }
}

export function drawEarthTexture(
  canvas: HTMLCanvasElement,
  land: LandPolygon[],
  lakes: LandPolygon[],
  kind: string,
  options: DrawProjectedMapOptions = {}
) {
  const width = canvas.width
  const height = canvas.height
  const context = canvas.getContext("2d")
  if (!context) return
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, width, height)
  const latMin = kind === "mercator" ? -MERCATOR_MAX_LAT : -90
  const latMax = kind === "mercator" ? MERCATOR_MAX_LAT : 90
  const projection = geoEquirectangular()
  drawProjectedMap(
    context,
    land,
    lakes,
    projection,
    {
      type: "Polygon",
      coordinates: [
        [
          [-180, latMax],
          [180, latMax],
          [180, latMin],
          [-180, latMin],
          [-180, latMax],
        ],
      ],
    },
    true,
    [
      [0, 0],
      [width, height],
    ],
    {
      lineWidthScale: Math.max(width, height) / 720,
      latMin,
      latMax,
      ...options,
    }
  )
}

export function drawHemisphereMaps(
  context: CanvasRenderingContext2D,
  land: LandPolygon[],
  lakes: LandPolygon[],
  fitObject: ClassroomProjection["fitObject"],
  width: number,
  height: number
) {
  const pad = 18
  const gap = 16
  const diameter = Math.min((width - pad * 2 - gap) / 2, height - pad * 2)
  const total = diameter * 2 + gap
  const left = (width - total) / 2
  const top = (height - diameter) / 2
  const [north, south] = geoGottGoldbergVanderbeiHemispheres()
  drawProjectedMap(context, land, lakes, north, fitObject, false, [
    [left, top],
    [left + diameter, top + diameter],
  ])
  drawProjectedMap(context, land, lakes, south, fitObject, false, [
    [left + diameter + gap, top],
    [left + diameter + gap + diameter, top + diameter],
  ])
}
