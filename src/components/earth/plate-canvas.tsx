import { useEffect, useRef, useState } from "react"
import { geoCentroid, geoEquirectangular, geoPath } from "d3-geo"
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import {
  CSS2DObject,
  CSS2DRenderer,
} from "three/addons/renderers/CSS2DRenderer.js"

import { useLand } from "@/hooks/use-land"
import { usePlateData } from "@/hooks/use-plate-data"
import { EARTH_ICE, EARTH_LAND, EARTH_OCEAN } from "@/lib/earth/earth-style"
import {
  GLOBE_ORBIT_MAX_DISTANCE,
  GLOBE_ORBIT_MIN_DISTANCE,
  globeFitDistance,
  latLonToXyz,
  wrapLongitude,
  xyzToLatLon,
  type LatLon,
} from "@/lib/earth/geo-math"
import {
  disposeObject,
  landOutline,
  setLineMaterialResolution,
  thickLineFromLatLon,
} from "@/lib/earth/globe-geometry"
import { polygonIsIce, type LonLat } from "@/lib/earth/land"
import {
  BOUNDARY_COLORS,
  BOUNDARY_KINDS,
  BOUNDARY_LABELS,
  DEFAULT_PLATE_FILL,
  FOUND_PLATE_FILL,
  MAJOR_PLATE_IDS,
  PLATE_FILL,
  type BoundaryKind,
  type TectonicPlate,
} from "@/lib/earth/plates/types"
import { VOLCANOES } from "@/lib/earth/plates/volcanoes"

export type PlateCanvasProps = {
  showFills?: boolean
  showNames?: boolean
  showBoundaries?: boolean
  showEarthquakes?: boolean
  showVolcanoes?: boolean
  foundPlates?: string[]
  highlightPlate?: string | null
  foundBoundaries?: BoundaryKind[]
  highlightBoundary?: BoundaryKind | null
  canvasCursor?: "auto" | "pointer"
  focusPoint?: LatLon | null
  pins?: BoundaryPin[]
  onPick?: (point: LatLon) => void
}

export type BoundaryPin = LatLon & { kind: BoundaryKind }

const PIN_ARROWS: Record<BoundaryKind, string> = {
  apart: "← →",
  together: "→ ←",
  slide: "↑ ↓",
}

const TEXTURE_WIDTH = 2048
const TEXTURE_HEIGHT = 1024
const BOUNDARY_RADIUS = 1.018
const QUAKE_RADIUS = 1.02
const MAJOR_PLATES = new Set<string>(MAJOR_PLATE_IDS)

function makeLabel(text: string, active: boolean) {
  const element = document.createElement("div")
  element.textContent = text
  element.style.color = active ? "#0f172a" : "white"
  element.style.fontSize = "12px"
  element.style.padding = "2px 6px"
  element.style.borderRadius = "999px"
  element.style.background = active
    ? "rgba(240,228,66,0.95)"
    : "rgba(15,23,42,0.75)"
  element.style.whiteSpace = "nowrap"
  return element
}

function makeVolcanoMark() {
  const element = document.createElement("div")
  element.style.width = "0"
  element.style.height = "0"
  element.style.borderLeft = "5px solid transparent"
  element.style.borderRight = "5px solid transparent"
  element.style.borderBottom = "9px solid #fb7185"
  element.style.filter = "drop-shadow(0 0 1px #0f172a)"
  return element
}

/** A map pin whose tip sits on the clicked boundary. */
function makeBoundaryPin(kind: BoundaryKind) {
  const element = document.createElement("div")
  element.style.display = "flex"
  element.style.flexDirection = "column"
  element.style.alignItems = "center"

  const label = document.createElement("div")
  label.textContent = `${PIN_ARROWS[kind]}  ${BOUNDARY_LABELS[kind]}`
  label.style.cssText =
    "color:white;background:rgba(15,23,42,0.94);font-size:13px;font-weight:600;padding:4px 10px;border-radius:999px;white-space:pre"
  label.style.border = `2px solid ${BOUNDARY_COLORS[kind]}`

  const stem = document.createElement("div")
  stem.style.cssText = "width:2px;height:16px;background:white"

  const head = document.createElement("div")
  head.style.cssText =
    "width:10px;height:10px;border-radius:999px;border:2px solid white;margin-top:-2px;margin-bottom:-5px"
  head.style.background = BOUNDARY_COLORS[kind]

  element.append(label, stem, head)
  // CSS2DRenderer resets `display` on its own element, so wrap the flex box.
  const anchor = document.createElement("div")
  anchor.append(element)
  return anchor
}

function pinFacesCamera(pin: THREE.Vector3, camera: THREE.Vector3) {
  const pinLength = pin.length() || 1
  const cameraLength = camera.length() || 1
  return pin.dot(camera) / (pinLength * cameraLength) > 0.08
}

function plateFeature(plate: TectonicPlate) {
  return {
    type: "MultiPolygon" as const,
    coordinates: plate.polygons.map((polygon) => [
      polygon.outer,
      ...polygon.holes,
    ]),
  }
}

function plateCenter(plate: TectonicPlate): LatLon {
  const [lon, lat] = geoCentroid(plateFeature(plate))
  return { lon, lat }
}

function splitAtAntimeridian(line: LonLat[]): LatLon[][] {
  const parts: LatLon[][] = []
  let current: LatLon[] = []
  for (const pair of line) {
    const point = { lon: pair[0], lat: pair[1] }
    const previous = current[current.length - 1]
    if (
      previous &&
      Math.abs(wrapLongitude(point.lon) - wrapLongitude(previous.lon)) > 180
    ) {
      if (current.length >= 2) parts.push(current)
      current = [point]
      continue
    }
    current.push(point)
  }
  if (current.length >= 2) parts.push(current)
  return parts
}

function paintPlateTexture(
  plates: TectonicPlate[],
  land: ReturnType<typeof useLand>["land"],
  showFills: boolean,
  foundPlates: string[],
  highlightPlate: string | null
) {
  const canvas = document.createElement("canvas")
  canvas.width = TEXTURE_WIDTH
  canvas.height = TEXTURE_HEIGHT
  const context = canvas.getContext("2d")
  if (!context) return canvas

  context.fillStyle = EARTH_OCEAN
  context.fillRect(0, 0, TEXTURE_WIDTH, TEXTURE_HEIGHT)

  const projection = geoEquirectangular()
    .translate([TEXTURE_WIDTH / 2, TEXTURE_HEIGHT / 2])
    .scale(TEXTURE_WIDTH / (2 * Math.PI))
  const path = geoPath(projection, context)
  const found = new Set(foundPlates)

  if (showFills) {
    for (const plate of plates) {
      const active = found.has(plate.id) || highlightPlate === plate.id
      context.beginPath()
      path(plateFeature(plate))
      context.fillStyle = active
        ? FOUND_PLATE_FILL
        : (PLATE_FILL[plate.id] ?? DEFAULT_PLATE_FILL)
      context.globalAlpha = active ? 0.92 : 0.72
      context.fill()
    }
    context.globalAlpha = 1
  }

  if (land) {
    for (const polygon of land) {
      context.beginPath()
      path({
        type: "Polygon",
        coordinates: [polygon.outer, ...polygon.holes],
      })
      context.fillStyle = polygonIsIce(polygon) ? EARTH_ICE : EARTH_LAND
      context.globalAlpha = showFills ? 0.55 : 1
      context.fill()
    }
    context.globalAlpha = 1
  }

  return canvas
}

export function PlateCanvas({
  showFills = true,
  showNames = false,
  showBoundaries = true,
  showEarthquakes = false,
  showVolcanoes = false,
  foundPlates = [],
  highlightPlate = null,
  foundBoundaries = [],
  highlightBoundary = null,
  canvasCursor = "auto",
  focusPoint = null,
  pins = [],
  onPick,
}: PlateCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const { land, error: landError } = useLand()
  const { data, error: plateError } = usePlateData()
  const [legendKinds, setLegendKinds] = useState(showBoundaries)
  const propsRef = useRef({
    land,
    data,
    showFills,
    showNames,
    showBoundaries,
    showEarthquakes,
    showVolcanoes,
    foundPlates,
    highlightPlate,
    foundBoundaries,
    highlightBoundary,
    canvasCursor,
    focusPoint,
    pins,
    onPick,
  })
  propsRef.current = {
    land,
    data,
    showFills,
    showNames,
    showBoundaries,
    showEarthquakes,
    showVolcanoes,
    foundPlates,
    highlightPlate,
    foundBoundaries,
    highlightBoundary,
    canvasCursor,
    focusPoint,
    pins,
    onPick,
  }

  useEffect(() => {
    setLegendKinds(showBoundaries)
  }, [showBoundaries])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color("#07141f")

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(0, 0.15, 2.55)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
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
    controls.enableDamping = true
    controls.minDistance = GLOBE_ORBIT_MIN_DISTANCE
    controls.maxDistance = GLOBE_ORBIT_MAX_DISTANCE

    const ambient = new THREE.AmbientLight(0xffffff, 0.9)
    const sun = new THREE.DirectionalLight(0xffffff, 0.7)
    sun.position.set(4, 2, 3)
    scene.add(ambient, sun)

    const earthMaterial = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      shininess: 12,
    })
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 48),
      earthMaterial
    )
    scene.add(earth)

    const overlay = new THREE.Group()
    scene.add(overlay)

    const labelObjects: CSS2DObject[] = []
    let plateTexture: THREE.CanvasTexture | null = null
    let builtKey = ""

    const clearOverlay = () => {
      for (const label of labelObjects) {
        label.parent?.remove(label)
      }
      labelObjects.length = 0
      while (overlay.children.length > 0) {
        const child = overlay.children[0]!
        overlay.remove(child)
        disposeObject(child)
      }
    }

    const rebuild = () => {
      const current = propsRef.current
      if (!current.data) return
      const key = [
        current.land?.length ?? 0,
        current.data.plates.length,
        current.showFills ? 1 : 0,
        current.showNames ? 1 : 0,
        current.showBoundaries ? 1 : 0,
        current.showEarthquakes ? 1 : 0,
        current.showVolcanoes ? 1 : 0,
        current.foundPlates.join(","),
        current.highlightPlate ?? "",
        current.foundBoundaries.join(","),
        current.highlightBoundary ?? "",
        current.pins.map((pin) => `${pin.kind}:${pin.lat},${pin.lon}`).join(),
      ].join("|")
      if (key === builtKey) return
      builtKey = key
      clearOverlay()

      const canvas = paintPlateTexture(
        current.data.plates,
        current.land,
        current.showFills,
        current.foundPlates,
        current.highlightPlate
      )
      plateTexture?.dispose()
      plateTexture = new THREE.CanvasTexture(canvas)
      plateTexture.colorSpace = THREE.SRGBColorSpace
      plateTexture.anisotropy = 4
      plateTexture.needsUpdate = true
      earthMaterial.map = plateTexture
      earthMaterial.needsUpdate = true

      if (current.land) {
        for (const polygon of current.land) {
          overlay.add(landOutline(polygon))
        }
      }

      if (current.showBoundaries) {
        const found = new Set(current.foundBoundaries)
        for (const kind of BOUNDARY_KINDS) {
          const active = found.has(kind) || current.highlightBoundary === kind
          for (const line of current.data.boundaries[kind]) {
            for (const part of splitAtAntimeridian(line)) {
              overlay.add(
                thickLineFromLatLon(part, {
                  // Found lines get thicker but keep their kind's color.
                  color: BOUNDARY_COLORS[kind],
                  linewidth: active ? 3.4 : 2.2,
                  radius: BOUNDARY_RADIUS,
                  resolution: {
                    width: mount.clientWidth || 1,
                    height: mount.clientHeight || 1,
                  },
                })
              )
            }
          }
        }
      }

      if (current.showEarthquakes) {
        const positions = current.data.earthquakes.flatMap(([lon, lat]) => {
          const xyz = latLonToXyz(lat, lon, QUAKE_RADIUS)
          return [xyz.x, xyz.y, xyz.z]
        })
        const geometry = new THREE.BufferGeometry()
        geometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(positions, 3)
        )
        overlay.add(
          new THREE.Points(
            geometry,
            new THREE.PointsMaterial({
              color: 0xfb7185,
              size: 0.018,
              sizeAttenuation: true,
            })
          )
        )
      }

      if (current.showNames) {
        const found = new Set(current.foundPlates)
        for (const plate of current.data.plates) {
          if (
            !MAJOR_PLATES.has(plate.id) &&
            current.highlightPlate !== plate.id
          ) {
            continue
          }
          const active =
            found.has(plate.id) || current.highlightPlate === plate.id
          const center = plateCenter(plate)
          const label = new CSS2DObject(makeLabel(plate.name, active))
          const xyz = latLonToXyz(center.lat, center.lon, 1.06)
          label.position.set(xyz.x, xyz.y, xyz.z)
          overlay.add(label)
          labelObjects.push(label)
        }
      }

      if (current.showVolcanoes) {
        for (const volcano of VOLCANOES) {
          const mark = new CSS2DObject(makeVolcanoMark())
          const xyz = latLonToXyz(volcano.lat, volcano.lon, 1.03)
          mark.position.set(xyz.x, xyz.y, xyz.z)
          overlay.add(mark)
          labelObjects.push(mark)
        }
      }

      for (const pin of current.pins) {
        const marker = new CSS2DObject(makeBoundaryPin(pin.kind))
        const xyz = latLonToXyz(pin.lat, pin.lon, BOUNDARY_RADIUS)
        marker.position.set(xyz.x, xyz.y, xyz.z)
        marker.center.set(0.5, 1)
        overlay.add(marker)
        labelObjects.push(marker)
      }
    }

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let dragged = false
    let pointerDown = { x: 0, y: 0 }

    const pickPoint = (event: PointerEvent): LatLon | null => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObject(earth)[0]
      if (!hit) return null
      return xyzToLatLon(hit.point.x, hit.point.y, hit.point.z)
    }

    const handlePointerDown = (event: PointerEvent) => {
      dragged = false
      pointerDown = { x: event.clientX, y: event.clientY }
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
      renderer.domElement.style.cursor = dragged
        ? "grabbing"
        : propsRef.current.canvasCursor
    }
    const handlePointerUp = (event: PointerEvent) => {
      const wasDrag = dragged
      dragged = false
      renderer.domElement.style.cursor = propsRef.current.canvasCursor
      if (wasDrag || !propsRef.current.onPick) return
      const point = pickPoint(event)
      if (!point) return
      propsRef.current.onPick(point)
    }

    renderer.domElement.addEventListener("pointerdown", handlePointerDown)
    renderer.domElement.addEventListener("pointermove", handlePointerMove)
    renderer.domElement.addEventListener("pointerup", handlePointerUp)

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

    let lastFocusKey = ""
    let frame = 0

    const animate = () => {
      frame = requestAnimationFrame(animate)
      rebuild()
      const current = propsRef.current
      const focus = current.focusPoint
      const focusKey = focus ? `${focus.lat},${focus.lon}` : ""
      if (focusKey !== lastFocusKey) {
        lastFocusKey = focusKey
        if (focus) {
          const distance = globeFitDistance(
            (mount.clientWidth || 1) / (mount.clientHeight || 1)
          )
          const xyz = latLonToXyz(focus.lat, focus.lon, distance)
          camera.position.set(xyz.x, xyz.y, xyz.z)
        }
      }
      controls.update()
      renderer.render(scene, camera)
      labelRenderer.render(scene, camera)
      for (const label of labelObjects) {
        const world = new THREE.Vector3()
        label.getWorldPosition(world)
        label.element.style.visibility = pinFacesCamera(world, camera.position)
          ? "visible"
          : "hidden"
      }
    }
    animate()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown)
      renderer.domElement.removeEventListener("pointermove", handlePointerMove)
      renderer.domElement.removeEventListener("pointerup", handlePointerUp)
      clearOverlay()
      plateTexture?.dispose()
      earth.geometry.dispose()
      earthMaterial.dispose()
      controls.dispose()
      renderer.dispose()
      mount.replaceChildren()
    }
  }, [])

  const message = plateError ?? landError

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="h-full w-full" />
      {legendKinds ? (
        <ul className="pointer-events-none absolute top-3 left-3 z-10 space-y-1 rounded-lg bg-black/55 px-2 py-1.5 text-xs text-white">
          {BOUNDARY_KINDS.map((kind) => (
            <li key={kind} className="flex items-center gap-2">
              <span
                className="inline-block h-1.5 w-5 rounded-full"
                style={{ background: BOUNDARY_COLORS[kind] }}
              />
              {BOUNDARY_LABELS[kind]}
            </li>
          ))}
        </ul>
      ) : null}
      {showEarthquakes ? (
        <p className="pointer-events-none absolute top-3 right-3 z-10 max-w-[14rem] rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
          Pink dots are large earthquakes from 2000 to 2025.
        </p>
      ) : null}
      {showVolcanoes ? (
        <p className="pointer-events-none absolute top-3 right-3 z-10 max-w-[14rem] rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
          Triangles mark well-known volcanoes.
        </p>
      ) : null}
      {!data && !message ? (
        <p className="absolute inset-0 z-10 flex items-center justify-center bg-[#07141f]/80 p-6 text-white">
          Loading Earth...
        </p>
      ) : null}
      {message ? (
        <p className="absolute inset-x-0 top-12 z-10 p-4 text-center text-sm text-white">
          {message}
        </p>
      ) : null}
    </div>
  )
}
