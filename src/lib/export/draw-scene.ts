import {
  geoCircle,
  geoEqualEarth,
  geoEquirectangular,
  geoGraticule,
  geoMercator,
  geoOrthographic,
  geoPath,
  type GeoProjection,
} from "d3-geo"

import {
  continentForModel,
  continentsInModel,
  DISPLAYED_CONTINENT_CENTERS,
  DISPLAYED_CONTINENT_LABELS,
} from "@/lib/earth/continents"
import { INTERNATIONAL_DATE_LINE_PATH } from "@/lib/earth/date-line"
import { drawHemisphereMaps, drawProjectedMap } from "@/lib/earth/draw-map"
import {
  DISPLAYED_CONTINENT_FILL,
  EARTH_COAST,
  EARTH_ICE,
  EARTH_ICE_COAST,
  EARTH_LAND,
  EARTH_OCEAN,
  HEMISPHERE_TINT,
  OCEAN_PAINT,
  WORLD_OCEAN_FILL,
} from "@/lib/earth/earth-style"
import {
  HEMISPHERE_LABELS,
  OCEAN_CENTERS,
  OCEAN_IDS,
  OCEAN_LABELS,
  type HemisphereId,
  type LatLon,
  type NamedLineId,
  type OceanId,
} from "@/lib/earth/geo-math"
import { landFeatureCollection } from "@/lib/earth/land"
import { MERCATOR_MAX_LAT } from "@/lib/earth/map-morph"
import { NAMED_LINE_STYLES } from "@/lib/earth/named-lines"
import { oceanFromLatLon } from "@/lib/earth/oceans"
import { CLASSROOM_PROJECTIONS } from "@/lib/earth/projections"
import { EXAGGERATED_POLAR_SCALE } from "@/lib/earth/real-earth"

import { glossaryDiagramImageKey } from "./catalog"
import { tokensForTheme } from "./export-colors"
import { namedLinesFromState, type SceneState } from "./scene-state"
import type { ExportCatalogItem, ExportData, ExportTheme } from "./types"

export type DrawSceneOptions = {
  state: SceneState
  time: number
  theme: ExportTheme
  width: number
  height: number
  background: boolean
  data: ExportData
  item?: ExportCatalogItem
}

const LATITUDE_STEPS = [
  -80, -70, -60, -50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60, 70, 80,
]
const LONGITUDE_STEPS = [
  -180, -150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150, 180,
]

function hexFromNumber(value: number): string {
  return `#${value.toString(16).padStart(6, "0")}`
}

function hemisphereGeometry(half: HemisphereId) {
  if (half === "north") return geoCircle().center([0, 90]).radius(90)()
  if (half === "south") return geoCircle().center([0, -90]).radius(90)()
  if (half === "east") return geoCircle().center([90, 0]).radius(90)()
  return geoCircle().center([-90, 0]).radius(90)()
}

function parallelPoints(lat: number): Array<[number, number]> {
  const points: Array<[number, number]> = []
  for (let lon = -180; lon <= 180; lon += 3) points.push([lon, lat])
  return points
}

function meridianPoints(lon: number): Array<[number, number]> {
  const points: Array<[number, number]> = []
  for (let lat = -90; lat <= 90; lat += 3) points.push([lon, lat])
  return points
}

function clipLine(
  points: Array<[number, number]>,
  progress: number
): Array<[number, number]> {
  if (progress >= 1) return points
  const count = Math.max(2, Math.round(points.length * Math.max(0, progress)))
  return points.slice(0, count)
}

function namedLinePoints(id: NamedLineId): Array<[number, number]> {
  if (id === "equator") return parallelPoints(0)
  if (id === "prime-meridian") return meridianPoints(0)
  if (id === "tropic-of-cancer") return parallelPoints(23.44)
  if (id === "tropic-of-capricorn") return parallelPoints(-23.44)
  if (id === "arctic-circle") return parallelPoints(66.56)
  if (id === "antarctic-circle") return parallelPoints(-66.56)
  return INTERNATIONAL_DATE_LINE_PATH.map((point) => [point.lon, point.lat])
}

function projectionFor(state: SceneState): {
  projection: GeoProjection
  polarRings: boolean
  fitObject: { type: "Sphere" } | ReturnType<typeof geoOrthographic>
} {
  if (state.view === "globe") {
    return {
      projection: geoOrthographic()
        .rotate([-state.lon, -state.lat])
        .clipAngle(90)
        .precision(0.4),
      polarRings: true,
      fitObject: { type: "Sphere" },
    }
  }
  if (state.projection === "equirectangular") {
    return {
      projection: geoEquirectangular(),
      polarRings: true,
      fitObject: { type: "Sphere" },
    }
  }
  const classroom = CLASSROOM_PROJECTIONS.find(
    (entry) => entry.id === state.projection
  )
  if (classroom && classroom.layout !== "hemispheres") {
    return {
      projection: classroom.create(),
      polarRings: classroom.polarRings ?? true,
      fitObject: { type: "Sphere" },
    }
  }
  return {
    projection: geoEqualEarth(),
    polarRings: true,
    fitObject: { type: "Sphere" },
  }
}

function drawLandAndLakes(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  data: ExportData,
  polarRings: boolean,
  blank: boolean
) {
  const features = landFeatureCollection(data.land, { polarRings })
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
    context.fillStyle = blank ? "#f8fafc" : ice ? EARTH_ICE : EARTH_LAND
    context.fill()
    context.strokeStyle = blank
      ? "#334155"
      : ice
        ? EARTH_ICE_COAST
        : EARTH_COAST
    context.lineWidth = blank ? 1.2 : 0.8
    context.stroke()
  }
  const lakeFeatures = landFeatureCollection(data.lakes, { polarRings: false })
  for (const feature of lakeFeatures.features) {
    context.beginPath()
    path(feature)
    context.fillStyle = blank ? "#e2e8f0" : EARTH_OCEAN
    context.fill()
  }
}

function drawOceanFills(
  context: CanvasRenderingContext2D,
  projection: GeoProjection,
  state: SceneState
) {
  if (!state.oceanFills && state.highlightOcean == null) return
  const step = 4
  for (let lat = -88; lat <= 88; lat += step) {
    for (let lon = -180; lon < 180; lon += step) {
      const ocean = oceanFromLatLon(lat + step / 2, lon + step / 2)
      const highlight = state.highlightOcean
      if (highlight && highlight !== "world" && highlight !== ocean) continue
      const projected = projection([lon + step / 2, lat + step / 2])
      if (!projected) continue
      context.beginPath()
      context.arc(projected[0], projected[1], 7, 0, Math.PI * 2)
      context.fillStyle =
        highlight === "world"
          ? WORLD_OCEAN_FILL
          : highlight === ocean
            ? OCEAN_PAINT[ocean]
            : `${OCEAN_PAINT[ocean]}99`
      context.globalAlpha = 0.55
      context.fill()
      context.globalAlpha = 1
    }
  }
}

function drawContinentFills(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  state: SceneState,
  data: ExportData
) {
  if (!state.continentFills && state.highlightContinent == null) return
  for (const country of data.countries) {
    if (country.continent == null) continue
    const displayed = continentForModel(country.continent, state.continentModel)
    if (!displayed) continue
    const active =
      state.highlightContinent == null || displayed === state.highlightContinent
    const fill = DISPLAYED_CONTINENT_FILL[displayed]
    for (const polygon of country.polygons) {
      context.beginPath()
      path({
        type: "Polygon",
        coordinates: [polygon.outer, ...polygon.holes],
      })
      context.fillStyle = fill
      context.globalAlpha = active ? 0.78 : 0.18
      context.fill()
      context.globalAlpha = 1
    }
  }
}

function drawHemisphereTint(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  state: SceneState
) {
  if (!state.hemisphereTint) return
  const halves: HemisphereId[] =
    state.hemisphereTint === "all"
      ? ["north", "south", "east", "west"]
      : state.hemisphereTint === "north-south"
        ? ["north", "south"]
        : ["east", "west"]
  for (const half of halves) {
    context.beginPath()
    path(hemisphereGeometry(half))
    context.fillStyle = hexFromNumber(HEMISPHERE_TINT[half])
    context.globalAlpha = 0.28
    context.fill()
    context.globalAlpha = 1
  }
}

function strokeLine(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  points: Array<[number, number]>,
  color: string,
  width: number,
  dashed: boolean
) {
  if (points.length < 2) return
  context.beginPath()
  path({ type: "LineString", coordinates: points })
  context.strokeStyle = color
  context.lineWidth = width
  context.setLineDash(dashed ? [8, 6] : [])
  context.stroke()
  context.setLineDash([])
}

function drawNamedLines(
  context: CanvasRenderingContext2D,
  path: ReturnType<typeof geoPath>,
  state: SceneState
) {
  for (const id of namedLinesFromState(state)) {
    const style = NAMED_LINE_STYLES[id]
    strokeLine(
      context,
      path,
      clipLine(namedLinePoints(id), state.drawProgress),
      style.color,
      style.thick ? 3.2 : 2.2,
      style.dashed
    )
  }
  if (state.latitudeLines) {
    for (const lat of LATITUDE_STEPS) {
      strokeLine(
        context,
        path,
        clipLine(parallelPoints(lat), state.drawProgress),
        "rgba(226, 232, 240, 0.7)",
        1,
        false
      )
    }
  }
  if (state.longitudeLines) {
    for (const lon of LONGITUDE_STEPS) {
      strokeLine(
        context,
        path,
        clipLine(meridianPoints(lon), state.drawProgress),
        "rgba(226, 232, 240, 0.7)",
        1,
        false
      )
    }
  }
}

function drawLabel(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  theme: ExportTheme
) {
  const tokens = tokensForTheme(theme)
  context.font = "600 16px Oxanium, sans-serif"
  const width = context.measureText(text).width + 16
  const height = 24
  context.fillStyle = tokens.chipFill
  context.strokeStyle = tokens.chipBorder
  context.lineWidth = 1
  context.beginPath()
  context.roundRect(x - width / 2, y - height / 2, width, height, 12)
  context.fill()
  context.stroke()
  context.fillStyle = tokens.fontColor
  context.textAlign = "center"
  context.textBaseline = "middle"
  context.fillText(text, x, y)
}

function drawPlaceLabels(
  context: CanvasRenderingContext2D,
  projection: GeoProjection,
  state: SceneState,
  theme: ExportTheme
) {
  if (!state.labels) return
  if (state.continentFills || state.highlightContinent) {
    const shown = state.highlightContinent
      ? [state.highlightContinent]
      : continentsInModel(state.continentModel)
    for (const id of shown) {
      const point = DISPLAYED_CONTINENT_CENTERS[id]
      const projected = projection([point.lon, point.lat])
      if (!projected) continue
      drawLabel(
        context,
        DISPLAYED_CONTINENT_LABELS[id],
        projected[0],
        projected[1],
        theme
      )
    }
  }
  if (state.oceanFills || state.highlightOcean) {
    if (state.highlightOcean === "world") {
      const projected = projection([-30, 0])
      if (projected) {
        drawLabel(context, "World Ocean", projected[0], projected[1], theme)
      }
    } else {
      const shown: OceanId[] = state.highlightOcean
        ? [state.highlightOcean]
        : OCEAN_IDS
      for (const id of shown) {
        const point = OCEAN_CENTERS[id]
        const projected = projection([point.lon, point.lat])
        if (!projected) continue
        drawLabel(context, OCEAN_LABELS[id], projected[0], projected[1], theme)
      }
    }
  }
  for (const id of namedLinesFromState(state)) {
    const style = NAMED_LINE_STYLES[id]
    const sample: LatLon =
      id === "equator"
        ? { lat: 0, lon: state.lon }
        : id === "prime-meridian"
          ? { lat: 20, lon: 0 }
          : id === "international-date-line"
            ? { lat: 8, lon: 180 }
            : {
                lat:
                  id === "tropic-of-cancer"
                    ? 23.44
                    : id === "tropic-of-capricorn"
                      ? -23.44
                      : id === "arctic-circle"
                        ? 66.56
                        : -66.56,
                lon: state.lon,
              }
    const projected = projection([sample.lon, sample.lat])
    if (!projected) continue
    drawLabel(context, style.label, projected[0], projected[1] - 18, theme)
  }
  if (state.degreeLabels) {
    for (const lat of [-60, -30, 0, 30, 60]) {
      const projected = projection([state.lon + 40, lat])
      if (!projected) continue
      drawLabel(context, `${lat}°`, projected[0], projected[1], theme)
    }
  }
}

function cycleHighlight(
  state: SceneState,
  time: number,
  item?: ExportCatalogItem
) {
  if (item?.animation?.kind !== "highlight-cycle") return state
  if (item.topic === "continents") {
    const ids = continentsInModel(state.continentModel)
    const index = Math.min(ids.length - 1, Math.floor(time * ids.length))
    return {
      ...state,
      highlightContinent: ids[index] ?? null,
      continentFills: true,
      labels: true,
    }
  }
  if (item.topic === "oceans") {
    const index = Math.min(
      OCEAN_IDS.length - 1,
      Math.floor(time * OCEAN_IDS.length)
    )
    return {
      ...state,
      highlightOcean: OCEAN_IDS[index] ?? null,
      oceanFills: true,
      labels: true,
    }
  }
  return state
}

function drawGlobeOrMap(
  context: CanvasRenderingContext2D,
  options: DrawSceneOptions,
  state: SceneState,
  offsetX = 0,
  clipHalf: HemisphereId | null = null
) {
  const { width, height, data, theme } = options
  const pad = 28
  const classroom = CLASSROOM_PROJECTIONS.find(
    (entry) => entry.id === state.projection
  )
  if (
    state.view === "map" &&
    classroom?.layout === "hemispheres" &&
    clipHalf == null
  ) {
    drawHemisphereMaps(
      context,
      data.land,
      data.lakes,
      classroom.fitObject,
      width,
      height
    )
    return
  }

  const { projection, polarRings } = projectionFor(state)
  const extent: [[number, number], [number, number]] =
    state.view === "globe"
      ? [
          [offsetX + pad, pad],
          [offsetX + width - pad, height - pad],
        ]
      : [
          [pad, pad],
          [width - pad, height - pad],
        ]
  projection.fitExtent(extent, { type: "Sphere" })
  const path = geoPath(projection, context)

  context.save()
  if (clipHalf) {
    context.beginPath()
    path(hemisphereGeometry(clipHalf))
    context.clip()
  }

  context.beginPath()
  path({ type: "Sphere" })
  context.fillStyle = state.blank ? "#dbeafe" : EARTH_OCEAN
  context.fill()

  if (state.grid && !state.blank) {
    context.beginPath()
    path(geoGraticule().step([10, 10])())
    context.strokeStyle = "rgba(215, 243, 255, 0.35)"
    context.lineWidth = 1
    context.stroke()
  }

  drawOceanFills(context, projection, state)
  drawLandAndLakes(context, path, data, polarRings, state.blank)
  drawContinentFills(context, path, state, data)
  drawHemisphereTint(context, path, state)
  drawNamedLines(context, path, state)

  context.beginPath()
  path({ type: "Sphere" })
  context.strokeStyle = "rgba(10, 75, 205, 0.55)"
  context.lineWidth = 1.5
  context.stroke()
  context.restore()

  if (!clipHalf) {
    drawPlaceLabels(context, projection, state, theme)
  }
}

function drawPhoto(
  context: CanvasRenderingContext2D,
  options: DrawSceneOptions
) {
  const src = options.item?.artSrc
  const image = src ? options.data.images[src] : undefined
  const { width, height } = options
  if (!image) {
    context.fillStyle = tokensForTheme(options.theme).mutedFontColor
    context.font = "600 24px Oxanium, sans-serif"
    context.textAlign = "center"
    context.fillText(options.item?.title ?? "Earth", width / 2, height / 2)
    return
  }
  const imageWidth = "width" in image ? Number(image.width) : width
  const imageHeight = "height" in image ? Number(image.height) : height
  const scale = Math.min(width / imageWidth, height / imageHeight)
  const drawWidth = imageWidth * scale
  const drawHeight = imageHeight * scale
  context.drawImage(
    image,
    (width - drawWidth) / 2,
    (height - drawHeight) / 2,
    drawWidth,
    drawHeight
  )
}

function drawDiagram(
  context: CanvasRenderingContext2D,
  options: DrawSceneOptions
) {
  const word = options.item?.preset?.diagram
  const image =
    typeof word === "string"
      ? options.data.images[glossaryDiagramImageKey(word, options.theme)]
      : undefined
  const { width, height } = options
  if (!image) {
    context.fillStyle = tokensForTheme(options.theme).mutedFontColor
    context.font = "600 24px Oxanium, sans-serif"
    context.textAlign = "center"
    context.fillText(options.item?.title ?? "Diagram", width / 2, height / 2)
    return
  }
  const imageWidth = "width" in image ? Number(image.width) : width
  const imageHeight = "height" in image ? Number(image.height) : height
  const padX = width * 0.08
  const padY = height * 0.1
  const scale = Math.min(
    (width - padX * 2) / imageWidth,
    (height - padY * 2) / imageHeight
  )
  const drawWidth = imageWidth * scale
  const drawHeight = imageHeight * scale
  context.drawImage(
    image,
    (width - drawWidth) / 2,
    (height - drawHeight) / 2,
    drawWidth,
    drawHeight
  )
}

function drawMorph(
  context: CanvasRenderingContext2D,
  options: DrawSceneOptions,
  state: SceneState
) {
  const t = state.time
  if (t < 0.45) {
    drawGlobeOrMap(context, options, { ...state, view: "globe", grid: true })
    return
  }
  const fade = Math.min(1, (t - 0.45) / 0.2)
  context.save()
  context.globalAlpha = 1 - fade
  drawGlobeOrMap(context, options, { ...state, view: "globe", grid: true })
  context.restore()
  context.save()
  context.globalAlpha = fade
  const projection =
    state.morphKind === "mercator" ? geoMercator() : geoEquirectangular()
  drawProjectedMap(
    context,
    options.data.land,
    options.data.lakes,
    projection,
    { type: "Sphere" },
    true,
    [
      [28, 28],
      [options.width - 28, options.height - 28],
    ],
    {
      showGraticule: true,
      latMin: state.morphKind === "mercator" ? -MERCATOR_MAX_LAT : -90,
      latMax: state.morphKind === "mercator" ? MERCATOR_MAX_LAT : 90,
    }
  )
  context.restore()
}

function drawSquish(
  context: CanvasRenderingContext2D,
  options: DrawSceneOptions,
  state: SceneState
) {
  const polar =
    state.shape === "exaggerated"
      ? 1 - (1 - EXAGGERATED_POLAR_SCALE) * Math.min(1, state.time * 2)
      : 1
  const amount =
    options.item?.kind === "animation"
      ? 1 - (1 - EXAGGERATED_POLAR_SCALE) * state.time
      : polar
  context.save()
  context.translate(options.width / 2, options.height / 2)
  context.scale(1, amount)
  context.translate(-options.width / 2, -options.height / 2)
  drawGlobeOrMap(context, options, { ...state, view: "globe", grid: true })
  context.restore()
  if (amount < 0.999) {
    const tokens = tokensForTheme(options.theme)
    context.fillStyle = tokens.fontColor
    context.font = "600 16px Oxanium, sans-serif"
    context.textAlign = "center"
    context.fillText(
      "Squish made bigger so you can see it",
      options.width / 2,
      options.height - 18
    )
  }
}

export function drawScene(
  context: CanvasRenderingContext2D,
  options: DrawSceneOptions
): void {
  const tokens = tokensForTheme(options.theme)
  context.save()
  context.clearRect(0, 0, options.width, options.height)
  if (options.background) {
    context.fillStyle = tokens.backgroundColor
    context.fillRect(0, 0, options.width, options.height)
  }

  let state = { ...options.state, time: options.time }
  state = cycleHighlight(state, options.time, options.item)

  if (state.scene === "photo") {
    drawPhoto(context, options)
    context.restore()
    return
  }
  if (state.scene === "diagram") {
    drawDiagram(context, options)
    context.restore()
    return
  }
  if (state.scene === "morph") {
    drawMorph(context, options, state)
    context.restore()
    return
  }
  if (state.scene === "squish") {
    drawSquish(context, options, state)
    context.restore()
    return
  }

  if (state.split && state.splitAmount > 0.02) {
    const gap = 40 * state.splitAmount
    if (state.split === "north-south") {
      drawGlobeOrMap(
        context,
        { ...options, height: options.height / 2 },
        { ...state, view: "globe" },
        0,
        "north"
      )
      context.save()
      context.translate(0, options.height / 2 + gap / 4)
      drawGlobeOrMap(
        context,
        { ...options, height: options.height / 2 },
        { ...state, view: "globe" },
        0,
        "south"
      )
      context.restore()
    } else {
      drawGlobeOrMap(
        context,
        { ...options, width: options.width / 2 },
        { ...state, view: "globe" },
        0,
        "west"
      )
      drawGlobeOrMap(
        context,
        { ...options, width: options.width / 2 },
        { ...state, view: "globe" },
        options.width / 2,
        "east"
      )
    }
    if (state.labels) {
      if (state.split === "north-south") {
        drawLabel(
          context,
          HEMISPHERE_LABELS.north,
          options.width / 2,
          options.height * 0.28,
          options.theme
        )
        drawLabel(
          context,
          HEMISPHERE_LABELS.south,
          options.width / 2,
          options.height * 0.78,
          options.theme
        )
      } else {
        drawLabel(
          context,
          HEMISPHERE_LABELS.west,
          options.width * 0.25,
          options.height * 0.82,
          options.theme
        )
        drawLabel(
          context,
          HEMISPHERE_LABELS.east,
          options.width * 0.75,
          options.height * 0.82,
          options.theme
        )
      }
    }
    context.restore()
    return
  }

  drawGlobeOrMap(context, options, state)
  context.restore()
}

export function createStubContext(): CanvasRenderingContext2D {
  const noop = () => undefined
  const gradient = { addColorStop: noop }
  return {
    canvas: { width: 1280, height: 720 },
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    globalAlpha: 1,
    font: "",
    textAlign: "start",
    textBaseline: "alphabetic",
    save: noop,
    restore: noop,
    clearRect: noop,
    fillRect: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    arc: noop,
    fill: noop,
    stroke: noop,
    clip: noop,
    setLineDash: noop,
    measureText: (text: string) => ({ width: text.length * 8 }),
    fillText: noop,
    drawImage: noop,
    translate: noop,
    scale: noop,
    roundRect: noop,
    createLinearGradient: () => gradient,
  } as unknown as CanvasRenderingContext2D
}
