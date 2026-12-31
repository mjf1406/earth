import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import {
  CSS2DObject,
  CSS2DRenderer,
} from "three/addons/renderers/CSS2DRenderer.js"

import { LineSwatch } from "@/components/earth/line-swatch"
import type { CountryFeature } from "@/lib/earth/countries"
import { fetchCountries, regionAt } from "@/lib/earth/countries"
import {
  ANTARCTIC_CIRCLE_LAT,
  ARCTIC_CIRCLE_LAT,
  CONTINENT_FILL,
  EARTH_ICE,
  EARTH_LAND,
  EARTH_OCEAN,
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
  latLonToXyz,
  xyzToLatLon,
  type ContinentId,
  type HemisphereId,
  type LatLon,
  type NamedLineId,
  type OceanId,
  OCEAN_LABELS,
} from "@/lib/earth/geo-math"
import {
  appendPolygonOutlinePositions,
  countryFill,
  disposeObject,
  lakeFill,
  lakeOutline,
  landFill,
  landOutline,
  latLonBandTint,
  lineFromLatLon,
  lineSegmentsFromPositions,
  setLineMaterialResolution,
  thickLineFromLatLon,
  timezoneBandsTint,
} from "@/lib/earth/globe-geometry"
import { fetchLakes, fetchLand, polygonIsIce } from "@/lib/earth/land"

export type GlobeMarker = LatLon & {
  id: string
  label: string
}

export type GlobeCanvasMode = "plain" | "grid" | "continents" | "oceans"

export type GlobeCanvasCursor = "auto" | "pointer" | "grab"

export type GlobeCanvasProps = {
  mode?: GlobeCanvasMode
  countries?: CountryFeature[] | null
  showEquator?: boolean
  showPrimeMeridian?: boolean
  showTropics?: boolean
  showArcticCircle?: boolean
  showAntarcticCircle?: boolean
  showDateLine?: boolean
  showGrid?: boolean
  showLatitudeLines?: boolean
  showLongitudeLines?: boolean
  showTimezones?: boolean
  highlightHemisphere?: HemisphereId | null
  highlightContinent?: ContinentId | null
  highlightOcean?: OceanId | null
  foundContinents?: ContinentId[]
  foundOceans?: OceanId[]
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
  focusNonce?: number
}

const OCEAN_LABEL_POINTS: Record<OceanId, LatLon> = {
  pacific: { lat: 0, lon: -150 },
  atlantic: { lat: 10, lon: -30 },
  indian: { lat: -20, lon: 80 },
  southern: { lat: -68, lon: 0 },
  arctic: { lat: 80, lon: 0 },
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

export function GlobeCanvas({
  mode = "plain",
  countries = null,
  showEquator = false,
  showPrimeMeridian = false,
  showTropics = false,
  showArcticCircle = false,
  showAntarcticCircle = false,
  showDateLine = false,
  showGrid = false,
  showLatitudeLines = false,
  showLongitudeLines = false,
  showTimezones = false,
  highlightHemisphere = null,
  highlightContinent = null,
  highlightOcean = null,
  foundContinents = [],
  foundOceans = [],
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
  focusNonce = 0,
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
  const mountRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<string | null>(null)
  const propsRef = useRef({
    mode,
    countries,
    showEquator,
    showPrimeMeridian,
    showTropics,
    showArcticCircle,
    showAntarcticCircle,
    showDateLine,
    showGrid,
    showLatitudeLines,
    showLongitudeLines,
    showTimezones,
    highlightHemisphere,
    highlightContinent,
    highlightOcean,
    foundContinents,
    foundOceans,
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
    focusNonce,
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
    showGrid,
    showLatitudeLines,
    showLongitudeLines,
    showTimezones,
    highlightHemisphere,
    highlightContinent,
    highlightOcean,
    foundContinents,
    foundOceans,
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
    focusNonce,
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

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: transparent,
    })
    if (transparent) {
      renderer.setClearColor(0x000000, 0)
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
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
    controls.minDistance = 1.6
    controls.maxDistance = 5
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

    const overlay = new THREE.Group()
    scene.add(overlay)

    const labelGroup = new THREE.Group()
    scene.add(labelGroup)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let dragged = false
    let pointerDown = { x: 0, y: 0 }

    const resize = () => {
      const width = mount.clientWidth || 1
      const height = mount.clientHeight || 1
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      labelRenderer.setSize(width, height)
      setLineMaterialResolution(overlay, width, height)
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

    const rebuildOverlay = () => {
      clearGroup(overlay)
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
      if (current.highlightHemisphere) {
        overlay.add(latLonBandTint(current.highlightHemisphere, 0x38bdf8, 0.22))
      }
      if (current.mode === "oceans") {
        overlay.add(latLonBandTint("arctic", 0x38bdf8, 0.18))
        overlay.add(latLonBandTint("southern", 0x38bdf8, 0.18))
        if (
          current.highlightOcean === "arctic" ||
          current.foundOceans.includes("arctic")
        ) {
          overlay.add(latLonBandTint("arctic", 0x7dd3fc, 0.32))
        }
        if (
          current.highlightOcean === "southern" ||
          current.foundOceans.includes("southern")
        ) {
          overlay.add(latLonBandTint("southern", 0x7dd3fc, 0.32))
        }
      }
      if (countries) {
        const drawCountryFill =
          current.mode === "continents" || current.mode === "oceans"
        const outlinesByColor = new Map<number, number[]>()
        for (const country of countries) {
          const continent = country.continent
          const found =
            continent != null && current.foundContinents.includes(continent)
          const active =
            continent != null && continent === current.highlightContinent
          const dimmed =
            current.mode === "continents" &&
            current.highlightContinent != null &&
            !active &&
            !found
          const fill =
            current.mode === "oceans"
              ? "#d9c7a1"
              : continent
                ? CONTINENT_FILL[continent]
                : "#cbb892"
          const opacity =
            current.mode === "continents" ? (dimmed ? 0.18 : 0.42) : 0.28
          const stroke =
            current.mode === "continents" && (active || found)
              ? HIGHLIGHT_COUNTRY_STROKE
              : DEFAULT_COUNTRY_STROKE
          const positions = outlinesByColor.get(stroke) ?? []
          for (const polygon of country.polygons) {
            if (drawCountryFill) {
              overlay.add(countryFill(polygon, fill, opacity))
            }
            appendPolygonOutlinePositions(
              polygon,
              COUNTRY_OUTLINE_RADIUS,
              positions
            )
          }
          outlinesByColor.set(stroke, positions)
        }
        for (const [color, positions] of outlinesByColor) {
          if (positions.length === 0) continue
          overlay.add(lineSegmentsFromPositions(positions, color))
        }
      }
    }

    const pinObjects: CSS2DObject[] = []

    const rebuildLabels = () => {
      clearGroup(labelGroup)
      pinObjects.length = 0
      const current = propsRef.current
      for (const marker of current.markers) {
        const label = new CSS2DObject(makeLabel(marker.label, true))
        const xyz = latLonToXyz(marker.lat, marker.lon, 1.05)
        label.position.set(xyz.x, xyz.y, xyz.z)
        labelGroup.add(label)
      }
      if (current.userPin) {
        const pin = new CSS2DObject(makeUserPin())
        pin.center.set(0.5, 1)
        const xyz = latLonToXyz(current.userPin.lat, current.userPin.lon, 1.02)
        pin.position.set(xyz.x, xyz.y, xyz.z)
        labelGroup.add(pin)
        pinObjects.push(pin)
      }
      if (current.mode === "oceans") {
        for (const ocean of Object.keys(OCEAN_LABEL_POINTS) as OceanId[]) {
          const point = OCEAN_LABEL_POINTS[ocean]
          const active =
            current.highlightOcean === ocean ||
            current.foundOceans.includes(ocean)
          const label = new CSS2DObject(makeLabel(OCEAN_LABELS[ocean], active))
          const xyz = latLonToXyz(point.lat, point.lon, 1.06)
          label.position.set(xyz.x, xyz.y, xyz.z)
          labelGroup.add(label)
        }
      }
      if (current.mode === "continents") {
        const shown = new Set<ContinentId>([
          ...current.foundContinents,
          ...(current.highlightContinent ? [current.highlightContinent] : []),
        ])
        const centers: Record<ContinentId, LatLon> = {
          africa: { lat: 2, lon: 20 },
          antarctica: { lat: -80, lon: 0 },
          asia: { lat: 45, lon: 90 },
          australia: { lat: -25, lon: 134 },
          europe: { lat: 54, lon: 15 },
          "north-america": { lat: 45, lon: -100 },
          "south-america": { lat: -15, lon: -60 },
        }
        for (const continent of shown) {
          const point = centers[continent]
          const label = new CSS2DObject(
            makeLabel(CONTINENT_LABELS[continent], true)
          )
          const xyz = latLonToXyz(point.lat, point.lon, 1.06)
          label.position.set(xyz.x, xyz.y, xyz.z)
          labelGroup.add(label)
        }
      }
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
      if (current.mode !== "continents" || !current.countries) {
        setHover(null)
        return
      }
      if (!point) {
        setHover(null)
        return
      }
      const region = regionAt(current.countries, point)
      setHover(region.kind === "continent" ? CONTINENT_LABELS[region.id] : null)
    }
    const handlePointerUp = (event: PointerEvent) => {
      if (dragged) {
        userDragged = true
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

    renderer.domElement.addEventListener("pointerdown", handlePointerDown)
    renderer.domElement.addEventListener("pointermove", handlePointerMove)
    renderer.domElement.addEventListener("pointerup", handlePointerUp)

    let frame = 0
    let lastOverlayKey = ""
    let lastMarkerKey = ""
    let orientedKey = `${startLon ?? ""}|${startLat ?? ""}`
    let userDragged = false
    let lastFocusKey = ""
    let focusFrom: THREE.Vector3 | null = null
    let focusTo: THREE.Vector3 | null = null
    let focusStarted = 0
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
      const nextFocusKey = `${current.selectedLine ?? ""}|${current.focusNonce ?? 0}`
      if (nextFocusKey !== lastFocusKey) {
        lastFocusKey = nextFocusKey
        if (current.selectedLine) {
          const focus = NAMED_LINE_FOCUS[current.selectedLine]
          const target = latLonToXyz(focus.lat, focus.lon, 2.55)
          if (reducedMotion.matches) {
            camera.position.set(target.x, target.y, target.z)
            focusFrom = null
            focusTo = null
          } else {
            focusFrom = camera.position.clone()
            focusTo = new THREE.Vector3(target.x, target.y, target.z)
            focusStarted = performance.now()
          }
        }
      }
      if (focusFrom && focusTo) {
        const t = Math.min(1, (performance.now() - focusStarted) / 700)
        const eased = 1 - (1 - t) ** 3
        camera.position.lerpVectors(focusFrom, focusTo, eased)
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
        current.showGrid,
        current.showLatitudeLines,
        current.showLongitudeLines,
        current.showTimezones,
        current.selectedLine,
        current.highlightHemisphere,
        current.highlightContinent,
        current.highlightOcean,
        current.foundContinents.join(","),
        current.foundOceans.join(","),
      ].join("|")
      const markerKey = [
        current.mode,
        current.highlightContinent,
        current.highlightOcean,
        current.foundContinents.join(","),
        current.foundOceans.join(","),
        current.markers
          .map((marker) => `${marker.id}:${marker.lat}:${marker.lon}`)
          .join("|"),
        current.userPin ? `${current.userPin.lat}:${current.userPin.lon}` : "",
      ].join("||")
      if (overlayKey !== lastOverlayKey) {
        lastOverlayKey = overlayKey
        rebuildOverlay()
      }
      if (markerKey !== lastMarkerKey) {
        lastMarkerKey = markerKey
        rebuildLabels()
      }
      controls.update()
      const wave = 0.5 + 0.5 * Math.sin(performance.now() / 220)
      const pulseScale = reducedMotion.matches ? 1.8 : 1 + 1.5 * wave
      overlay.traverse((child) => {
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
    }
    animate()

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown)
      renderer.domElement.removeEventListener("pointermove", handlePointerMove)
      renderer.domElement.removeEventListener("pointerup", handlePointerUp)
      clearGroup(landGroup)
      clearGroup(overlay)
      clearGroup(labelGroup)
      controls.dispose()
      earthGeometry.dispose()
      earthMaterial.dispose()
      renderer.dispose()
      mount.replaceChildren()
    }
  }, [])

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="h-full w-full" />
      {legendVisible && legendLines.length > 0 ? (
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
