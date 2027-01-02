import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import {
  CSS2DObject,
  CSS2DRenderer,
} from "three/addons/renderers/CSS2DRenderer.js"

import { halfMarkSvg } from "@/components/earth/half-mark"
import {
  GridLineSwatch,
  LineSwatch,
  TimezoneBandSwatch,
} from "@/components/earth/line-swatch"
import { WebGLUnavailable } from "@/components/earth/webgl-unavailable"
import type { HalfShape } from "@/lib/earth/half-marks"
import type { CountryFeature } from "@/lib/earth/countries"
import { fetchCountries, regionAt } from "@/lib/earth/countries"
import {
  continentForModel,
  continentsInModel,
  DEFAULT_CONTINENT_MODEL,
  DISPLAYED_CONTINENT_CENTERS,
  DISPLAYED_CONTINENT_LABELS,
  type ContinentModelId,
  type DisplayedContinentId,
} from "@/lib/earth/continents"
import {
  ANTARCTIC_CIRCLE_LAT,
  ARCTIC_CIRCLE_LAT,
  CONTINENT_FILL,
  DISPLAYED_CONTINENT_FILL,
  EARTH_ICE,
  EARTH_LAND,
  EARTH_OCEAN,
  HEMISPHERE_TINT,
  TIMEZONE_BAND_A,
  TIMEZONE_BAND_B,
  TROPIC_CANCER_LAT,
  TROPIC_CAPRICORN_LAT,
} from "@/lib/earth/earth-style"
import {
  NAMED_LINE_FOCUS,
  NAMED_LINE_ORDER,
  NAMED_LINE_STYLES,
} from "@/lib/earth/named-lines"
import {
  INTERNATIONAL_DATE_LINE_PATH,
  nearestNamedLineOnGlobe,
} from "@/lib/earth/date-line"
import {
  CONTINENT_LABELS,
  GLOBE_ORBIT_MAX_DISTANCE,
  GLOBE_ORBIT_MIN_DISTANCE,
  HEMISPHERE_LABELS,
  OCEAN_CENTERS,
  globeFitDistance,
  latLonToXyz,
  xyzToLatLon,
  type ContinentId,
  type HemisphereId,
  type LatLon,
  type NamedLineId,
  type OceanId,
  OCEAN_LABELS,
} from "@/lib/earth/geo-math"
import { oceanFromLatLon } from "@/lib/earth/oceans"
import {
  appendPolygonOutlinePositions,
  applyHemisphereSplitOffset,
  cloneWithClipping,
  countryFill,
  disposeClonedMaterials,
  disposeObject,
  hemisphereClipPlane,
  hemisphereCutFace,
  hemisphereForSplitPoint,
  hemisphereHalves,
  hemisphereSplitOffset,
  localPointInHemisphere,
  setHemisphereClipPlaneOffset,
  HEMISPHERE_SPLIT_EPSILON,
  lakeFill,
  lakeOutline,
  landFill,
  landOutline,
  latLonBandTint,
  lineFromLatLon,
  lineSegmentsFromPositions,
  oceanRegionMesh,
  paintedOceanMesh,
  setLineMaterialResolution,
  thickLineFromLatLon,
  timezoneBandsTint,
  type HemisphereSplit,
} from "@/lib/earth/globe-geometry"
import { fetchLakes, fetchLand, polygonIsIce } from "@/lib/earth/land"
import { createWebGLRenderer, releaseWebGLRenderer } from "@/lib/earth/webgl"

export type GlobeMarker = LatLon & {
  id: string
  label: string
  pin?: boolean
  color?: string
}

export type GlobeCountryHighlight = {
  name: string
  fill: string
  continent?: ContinentId | null
}

export type GlobeHalfMark = LatLon & {
  id: string
  shape: HalfShape
  color: string
}

export type GlobeCanvasMode = "plain" | "grid" | "continents" | "oceans"

export type GlobeCanvasCursor = "auto" | "pointer" | "grab"

export type OceanView = "one" | "five"

export type GlobeDegreeLabel = LatLon & {
  id: string
  text: string
}

export type GlobeAccentLines = {
  latitudes?: number[]
  longitudes?: number[]
}

export type GlobeCanvasProps = {
  mode?: GlobeCanvasMode
  countries?: CountryFeature[] | null
  showEquator?: boolean
  showPrimeMeridian?: boolean
  showTropics?: boolean
  showArcticCircle?: boolean
  showAntarcticCircle?: boolean
  showDateLine?: boolean
  showAntimeridian?: boolean
  showGrid?: boolean
  showLatitudeLines?: boolean
  showLongitudeLines?: boolean
  degreeLabels?: GlobeDegreeLabel[]
  accentLines?: GlobeAccentLines | null
  showTimezones?: boolean
  highlightHemisphere?: HemisphereId | null
  tintHemispheres?: HemisphereSplit | null
  hemisphereTint?: Partial<Record<HemisphereId, number>> | null
  hemisphereTintOpacity?: number
  halfMarks?: GlobeHalfMark[]
  showHemisphereLabels?: boolean
  splitHemispheres?: HemisphereSplit | null
  splitAmount?: number
  highlightContinent?: DisplayedContinentId | null
  highlightCountries?: GlobeCountryHighlight[]
  highlightOcean?: OceanId | null
  oceanView?: OceanView | null
  paintedOceans?: OceanId[]
  distinctPaintedOceans?: boolean
  oceanLabels?: OceanId[] | null
  continentModel?: ContinentModelId
  showContinentLabels?: boolean
  foundContinents?: ContinentId[]
  quizContinents?: boolean
  markers?: GlobeMarker[]
  userPin?: LatLon | null
  onPick?: (point: LatLon) => void
  onSpin?: () => void
  autoRotate?: boolean
  enableZoom?: boolean
  transparentBackground?: boolean
  initialLon?: number
  initialLat?: number
  canvasCursor?: GlobeCanvasCursor
  hoverPick?: boolean
  showLegend?: boolean
  selectedLine?: NamedLineId | null
  focusPoint?: LatLon | null
  focusNonce?: number
  focusZoom?: number
}

const HEMISPHERE_LABEL_POINTS: Record<HemisphereId, LatLon> = {
  north: { lat: 12, lon: 20 },
  south: { lat: -12, lon: 20 },
  east: { lat: 8, lon: 22 },
  west: { lat: 8, lon: -22 },
}

function meridianPoints(lon: number): LatLon[] {
  const points: LatLon[] = []
  for (let lat = -90; lat <= 90; lat += 3) {
    points.push({ lat, lon })
  }
  return points
}

function parallelPoints(lat: number): LatLon[] {
  const points: LatLon[] = []
  for (let lon = -180; lon <= 180; lon += 3) {
    points.push({ lat, lon })
  }
  return points
}

const ZERO_LINE_WIDTH = 5
const TROPIC_LINE_WIDTH = 3
const NAMED_LINE_WIDTH = 3
const NAMED_LINE_TOLERANCE = 4
const LATITUDE_STEPS = [
  -80, -70, -60, -50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60, 70, 80,
]
const LONGITUDE_STEPS = [
  -180, -170, -160, -150, -140, -130, -120, -110, -100, -90, -80, -70, -60, -50,
  -40, -30, -20, -10, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 110, 120, 130,
  140, 150, 160, 170,
]
const COUNTRY_OUTLINE_RADIUS = 1.01
const DEFAULT_COUNTRY_STROKE = 0x1f3b2c
const HIGHLIGHT_COUNTRY_STROKE = 0xfff7d6

function makeLabel(text: string, active: boolean) {
  const element = document.createElement("div")
  element.textContent = text
  element.style.color = active ? "#fef9c3" : "white"
  element.style.fontSize = "12px"
  element.style.padding = "2px 6px"
  element.style.borderRadius = "999px"
  element.style.background = active
    ? "rgba(14,116,144,0.9)"
    : "rgba(15,23,42,0.75)"
  return element
}

function makePlacePin(label: string, color?: string) {
  const wrap = document.createElement("div")
  wrap.style.position = "relative"
  wrap.style.width = "20px"
  wrap.style.height = "28px"
  wrap.style.pointerEvents = "none"
  wrap.style.filter = "drop-shadow(0 1px 2px rgba(0,0,0,0.4))"

  const name = makeLabel(label, true)
  name.style.position = "absolute"
  name.style.bottom = "100%"
  name.style.left = "50%"
  name.style.transform = "translateX(-50%)"
  name.style.marginBottom = "3px"
  name.style.whiteSpace = "nowrap"
  if (color) {
    name.style.background = color
    name.style.color = color === "#FDE047" ? "#0f172a" : "white"
  }
  wrap.append(name)

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  svg.setAttribute("viewBox", "-12 -36 24 36")
  svg.setAttribute("width", "20")
  svg.setAttribute("height", "28")
  svg.setAttribute("aria-hidden", "true")
  svg.style.display = "block"
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path")
  path.setAttribute("d", "M0 0L-10.4-18A12 12 0 1 1 10.4-18Z")
  path.setAttribute("fill", color ?? "#f8fafc")
  path.setAttribute("stroke", "#0f172a")
  path.setAttribute("stroke-width", "1.4")
  const circle = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "circle"
  )
  circle.setAttribute("cy", "-24")
  circle.setAttribute("r", "4.2")
  circle.setAttribute("fill", color ? "#f8fafc" : "#0e7490")
  svg.append(path, circle)
  wrap.append(svg)
  return wrap
}

function countryHighlightFor(
  country: CountryFeature,
  highlights: GlobeCountryHighlight[]
): GlobeCountryHighlight | null {
  return (
    highlights.find((highlight) => {
      if (highlight.name !== country.name) return false
      if (highlight.continent == null) return true
      return highlight.continent === country.continent
    }) ?? null
  )
}

function makeUserPin() {
  const element = document.createElement("div")
  element.setAttribute("aria-hidden", "true")
  element.style.width = "28px"
  element.style.height = "40px"
  element.style.filter = "drop-shadow(0 1px 2px rgba(0,0,0,0.45))"
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg")
  svg.setAttribute("viewBox", "-12 -36 24 36")
  svg.setAttribute("width", "28")
  svg.setAttribute("height", "40")
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path")
  path.setAttribute("d", "M0 0L-10.4-18A12 12 0 1 1 10.4-18Z")
  path.setAttribute("fill", "#f2644b")
  const circle = document.createElementNS(
    "http://www.w3.org/2000/svg",
    "circle"
  )
  circle.setAttribute("cy", "-24")
  circle.setAttribute("r", "4.5")
  circle.setAttribute("fill", "#fff")
  svg.append(path, circle)
  element.append(svg)
  return element
}

function pinFacesCamera(pin: THREE.Vector3, camera: THREE.Vector3) {
  const pinLength = pin.length() || 1
  const cameraLength = camera.length() || 1
  return pin.dot(camera) / (pinLength * cameraLength) > 0.08
}

function rectsOverlap(a: DOMRect, b: DOMRect, pad = 6) {
  return !(
    a.right + pad < b.left ||
    a.left - pad > b.right ||
    a.bottom + pad < b.top ||
    a.top - pad > b.bottom
  )
}

function placePinRect(pin: CSS2DObject) {
  const pinRect = pin.element.getBoundingClientRect()
  const label = pin.element.firstElementChild
  if (!(label instanceof HTMLElement)) return pinRect
  const labelRect = label.getBoundingClientRect()
  const left = Math.min(pinRect.left, labelRect.left)
  const top = Math.min(pinRect.top, labelRect.top)
  const right = Math.max(pinRect.right, labelRect.right)
  const bottom = Math.max(pinRect.bottom, labelRect.bottom)
  return new DOMRect(left, top, right - left, bottom - top)
}

function shiftLabelElement(element: HTMLElement, dx: number, dy: number) {
  element.style.transform = `${element.style.transform} translate(${dx}px, ${dy}px)`
}

function separateOceanLabelsFromPins(
  oceanLabels: CSS2DObject[],
  placePins: CSS2DObject[]
) {
  const visiblePins = placePins.filter(
    (pin) => pin.element.style.visibility !== "hidden"
  )
  if (visiblePins.length === 0) return

  const offsets: Array<[number, number]> = [
    [0, -42],
    [0, 42],
    [-78, 0],
    [78, 0],
    [-78, -42],
    [78, -42],
    [-78, 42],
    [78, 42],
    [0, -72],
    [0, 72],
    [-112, 0],
    [112, 0],
  ]

  for (const label of oceanLabels) {
    if (label.element.style.visibility === "hidden") continue
    const labelRect = label.element.getBoundingClientRect()
    const overlapping = visiblePins.some((pin) =>
      rectsOverlap(labelRect, placePinRect(pin))
    )
    if (!overlapping) continue

    let placed = false
    for (const [dx, dy] of offsets) {
      shiftLabelElement(label.element, dx, dy)
      const nextRect = label.element.getBoundingClientRect()
      const stillOverlaps = visiblePins.some((pin) =>
        rectsOverlap(nextRect, placePinRect(pin))
      )
      if (!stillOverlaps) {
        placed = true
        break
      }
      shiftLabelElement(label.element, -dx, -dy)
    }
    if (!placed) shiftLabelElement(label.element, -88, 28)
  }
}

export function GlobeCanvas({
  mode = "plain",
  countries = null,
  showEquator = false,
  showPrimeMeridian = false,
  showTropics = false,
  showArcticCircle = false,
  showAntarcticCircle = false,
  showDateLine = false,
  showAntimeridian = false,
  showGrid = false,
  showLatitudeLines = false,
  showLongitudeLines = false,
  degreeLabels = [],
  accentLines = null,
  showTimezones = false,
  highlightHemisphere = null,
  tintHemispheres = null,
  hemisphereTint = null,
  hemisphereTintOpacity = 0.26,
  halfMarks = [],
  showHemisphereLabels = true,
  splitHemispheres = null,
  splitAmount = 0,
  highlightContinent = null,
  highlightCountries = [],
  highlightOcean = null,
  oceanView = null,
  paintedOceans = [],
  distinctPaintedOceans = false,
  oceanLabels = null,
  continentModel = DEFAULT_CONTINENT_MODEL,
  showContinentLabels = false,
  foundContinents = [],
  quizContinents = false,
  markers = [],
  userPin = null,
  onPick,
  onSpin,
  autoRotate = false,
  enableZoom = true,
  transparentBackground = false,
  initialLon,
  initialLat,
  canvasCursor = "auto",
  hoverPick = false,
  showLegend,
  selectedLine = null,
  focusPoint = null,
  focusNonce = 0,
  focusZoom = 1,
}: GlobeCanvasProps) {
  const legendVisible = showLegend ?? false
  const legendLines = NAMED_LINE_ORDER.filter((id) => {
    if (id === "equator") return showEquator
    if (id === "prime-meridian") return showPrimeMeridian
    if (id === "tropic-of-cancer" || id === "tropic-of-capricorn") {
      return showTropics
    }
    if (id === "arctic-circle") return showArcticCircle
    if (id === "antarctic-circle") return showAntarcticCircle
    return showDateLine
  })
  const legendHasEntries =
    legendLines.length > 0 ||
    showLatitudeLines ||
    showLongitudeLines ||
    showTimezones
  const mountRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const propsRef = useRef({
    mode,
    countries,
    showEquator,
    showPrimeMeridian,
    showTropics,
    showArcticCircle,
    showAntarcticCircle,
    showDateLine,
    showAntimeridian,
    showGrid,
    showLatitudeLines,
    showLongitudeLines,
    degreeLabels,
    accentLines,
    showTimezones,
    highlightHemisphere,
    tintHemispheres,
    hemisphereTint,
    hemisphereTintOpacity,
    halfMarks,
    showHemisphereLabels,
    splitHemispheres,
    splitAmount,
    highlightContinent,
    highlightCountries,
    highlightOcean,
    oceanView,
    paintedOceans,
    distinctPaintedOceans,
    oceanLabels,
    continentModel,
    showContinentLabels,
    foundContinents,
    quizContinents,
    markers,
    userPin,
    onPick,
    onSpin,
    autoRotate,
    enableZoom,
    transparentBackground,
    initialLon,
    initialLat,
    canvasCursor,
    hoverPick,
    selectedLine,
    focusPoint,
    focusNonce,
    focusZoom,
  })
  propsRef.current = {
    mode,
    countries,
    showEquator,
    showPrimeMeridian,
    showTropics,
    showArcticCircle,
    showAntarcticCircle,
    showDateLine,
    showAntimeridian,
    showGrid,
    showLatitudeLines,
    showLongitudeLines,
    degreeLabels,
    accentLines,
    showTimezones,
    highlightHemisphere,
    tintHemispheres,
    hemisphereTint,
    hemisphereTintOpacity,
    halfMarks,
    showHemisphereLabels,
    splitHemispheres,
    splitAmount,
    highlightContinent,
    highlightCountries,
    highlightOcean,
    oceanView,
    paintedOceans,
    distinctPaintedOceans,
    oceanLabels,
    continentModel,
    showContinentLabels,
    foundContinents,
    quizContinents,
    markers,
    userPin,
    onPick,
    onSpin,
    autoRotate,
    enableZoom,
    transparentBackground,
    initialLon,
    initialLat,
    canvasCursor,
    hoverPick,
    selectedLine,
    focusPoint,
    focusNonce,
    focusZoom,
  }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    const transparent = Boolean(propsRef.current.transparentBackground)
    if (transparent) {
      scene.background = null
    } else {
      scene.background = new THREE.Color("#07141f")
    }

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    const startLon = propsRef.current.initialLon
    const startLat = propsRef.current.initialLat
    if (startLon != null && startLat != null) {
      const start = latLonToXyz(startLat, startLon, 2.55)
      camera.position.set(start.x, start.y, start.z)
    } else {
      camera.position.set(0, 0.15, 2.55)
    }

    const renderer = createWebGLRenderer({
      antialias: true,
      alpha: transparent,
    })
    if (!renderer) {
      setWebglUnavailable(true)
      return
    }
    if (transparent) {
      renderer.setClearColor(0x000000, 0)
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.localClippingEnabled = true
    renderer.domElement.style.display = "block"
    renderer.domElement.style.width = "100%"
    renderer.domElement.style.height = "100%"
    mount.appendChild(renderer.domElement)

    const labelRenderer = new CSS2DRenderer()
    labelRenderer.domElement.style.position = "absolute"
    labelRenderer.domElement.style.inset = "0"
    labelRenderer.domElement.style.pointerEvents = "none"
    mount.appendChild(labelRenderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableZoom = Boolean(propsRef.current.enableZoom)
    controls.minDistance = GLOBE_ORBIT_MIN_DISTANCE
    controls.maxDistance = GLOBE_ORBIT_MAX_DISTANCE
    controls.enableDamping = true
    controls.autoRotateSpeed = 0.55

    const ambient = new THREE.AmbientLight(0xffffff, 0.85)
    const sun = new THREE.DirectionalLight(0xffffff, 1.1)
    sun.position.set(4, 2, 3)
    scene.add(ambient, sun)

    const earthMaterial = new THREE.MeshPhongMaterial({
      color: EARTH_OCEAN,
      shininess: 18,
    })
    const earthGeometry = new THREE.SphereGeometry(1, 64, 48)
    const earth = new THREE.Mesh(earthGeometry, earthMaterial)
    scene.add(earth)

    const landGroup = new THREE.Group()
    scene.add(landGroup)

    const oceanGroup = new THREE.Group()
    scene.add(oceanGroup)

    const overlay = new THREE.Group()
    scene.add(overlay)

    const labelGroup = new THREE.Group()
    scene.add(labelGroup)

    const splitRoot = new THREE.Group()
    splitRoot.visible = false
    scene.add(splitRoot)
    const splitHalves: Record<HemisphereId, THREE.Group> = {
      north: new THREE.Group(),
      south: new THREE.Group(),
      east: new THREE.Group(),
      west: new THREE.Group(),
    }
    for (const half of Object.values(splitHalves)) {
      splitRoot.add(half)
    }
    let splitDirty = true
    let splitBuiltFor: HemisphereSplit | null = null
    let splitCurrent = 0
    let splitCameraActive = false
    let cameraDistanceBeforeSplit = camera.position.length()

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let dragged = false
    let pointerDown = { x: 0, y: 0 }
    let userSpunSinceFocus = true
    let focusFrom: THREE.Vector3 | null = null
    let focusTo: THREE.Vector3 | null = null
    let focusStarted = 0

    const currentFitDistance = () =>
      globeFitDistance((mount.clientWidth || 1) / (mount.clientHeight || 1))

    const namedLineFocusTarget = (line: NamedLineId) => {
      const focus = NAMED_LINE_FOCUS[line]
      const target = latLonToXyz(focus.lat, focus.lon, currentFitDistance())
      return new THREE.Vector3(target.x, target.y, target.z)
    }

    const pointFocusTarget = (point: LatLon) => {
      const zoom = propsRef.current.focusZoom ?? 1
      const safeZoom = zoom > 0 ? zoom : 1
      const distance = Math.min(
        GLOBE_ORBIT_MAX_DISTANCE,
        Math.max(GLOBE_ORBIT_MIN_DISTANCE, currentFitDistance() * safeZoom)
      )
      const target = latLonToXyz(point.lat, point.lon, distance)
      return new THREE.Vector3(target.x, target.y, target.z)
    }

    const wholeEarthTarget = (from: THREE.Vector3) => {
      const direction = from.clone()
      if (direction.lengthSq() < 1e-8) direction.set(0, 0.15, 2.55)
      direction.normalize()
      return direction.multiplyScalar(currentFitDistance())
    }

    const currentFocusTarget = () => {
      const selectedLine = propsRef.current.selectedLine
      if (selectedLine) return namedLineFocusTarget(selectedLine)
      const focusPoint = propsRef.current.focusPoint
      if (focusPoint) return pointFocusTarget(focusPoint)
      return null
    }

    const slerpCamera = (from: THREE.Vector3, to: THREE.Vector3, t: number) => {
      const fromRadius = from.length() || 1
      const toRadius = to.length() || 1
      const fromDir = from.clone().normalize()
      const toDir = to.clone().normalize()
      let dot = Math.min(1, Math.max(-1, fromDir.dot(toDir)))
      const radius = fromRadius + (toRadius - fromRadius) * t
      if (dot > 0.9995) {
        return fromDir.lerp(toDir, t).normalize().multiplyScalar(radius)
      }
      if (dot < -0.9995) {
        const axis = new THREE.Vector3(0, 1, 0)
        if (Math.abs(fromDir.dot(axis)) > 0.9) axis.set(1, 0, 0)
        axis.cross(fromDir).normalize()
        const spun = fromDir
          .clone()
          .applyAxisAngle(axis, Math.PI * t)
          .normalize()
        return spun.multiplyScalar(radius)
      }
      const theta = Math.acos(dot)
      const sinTheta = Math.sin(theta)
      const left = Math.sin((1 - t) * theta) / sinTheta
      const right = Math.sin(t * theta) / sinTheta
      return fromDir
        .multiplyScalar(left)
        .add(toDir.multiplyScalar(right))
        .normalize()
        .multiplyScalar(radius)
    }

    const resize = () => {
      const width = mount.clientWidth || 1
      const height = mount.clientHeight || 1
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      labelRenderer.setSize(width, height)
      setLineMaterialResolution(overlay, width, height)
      setLineMaterialResolution(splitRoot, width, height)
      if (userSpunSinceFocus) return
      const target = currentFocusTarget()
      if (!target) return
      if (focusTo) {
        focusTo.copy(target)
        return
      }
      camera.position.copy(target)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)
    requestAnimationFrame(resize)

    const clearGroup = (group: THREE.Group) => {
      while (group.children.length > 0) {
        const child = group.children[0]!
        group.remove(child)
        disposeObject(child)
      }
    }

    let loadedCountries: CountryFeature[] | null = propsRef.current.countries

    const rebuildOceanView = () => {
      clearGroup(oceanGroup)
      const current = propsRef.current
      if (current.oceanView) {
        oceanGroup.add(
          oceanRegionMesh(current.oceanView, current.highlightOcean)
        )
        return
      }
      if ((current.paintedOceans ?? []).length === 0) return
      oceanGroup.add(
        paintedOceanMesh(
          current.paintedOceans ?? [],
          Boolean(current.distinctPaintedOceans)
        )
      )
    }

    const rebuildOverlay = () => {
      clearGroup(overlay)
      rebuildOceanView()
      splitDirty = true
      const current = propsRef.current
      const countries = current.countries ?? loadedCountries
      const drawGrid = current.showGrid || current.mode === "grid"
      if (current.showTimezones) {
        overlay.add(timezoneBandsTint(TIMEZONE_BAND_A, TIMEZONE_BAND_B, 0.34))
      }
      if (drawGrid) {
        for (const lat of [-60, -30, 30, 60]) {
          overlay.add(lineFromLatLon(parallelPoints(lat), 0xcbd5e1))
        }
        for (const lon of [-120, -60, 60, 120, 180]) {
          overlay.add(lineFromLatLon(meridianPoints(lon), 0xcbd5e1))
        }
      }
      if (current.showLatitudeLines) {
        for (const lat of LATITUDE_STEPS) {
          overlay.add(lineFromLatLon(parallelPoints(lat), 0xcbd5e1))
        }
      }
      if (current.showLongitudeLines) {
        for (const lon of LONGITUDE_STEPS) {
          overlay.add(lineFromLatLon(meridianPoints(lon), 0xcbd5e1))
        }
      }
      const accentResolution = {
        width: mount.clientWidth || 1,
        height: mount.clientHeight || 1,
      }
      for (const lat of current.accentLines?.latitudes ?? []) {
        overlay.add(
          thickLineFromLatLon(parallelPoints(lat), {
            color: "#f8fafc",
            linewidth: 5,
            resolution: accentResolution,
          })
        )
      }
      for (const lon of current.accentLines?.longitudes ?? []) {
        overlay.add(
          thickLineFromLatLon(meridianPoints(lon), {
            color: "#f8fafc",
            linewidth: 5,
            resolution: accentResolution,
          })
        )
      }
      const resolution = {
        width: mount.clientWidth || 1,
        height: mount.clientHeight || 1,
      }
      const addNamedLine = (
        id: NamedLineId,
        points: LatLon[],
        linewidth: number
      ) => {
        const style = NAMED_LINE_STYLES[id]
        const selected = current.selectedLine === id
        const line = thickLineFromLatLon(points, {
          color: style.color,
          linewidth,
          dashed: style.dashed,
          dashSize: style.dashSize,
          gapSize: style.gapSize,
          resolution,
        })
        line.userData.namedLine = id
        line.userData.baseWidth = linewidth
        if (selected) line.userData.namedLinePulse = id
        overlay.add(line)
        if (!selected) return
        const glow = thickLineFromLatLon(points, {
          color: "#ffffff",
          linewidth: linewidth + 8,
          dashed: style.dashed,
          dashSize: style.dashSize,
          gapSize: style.gapSize,
          resolution,
        })
        glow.material.transparent = true
        glow.material.opacity = 0.55
        glow.material.depthWrite = false
        glow.userData.namedLinePulse = id
        glow.userData.baseWidth = linewidth + 8
        overlay.add(glow)
      }
      if (current.showTropics) {
        addNamedLine(
          "tropic-of-cancer",
          parallelPoints(TROPIC_CANCER_LAT),
          TROPIC_LINE_WIDTH
        )
        addNamedLine(
          "tropic-of-capricorn",
          parallelPoints(TROPIC_CAPRICORN_LAT),
          TROPIC_LINE_WIDTH
        )
      }
      if (current.showEquator || drawGrid) {
        addNamedLine("equator", parallelPoints(0), ZERO_LINE_WIDTH)
      }
      if (current.showPrimeMeridian || drawGrid) {
        addNamedLine("prime-meridian", meridianPoints(0), ZERO_LINE_WIDTH)
      }
      if (current.showArcticCircle) {
        addNamedLine(
          "arctic-circle",
          parallelPoints(ARCTIC_CIRCLE_LAT),
          NAMED_LINE_WIDTH
        )
      }
      if (current.showAntarcticCircle) {
        addNamedLine(
          "antarctic-circle",
          parallelPoints(ANTARCTIC_CIRCLE_LAT),
          NAMED_LINE_WIDTH
        )
      }
      if (current.showDateLine) {
        addNamedLine(
          "international-date-line",
          INTERNATIONAL_DATE_LINE_PATH,
          NAMED_LINE_WIDTH
        )
      }
      if (current.showAntimeridian) {
        overlay.add(
          thickLineFromLatLon(meridianPoints(180), {
            color: "#e2e8f0",
            linewidth: ZERO_LINE_WIDTH,
            dashed: true,
            dashSize: 0.08,
            gapSize: 0.05,
            resolution,
          })
        )
      }
      if (current.tintHemispheres) {
        for (const half of hemisphereHalves(current.tintHemispheres)) {
          overlay.add(
            latLonBandTint(
              half,
              current.hemisphereTint?.[half] ?? HEMISPHERE_TINT[half],
              current.hemisphereTintOpacity ?? 0.26
            )
          )
        }
      }
      if (current.highlightHemisphere) {
        overlay.add(latLonBandTint(current.highlightHemisphere, 0x38bdf8, 0.22))
      }
      if (countries) {
        const drawCountryFill =
          (current.mode === "continents" || current.mode === "oceans") &&
          !current.oceanView
        const outlinesByColor = new Map<number, number[]>()
        for (const country of countries) {
          const continent = country.continent
          const displayed =
            continent != null
              ? continentForModel(continent, current.continentModel)
              : null
          const found =
            displayed != null &&
            current.foundContinents.some(
              (id) =>
                continentForModel(id, current.continentModel) === displayed
            )
          const active =
            displayed != null && displayed === current.highlightContinent
          const dimmed =
            current.mode === "continents" &&
            current.highlightContinent != null &&
            !active &&
            !found
          const quiz = Boolean(current.quizContinents)
          const countryHighlight =
            current.mode === "continents"
              ? countryHighlightFor(country, current.highlightCountries)
              : null
          const fill = quiz
            ? "#f0e442"
            : countryHighlight
              ? countryHighlight.fill
              : current.mode === "oceans"
                ? "#d9c7a1"
                : displayed
                  ? DISPLAYED_CONTINENT_FILL[displayed]
                  : continent
                    ? CONTINENT_FILL[continent]
                    : "#cbb892"
          const opacity = quiz
            ? 0.72
            : countryHighlight
              ? 0.92
              : current.mode === "continents"
                ? dimmed
                  ? 0.18
                  : 0.7
                : 0.28
          const stroke =
            current.mode === "continents" &&
            (active || found || countryHighlight)
              ? HIGHLIGHT_COUNTRY_STROKE
              : DEFAULT_COUNTRY_STROKE
          const positions = outlinesByColor.get(stroke) ?? []
          for (const polygon of country.polygons) {
            if (quiz) {
              if (found) overlay.add(countryFill(polygon, fill, opacity))
            } else if (drawCountryFill) {
              overlay.add(countryFill(polygon, fill, opacity))
            }
            if (quiz && !found) continue
            appendPolygonOutlinePositions(
              polygon,
              COUNTRY_OUTLINE_RADIUS,
              positions
            )
          }
          if (!quiz || found) outlinesByColor.set(stroke, positions)
        }
        for (const [color, positions] of outlinesByColor) {
          if (positions.length === 0) continue
          overlay.add(lineSegmentsFromPositions(positions, color))
        }
      }
    }

    const pinObjects: CSS2DObject[] = []
    const oceanLabelObjects: CSS2DObject[] = []
    const placePinObjects: CSS2DObject[] = []

    const addAnchoredLabel = (
      object: CSS2DObject,
      point: LatLon,
      radius: number
    ) => {
      object.userData.lat = point.lat
      object.userData.lon = point.lon
      object.userData.radius = radius
      labelGroup.add(object)
    }

    const placeLabels = () => {
      const current = propsRef.current
      const split = current.splitHemispheres
      const showingSplit =
        Boolean(split) &&
        (splitCurrent > HEMISPHERE_SPLIT_EPSILON ||
          (current.splitAmount ?? 0) > HEMISPHERE_SPLIT_EPSILON)
      for (const child of labelGroup.children) {
        const lat = child.userData.lat
        const lon = child.userData.lon
        const radius = child.userData.radius
        if (
          typeof lat !== "number" ||
          typeof lon !== "number" ||
          typeof radius !== "number"
        ) {
          continue
        }
        const xyz = latLonToXyz(lat, lon, radius)
        if (showingSplit && split) {
          const half = hemisphereForSplitPoint(split, lat, lon)
          const offset = hemisphereSplitOffset(half, splitCurrent)
          child.position.set(
            xyz.x + offset.x,
            xyz.y + offset.y,
            xyz.z + offset.z
          )
        } else {
          child.position.set(xyz.x, xyz.y, xyz.z)
        }
      }
    }

    const rebuildLabels = () => {
      clearGroup(labelGroup)
      pinObjects.length = 0
      oceanLabelObjects.length = 0
      placePinObjects.length = 0
      const current = propsRef.current
      for (const marker of current.markers) {
        if (marker.pin) {
          const pin = new CSS2DObject(makePlacePin(marker.label, marker.color))
          pin.center.set(0.5, 1)
          pin.userData.placePin = true
          addAnchoredLabel(pin, marker, 1.02)
          pinObjects.push(pin)
          placePinObjects.push(pin)
          continue
        }
        const label = new CSS2DObject(makeLabel(marker.label, true))
        addAnchoredLabel(label, marker, 1.05)
      }
      if (current.userPin) {
        const pin = new CSS2DObject(makeUserPin())
        pin.center.set(0.5, 1)
        addAnchoredLabel(pin, current.userPin, 1.02)
        pinObjects.push(pin)
      }
      for (const degree of current.degreeLabels ?? []) {
        const label = new CSS2DObject(makeLabel(degree.text, false))
        addAnchoredLabel(label, degree, 1.05)
        pinObjects.push(label)
      }
      if (current.tintHemispheres && current.showHemisphereLabels) {
        for (const half of hemisphereHalves(current.tintHemispheres)) {
          const label = new CSS2DObject(
            makeLabel(HEMISPHERE_LABELS[half], true)
          )
          addAnchoredLabel(label, HEMISPHERE_LABEL_POINTS[half], 1.08)
        }
      }
      for (const mark of current.halfMarks ?? []) {
        const element = document.createElement("div")
        element.style.filter = "drop-shadow(0 1px 2px rgba(0,0,0,0.55))"
        element.append(halfMarkSvg(mark.shape, mark.color))
        const label = new CSS2DObject(element)
        addAnchoredLabel(label, mark, 1.08)
        pinObjects.push(label)
      }
      if (current.showAntimeridian) {
        const label = new CSS2DObject(makeLabel("180° line", false))
        addAnchoredLabel(label, { lat: 8, lon: 180 }, 1.07)
        pinObjects.push(label)
      }
      if (current.mode === "oceans") {
        if (current.oceanView === "one") {
          const label = new CSS2DObject(makeLabel("World Ocean", true))
          addAnchoredLabel(label, { lat: 0, lon: -30 }, 1.06)
        } else {
          const shown =
            current.oceanLabels ?? (Object.keys(OCEAN_CENTERS) as OceanId[])
          for (const ocean of shown) {
            const point = OCEAN_CENTERS[ocean]
            const active =
              current.oceanLabels != null || current.highlightOcean === ocean
            const label = new CSS2DObject(
              makeLabel(OCEAN_LABELS[ocean], active)
            )
            label.userData.oceanLabel = ocean
            addAnchoredLabel(label, point, 1.06)
            oceanLabelObjects.push(label)
          }
        }
      }
      if (current.mode === "continents") {
        const shown = current.quizContinents
          ? [
              ...new Set(
                current.foundContinents
                  .map((id) => continentForModel(id, current.continentModel))
                  .filter((id): id is DisplayedContinentId => id != null)
              ),
            ]
          : current.showContinentLabels
            ? continentsInModel(current.continentModel)
            : [
                ...new Set(
                  [
                    ...current.foundContinents.map((id) =>
                      continentForModel(id, current.continentModel)
                    ),
                    current.highlightContinent,
                  ].filter((id): id is DisplayedContinentId => id != null)
                ),
              ]
        for (const continent of shown) {
          const point = DISPLAYED_CONTINENT_CENTERS[continent]
          const active =
            current.highlightContinent === continent ||
            current.foundContinents.some(
              (id) =>
                continentForModel(id, current.continentModel) === continent
            )
          const label = new CSS2DObject(
            makeLabel(DISPLAYED_CONTINENT_LABELS[continent], active)
          )
          addAnchoredLabel(label, point, 1.06)
        }
      }
      placeLabels()
    }

    const clearSplitHalves = () => {
      for (const half of Object.values(splitHalves)) {
        while (half.children.length > 0) {
          const child = half.children[0]!
          half.remove(child)
          if (child.userData.hemisphereCutFace) {
            disposeObject(child)
          } else {
            disposeClonedMaterials(child)
          }
        }
        half.position.set(0, 0, 0)
      }
      splitBuiltFor = null
    }

    const rebuildSplitHalves = (split: HemisphereSplit) => {
      clearSplitHalves()
      for (const half of hemisphereHalves(split)) {
        const group = splitHalves[half]
        const offset = hemisphereSplitOffset(half, splitCurrent)
        const planes = [hemisphereClipPlane(half, offset)]
        group.userData.clipPlanes = planes
        const earthClone = cloneWithClipping(earth, planes)
        earthClone.userData.pickEarth = true
        earthClone.userData.hemisphereHalf = half
        group.add(earthClone)
        group.add(cloneWithClipping(landGroup, planes))
        group.add(cloneWithClipping(overlay, planes))
        group.add(hemisphereCutFace(half))
        applyHemisphereSplitOffset(group, half, splitCurrent)
      }
      splitBuiltFor = split
      splitDirty = false
      setLineMaterialResolution(
        splitRoot,
        mount.clientWidth || 1,
        mount.clientHeight || 1
      )
    }

    const splitPickMeshes = () => {
      const meshes: THREE.Object3D[] = []
      splitRoot.traverse((child) => {
        if (child.userData.pickEarth) meshes.push(child)
      })
      return meshes
    }

    rebuildOverlay()
    rebuildLabels()

    let cancelled = false
    fetchLand()
      .then((polygons) => {
        if (cancelled) return
        for (const polygon of polygons) {
          const color = polygonIsIce(polygon) ? EARTH_ICE : EARTH_LAND
          landGroup.add(landFill(polygon, color))
          landGroup.add(landOutline(polygon))
        }
        splitDirty = true
      })
      .catch(() => {
        // Keep the ocean sphere if land shapes fail to load.
      })

    fetchLakes()
      .then((polygons) => {
        if (cancelled) return
        for (const polygon of polygons) {
          landGroup.add(lakeFill(polygon, EARTH_OCEAN))
          landGroup.add(lakeOutline(polygon))
        }
        splitDirty = true
      })
      .catch(() => {
        // Keep land and ocean if lake shapes fail to load.
      })

    if (!propsRef.current.countries) {
      fetchCountries()
        .then((countries) => {
          if (cancelled) return
          loadedCountries = countries
        })
        .catch(() => {
          // Keep land and ocean if country borders fail to load.
        })
    }

    const pickPoint = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      if (splitRoot.visible) {
        const hits = raycaster.intersectObjects(splitPickMeshes(), false)
        for (const hit of hits) {
          const half = hit.object.userData.hemisphereHalf as HemisphereId
          const local = hit.point.clone().sub(splitHalves[half].position)
          if (!localPointInHemisphere(half, local)) continue
          return xyzToLatLon(local.x, local.y, local.z)
        }
        return null
      }
      const hit = raycaster.intersectObject(earth)[0]
      if (!hit) return null
      return xyzToLatLon(hit.point.x, hit.point.y, hit.point.z)
    }

    let hoveringPick = false
    const applyCursor = () => {
      if (dragged) {
        renderer.domElement.style.cursor = "grabbing"
        return
      }
      const current = propsRef.current
      if (current.hoverPick && hoveringPick) {
        renderer.domElement.style.cursor = "pointer"
        return
      }
      renderer.domElement.style.cursor = current.canvasCursor
    }
    const handlePointerDown = (event: PointerEvent) => {
      dragged = false
      pointerDown = { x: event.clientX, y: event.clientY }
      focusFrom = null
      focusTo = null
    }
    const handlePointerMove = (event: PointerEvent) => {
      if (
        Math.hypot(
          event.clientX - pointerDown.x,
          event.clientY - pointerDown.y
        ) > 6
      ) {
        dragged = true
      }
      const current = propsRef.current
      const point = pickPoint(event)
      hoveringPick = Boolean(
        current.hoverPick &&
        point &&
        (nearestNamedLineOnGlobe(point, NAMED_LINE_TOLERANCE) ||
          current.showTimezones)
      )
      applyCursor()
      if (!point) {
        setHover(null)
        return
      }
      if (current.quizContinents) {
        setHover(null)
        return
      }
      if (current.mode === "continents" && current.countries) {
        const region = regionAt(current.countries, point)
        if (region.kind !== "continent") {
          setHover(null)
          return
        }
        const displayed = continentForModel(region.id, current.continentModel)
        setHover(
          displayed
            ? DISPLAYED_CONTINENT_LABELS[displayed]
            : CONTINENT_LABELS[region.id]
        )
        return
      }
      if (current.mode === "oceans" && current.oceanView) {
        const countries = current.countries ?? loadedCountries
        if (countries) {
          const region = regionAt(countries, point)
          if (region.kind === "continent") {
            setHover(null)
            return
          }
        }
        setHover(
          current.oceanView === "one"
            ? "World Ocean"
            : OCEAN_LABELS[oceanFromLatLon(point.lat, point.lon)]
        )
        return
      }
      setHover(null)
    }
    const handlePointerUp = (event: PointerEvent) => {
      if (dragged) {
        userDragged = true
        userSpunSinceFocus = true
        dragged = false
        propsRef.current.onSpin?.()
        applyCursor()
        return
      }
      dragged = false
      applyCursor()
      if (!propsRef.current.onPick) return
      const point = pickPoint(event)
      if (!point) return
      propsRef.current.onPick(point)
    }

    const handleControlStart = () => {
      userSpunSinceFocus = true
      focusFrom = null
      focusTo = null
    }

    renderer.domElement.addEventListener("pointerdown", handlePointerDown)
    renderer.domElement.addEventListener("pointermove", handlePointerMove)
    renderer.domElement.addEventListener("pointerup", handlePointerUp)
    controls.addEventListener("start", handleControlStart)

    let frame = 0
    let lastOverlayKey = ""
    let lastMarkerKey = ""
    let orientedKey = `${startLon ?? ""}|${startLat ?? ""}`
    let userDragged = false
    let lastFocusKey = ""
    let hadFocusTarget = false
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const animate = () => {
      frame = requestAnimationFrame(animate)
      const current = propsRef.current
      const nextOrientedKey = `${current.initialLon ?? ""}|${current.initialLat ?? ""}`
      if (
        !userDragged &&
        current.initialLon != null &&
        current.initialLat != null &&
        nextOrientedKey !== orientedKey
      ) {
        orientedKey = nextOrientedKey
        const next = latLonToXyz(current.initialLat, current.initialLon, 2.55)
        camera.position.set(next.x, next.y, next.z)
      }
      const nextFocusKey = `${current.selectedLine ?? ""}|${
        current.focusPoint
          ? `${current.focusPoint.lat},${current.focusPoint.lon}`
          : ""
      }|${current.focusNonce ?? 0}|${current.focusZoom ?? 1}`
      if (nextFocusKey !== lastFocusKey) {
        lastFocusKey = nextFocusKey
        const target = currentFocusTarget()
        if (target) {
          hadFocusTarget = true
          userSpunSinceFocus = false
          if (reducedMotion.matches) {
            camera.position.copy(target)
            focusFrom = null
            focusTo = null
          } else {
            focusFrom = camera.position.clone()
            focusTo = target
            focusStarted = performance.now()
          }
        } else if (hadFocusTarget && !userSpunSinceFocus) {
          hadFocusTarget = false
          const reset = wholeEarthTarget(camera.position)
          userSpunSinceFocus = false
          if (reducedMotion.matches) {
            camera.position.copy(reset)
            focusFrom = null
            focusTo = null
          } else {
            focusFrom = camera.position.clone()
            focusTo = reset
            focusStarted = performance.now()
          }
        } else {
          hadFocusTarget = false
          userSpunSinceFocus = true
        }
      }
      if (focusFrom && focusTo) {
        const t = Math.min(1, (performance.now() - focusStarted) / 700)
        const eased = 1 - (1 - t) ** 3
        camera.position.copy(slerpCamera(focusFrom, focusTo, eased))
        if (t >= 1) {
          focusFrom = null
          focusTo = null
        }
      }
      controls.autoRotate =
        Boolean(current.autoRotate) && !reducedMotion.matches
      controls.enableZoom = Boolean(current.enableZoom)
      const overlayKey = [
        current.mode,
        current.countries?.length ?? loadedCountries?.length ?? 0,
        current.showEquator,
        current.showPrimeMeridian,
        current.showTropics,
        current.showArcticCircle,
        current.showAntarcticCircle,
        current.showDateLine,
        current.showAntimeridian,
        current.tintHemispheres,
        current.hemisphereTint
          ? `${current.hemisphereTint.north ?? ""},${current.hemisphereTint.south ?? ""},${current.hemisphereTint.east ?? ""},${current.hemisphereTint.west ?? ""}`
          : "",
        current.hemisphereTintOpacity,
        current.showGrid,
        current.showLatitudeLines,
        current.showLongitudeLines,
        (current.accentLines?.latitudes ?? []).join(","),
        (current.accentLines?.longitudes ?? []).join(","),
        current.showTimezones,
        current.selectedLine,
        current.highlightHemisphere,
        current.highlightContinent,
        current.highlightCountries
          .map(
            (highlight) =>
              `${highlight.name}:${highlight.fill}:${highlight.continent ?? ""}`
          )
          .join(","),
        current.highlightOcean,
        current.oceanView,
        (current.paintedOceans ?? []).join(","),
        current.distinctPaintedOceans ? 1 : 0,
        current.continentModel,
        current.showContinentLabels,
        current.foundContinents.join(","),
        current.quizContinents ? 1 : 0,
      ].join("|")
      const markerKey = [
        current.mode,
        current.highlightContinent,
        current.highlightOcean,
        current.oceanView,
        current.oceanLabels == null ? "all" : current.oceanLabels.join(","),
        current.continentModel,
        current.showContinentLabels,
        current.foundContinents.join(","),
        current.quizContinents ? 1 : 0,
        current.markers
          .map(
            (marker) =>
              `${marker.id}:${marker.lat}:${marker.lon}:${marker.pin ? 1 : 0}:${marker.label}:${marker.color ?? ""}`
          )
          .join("|"),
        current.userPin ? `${current.userPin.lat}:${current.userPin.lon}` : "",
        (current.degreeLabels ?? [])
          .map((label) => `${label.id}:${label.lat}:${label.lon}:${label.text}`)
          .join("|"),
        current.tintHemispheres,
        current.showHemisphereLabels,
        (current.halfMarks ?? [])
          .map(
            (mark) =>
              `${mark.id}:${mark.lat}:${mark.lon}:${mark.shape}:${mark.color}`
          )
          .join("|"),
        current.showAntimeridian,
      ].join("||")
      if (overlayKey !== lastOverlayKey) {
        lastOverlayKey = overlayKey
        rebuildOverlay()
      }
      if (markerKey !== lastMarkerKey) {
        lastMarkerKey = markerKey
        rebuildLabels()
      }
      const split = current.splitHemispheres
      const splitTarget =
        split != null ? Math.min(1, Math.max(0, current.splitAmount ?? 0)) : 0
      if (reducedMotion.matches) {
        splitCurrent = splitTarget
      } else {
        splitCurrent += (splitTarget - splitCurrent) * 0.16
        if (Math.abs(splitTarget - splitCurrent) < HEMISPHERE_SPLIT_EPSILON) {
          splitCurrent = splitTarget
        }
      }
      const showingSplit =
        split != null &&
        (splitCurrent > HEMISPHERE_SPLIT_EPSILON ||
          splitTarget > HEMISPHERE_SPLIT_EPSILON)
      if (showingSplit && split) {
        if (splitDirty || splitBuiltFor !== split) {
          rebuildSplitHalves(split)
        }
        earth.visible = false
        landGroup.visible = false
        overlay.visible = false
        splitRoot.visible = true
        for (const half of hemisphereHalves(split)) {
          const group = splitHalves[half]
          applyHemisphereSplitOffset(group, half, splitCurrent)
          const planes = group.userData.clipPlanes as THREE.Plane[] | undefined
          if (planes?.[0]) {
            setHemisphereClipPlaneOffset(planes[0], half, group.position)
          }
        }
        controls.minDistance = 2.8
        controls.maxDistance = 7.2
        if (!splitCameraActive) {
          splitCameraActive = true
          const distance = camera.position.length()
          cameraDistanceBeforeSplit = distance
          if (distance < 5.6) {
            camera.position.multiplyScalar(5.6 / distance)
          }
        }
      } else {
        earth.visible = true
        landGroup.visible = true
        overlay.visible = true
        splitRoot.visible = false
        if (splitBuiltFor) clearSplitHalves()
        controls.minDistance = GLOBE_ORBIT_MIN_DISTANCE
        controls.maxDistance = GLOBE_ORBIT_MAX_DISTANCE
        if (splitCameraActive) {
          const distance = camera.position.length() || 1
          camera.position.multiplyScalar(cameraDistanceBeforeSplit / distance)
        }
        splitCameraActive = false
      }
      placeLabels()
      controls.update()
      const wave = 0.5 + 0.5 * Math.sin(performance.now() / 220)
      const pulseScale = reducedMotion.matches ? 1.8 : 1 + 1.5 * wave
      const pulseNamedLines = (root: THREE.Object3D) => {
        root.traverse((child) => {
          if (!child.userData.namedLinePulse) return
          const material = (
            child as THREE.Mesh & {
              material: THREE.Material & { opacity: number; linewidth?: number }
            }
          ).material
          const baseWidth = Number(child.userData.baseWidth) || 3
          if (material.linewidth != null) {
            material.linewidth = baseWidth * pulseScale
          }
        })
      }
      pulseNamedLines(overlay)
      pulseNamedLines(splitRoot)
      applyCursor()
      renderer.render(scene, camera)
      labelRenderer.render(scene, camera)
      for (const pin of pinObjects) {
        pin.element.style.visibility = pinFacesCamera(
          pin.position,
          camera.position
        )
          ? "visible"
          : "hidden"
      }
      if (current.mode === "oceans" || current.mode === "continents") {
        for (const child of labelGroup.children) {
          if (!(child instanceof CSS2DObject)) continue
          if (pinObjects.includes(child)) continue
          child.element.style.visibility = pinFacesCamera(
            child.position,
            camera.position
          )
            ? "visible"
            : "hidden"
        }
        if (current.mode === "oceans") {
          separateOceanLabelsFromPins(oceanLabelObjects, placePinObjects)
        }
      }
    }
    animate()

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown)
      renderer.domElement.removeEventListener("pointermove", handlePointerMove)
      renderer.domElement.removeEventListener("pointerup", handlePointerUp)
      controls.removeEventListener("start", handleControlStart)
      clearSplitHalves()
      clearGroup(landGroup)
      clearGroup(oceanGroup)
      clearGroup(overlay)
      clearGroup(labelGroup)
      controls.dispose()
      earthGeometry.dispose()
      earthMaterial.dispose()
      releaseWebGLRenderer(renderer)
      mount.replaceChildren()
    }
  }, [])

  if (webglUnavailable) {
    const previewContinent =
      highlightContinent === "africa" ||
      highlightContinent === "antarctica" ||
      highlightContinent === "asia" ||
      highlightContinent === "australia" ||
      highlightContinent === "europe" ||
      highlightContinent === "north-america" ||
      highlightContinent === "south-america"
        ? highlightContinent
        : null

    return (
      <WebGLUnavailable
        lon={initialLon ?? 10}
        lat={initialLat ?? 12}
        showGrid={mode === "grid" || showGrid}
        showCountries={mode === "continents"}
        highlightOcean={highlightOcean}
        highlightContinent={previewContinent}
        transparent={transparentBackground}
      />
    )
  }

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="h-full w-full" />
      {legendVisible && legendHasEntries ? (
        <ul className="pointer-events-none absolute top-3 right-3 z-10 space-y-1 rounded-lg bg-black/55 px-2 py-1.5 text-xs text-white">
          {legendLines.map((id) => {
            const style = NAMED_LINE_STYLES[id]
            return (
              <li key={id} className="flex items-center gap-2">
                <LineSwatch style={style} />
                {style.label}
              </li>
            )
          })}
          {showLatitudeLines ? (
            <li className="flex items-center gap-2">
              <GridLineSwatch />
              Latitude lines
            </li>
          ) : null}
          {showLongitudeLines ? (
            <li className="flex items-center gap-2">
              <GridLineSwatch />
              Longitude lines
            </li>
          ) : null}
          {showTimezones ? (
            <li className="flex items-center gap-2">
              <TimezoneBandSwatch
                colorA={`#${TIMEZONE_BAND_A.toString(16).padStart(6, "0")}`}
                colorB={`#${TIMEZONE_BAND_B.toString(16).padStart(6, "0")}`}
              />
              Time zones
            </li>
          ) : null}
        </ul>
      ) : null}
      {hover ? (
        <p className="pointer-events-none absolute top-3 left-3 z-10 rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
          {hover}
        </p>
      ) : null}
    </div>
  )
}
