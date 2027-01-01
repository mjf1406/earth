import {
  geoEqualEarth,
  geoGraticule10,
  geoOrthographic,
  geoPath,
  type GeoProjection,
} from "d3-geo"
import { useEffect, useRef } from "react"

import { useCountries } from "@/hooks/use-countries"
import { useLand } from "@/hooks/use-land"
import type { CountryFeature } from "@/lib/earth/countries"
import {
  CONTINENT_FILL,
  EARTH_COAST,
  EARTH_ICE,
  EARTH_ICE_COAST,
  EARTH_LAND,
  EARTH_OCEAN,
  EQUATOR_LINE,
  PRIME_MERIDIAN_LINE,
} from "@/lib/earth/earth-style"
import {
  OCEAN_CENTERS,
  type ContinentId,
  type OceanId,
} from "@/lib/earth/geo-math"
import { landFeatureCollection, type LandPolygon } from "@/lib/earth/land"
import { cn } from "@/lib/utils"

function prepareCanvas(canvas: HTMLCanvasElement) {
  const width = canvas.clientWidth || 1
  const height = canvas.clientHeight || 1
  const ratio = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  const context = canvas.getContext("2d")
  if (!context) return null
  context.setTransform(ratio, 0, 0, ratio, 0, 0)
  context.clearRect(0, 0, width, height)
  return { context, width, height }
}

function drawLand(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  land: LandPolygon[]
) {
  const features = landFeatureCollection(land)
  const sphereArea = path.area({ type: "Sphere" })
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
    context.lineWidth = 0.7
    context.stroke()
  }
}

function drawLakes(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  lakes: LandPolygon[]
) {
  const features = landFeatureCollection(lakes, { polarRings: false })
  for (const feature of features.features) {
    context.beginPath()
    path(feature)
    context.fillStyle = EARTH_OCEAN
    context.fill()
    context.strokeStyle = EARTH_COAST
    context.lineWidth = 0.7
    context.stroke()
  }
}

function drawCountries(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  countries: CountryFeature[],
  highlightContinent: ContinentId | null
) {
  for (const country of countries) {
    const active =
      highlightContinent == null || country.continent === highlightContinent
    const fill =
      country.continent != null ? CONTINENT_FILL[country.continent] : "#cbb892"
    for (const polygon of country.polygons) {
      context.beginPath()
      path({
        type: "Polygon",
        coordinates: [polygon.outer, ...polygon.holes],
      })
      context.fillStyle = fill
      context.globalAlpha = active ? 0.72 : 0.18
      context.fill()
      context.globalAlpha = 1
    }
  }
}

function drawSphere(
  context: CanvasRenderingContext2D,
  projection: GeoProjection,
  showGraticule = true
) {
  const path = geoPath(projection, context)
  context.beginPath()
  path({ type: "Sphere" })
  context.fillStyle = EARTH_OCEAN
  context.fill()
  if (showGraticule) {
    context.beginPath()
    path(geoGraticule10())
    context.strokeStyle = "rgba(215, 243, 255, 0.28)"
    context.lineWidth = 0.8
    context.stroke()
  }
  return path
}

function drawReferenceLines(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>
) {
  const equator: [number, number][] = []
  const meridian: [number, number][] = []
  for (let lon = -180; lon <= 180; lon += 3) equator.push([lon, 0])
  for (let lat = -90; lat <= 90; lat += 3) meridian.push([0, lat])
  context.beginPath()
  path({ type: "LineString", coordinates: equator })
  context.strokeStyle = EQUATOR_LINE
  context.lineWidth = 2
  context.stroke()
  context.beginPath()
  path({ type: "LineString", coordinates: meridian })
  context.strokeStyle = PRIME_MERIDIAN_LINE
  context.lineWidth = 2
  context.stroke()
}

export function HomeGlobePreview({
  lon,
  lat,
  highlightContinent = null,
  highlightOcean = null,
  showGrid = false,
  showCountries = false,
  showGraticule = true,
  className,
  label,
}: {
  lon: number
  lat: number
  highlightContinent?: ContinentId | null
  highlightOcean?: OceanId | null
  showGrid?: boolean
  showCountries?: boolean
  showGraticule?: boolean
  className?: string
  label: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { land, lakes } = useLand()
  const { countries } = useCountries()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const draw = () => {
      const prepared = prepareCanvas(canvas)
      if (!prepared) return
      const { context, width, height } = prepared
      const projection = geoOrthographic()
        .rotate([-lon, -lat])
        .clipAngle(90)
        .fitExtent(
          [
            [6, 6],
            [width - 6, height - 6],
          ],
          { type: "Sphere" }
        )
      const path = drawSphere(context, projection, showGraticule)
      if (land) drawLand(context, path, land)
      if ((showCountries || highlightContinent) && countries) {
        drawCountries(context, path, countries, highlightContinent)
      }
      if (lakes) drawLakes(context, path, lakes)
      if (showGrid) drawReferenceLines(context, path)
      if (highlightOcean) {
        const point = OCEAN_CENTERS[highlightOcean]
        const projected = projection([point.lon, point.lat])
        if (projected) {
          context.beginPath()
          context.arc(projected[0], projected[1], 5, 0, Math.PI * 2)
          context.fillStyle = "#fef9c3"
          context.fill()
        }
      }
      context.beginPath()
      path({ type: "Sphere" })
      context.strokeStyle = "rgba(10, 75, 205, 0.55)"
      context.lineWidth = 1.4
      context.stroke()
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [
    countries,
    highlightContinent,
    highlightOcean,
    lakes,
    land,
    lat,
    lon,
    showCountries,
    showGraticule,
    showGrid,
  ])

  return (
    <canvas
      ref={canvasRef}
      className={cn("aspect-square w-full bg-[#07141f]", className)}
      aria-label={label}
    />
  )
}

export function HomeProjectionPreview({
  className,
  label,
}: {
  className?: string
  label: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { land, lakes } = useLand()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const draw = () => {
      const prepared = prepareCanvas(canvas)
      if (!prepared) return
      const { context, width, height } = prepared
      const projection = geoEqualEarth().fitExtent(
        [
          [8, 8],
          [width - 8, height - 8],
        ],
        { type: "Sphere" }
      )
      const path = drawSphere(context, projection)
      if (land) drawLand(context, path, land)
      if (lakes) drawLakes(context, path, lakes)
      context.beginPath()
      path({ type: "Sphere" })
      context.strokeStyle = "rgba(10, 75, 205, 0.55)"
      context.lineWidth = 1.4
      context.stroke()
    }

    draw()
    const observer = new ResizeObserver(draw)
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [lakes, land])

  return (
    <canvas
      ref={canvasRef}
      className={cn("aspect-video w-full bg-[#07141f]", className)}
      aria-label={label}
    />
  )
}
