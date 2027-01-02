import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import {
  CSS2DObject,
  CSS2DRenderer,
} from "three/addons/renderers/CSS2DRenderer.js"

import { WebGLUnavailable } from "@/components/earth/webgl-unavailable"
import { useLand } from "@/hooks/use-land"
import type { CountryFeature } from "@/lib/earth/countries"
import {
  CONTINENT_FILL,
  DISPLAYED_CONTINENT_FILL,
  EARTH_COAST,
  EARTH_ICE,
  EARTH_ICE_COAST,
  EARTH_LAND,
  EARTH_OCEAN,
} from "@/lib/earth/earth-style"
import {
  GLOBE_ORBIT_MAX_DISTANCE,
  GLOBE_ORBIT_MIN_DISTANCE,
  globeFitDistance,
  latLonToXyz,
  type LatLon,
} from "@/lib/earth/geo-math"
import {
  disposeObject,
  landFill,
  lineSegmentsFromPositions,
} from "@/lib/earth/globe-geometry"
import {
  pointInPolygons,
  polygonIsIce,
  type LandPolygon,
  type LonLat,
} from "@/lib/earth/land"
import {
  coastlineEdges,
  largestPolygon,
  ringCentroid,
} from "@/lib/earth/landmass"
import {
  clampDriftAge,
  DRIFT_MAX_AGE_MA,
  driftLonLat,
  formatDriftAge,
  pieceSceneQuatAt,
} from "@/lib/earth/pangaea/drift"
import { FOSSIL_CLUES, type FossilId } from "@/lib/earth/pangaea/fossils"
import { createWebGLRenderer, releaseWebGLRenderer } from "@/lib/earth/webgl"
import {
  isUralSeam,
  pangaeaPieces,
  type PangaeaPiece,
  type PangaeaPieceId,
} from "@/lib/earth/pangaea/pieces"

export type DriftCanvasProps = {
  countries: CountryFeature[]
  ageMa: number
  showLabels?: boolean
  fossils?: FossilId[] | null
  foundPieces?: PangaeaPieceId[]
  highlightPiece?: PangaeaPieceId | null
  showSlider?: boolean
  canvasCursor?: "auto" | "pointer"
  focusPoint?: LatLon | null
  onPick?: (pieceId: PangaeaPieceId | null) => void
}

const PIECE_FILL: Record<PangaeaPieceId, string> = {
  "north-america": CONTINENT_FILL["north-america"],
  greenland: "#7DD3FC",
  "south-america": "#38BDF8",
  africa: CONTINENT_FILL.africa,
  eurasia: DISPLAYED_CONTINENT_FILL.eurasia,
  india: "#F97316",
  antarctica: CONTINENT_FILL.antarctica,
  australia: CONTINENT_FILL.australia,
}

const FOSSIL_COLOR: Record<FossilId, string> = {
  glossopteris: "#FDE047",
  mesosaurus: "#FB7185",
  lystrosaurus: "#C4B5FD",
  cynognathus: "#67E8F9",
}

const FOUND_FILL = "#F0E442"
const PIECE_OUTLINE_RADIUS = 1.012
const AGE_EASE = 0.08

function pieceCenter(piece: PangaeaPiece): LatLon {
  const largest = largestPolygon(piece.polygons)
  const [lon, lat] = ringCentroid(largest?.outer ?? [])
  return { lon, lat }
}

function polygonOverlapsPiece(
  polygon: LandPolygon,
  pieces: PangaeaPiece[]
): boolean {
  const samples = polygon.outer.filter((_, index) => index % 8 === 0)
  const [lon, lat] = ringCentroid(polygon.outer)
  samples.push([lon, lat])
  return samples.some(([sampleLon, sampleLat]) =>
    pieces.some((piece) =>
      pointInPolygons(piece.polygons, sampleLon, sampleLat)
    )
  )
}

function leftoverLand(
  land: LandPolygon[],
  pieces: PangaeaPiece[]
): LandPolygon[] {
  return land.filter((polygon) => !polygonOverlapsPiece(polygon, pieces))
}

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

function makeFossilMark(id: FossilId) {
  const element = document.createElement("div")
  element.title = id
  element.style.width = "10px"
  element.style.height = "10px"
  element.style.borderRadius = "999px"
  element.style.border = "1.5px solid #0f172a"
  element.style.background = FOSSIL_COLOR[id]
  element.style.boxShadow = "0 0 0 1px rgba(255,255,255,0.7)"
  return element
}

function outlinePositions(
  polygons: LandPolygon[],
  skipEdge?: (a: LonLat, b: LonLat) => boolean
): number[] {
  const positions: number[] = []
  for (const [start, end] of coastlineEdges(polygons, skipEdge)) {
    const from = latLonToXyz(start[1], start[0], PIECE_OUTLINE_RADIUS)
    const to = latLonToXyz(end[1], end[0], PIECE_OUTLINE_RADIUS)
    positions.push(from.x, from.y, from.z, to.x, to.y, to.z)
  }
  return positions
}

function pinFacesCamera(pin: THREE.Vector3, camera: THREE.Vector3) {
  const pinLength = pin.length() || 1
  const cameraLength = camera.length() || 1
  return pin.dot(camera) / (pinLength * cameraLength) > 0.08
}

export function DriftCanvas({
  countries,
  ageMa,
  showLabels = true,
  fossils = null,
  foundPieces = [],
  highlightPiece = null,
  showSlider = false,
  canvasCursor = "auto",
  focusPoint = null,
  onPick,
}: DriftCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const { land, error: landError } = useLand()
  const [sliderAge, setSliderAge] = useState(ageMa)
  const [shownAge, setShownAge] = useState(ageMa)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const propsRef = useRef({
    countries,
    land,
    ageMa,
    showLabels,
    fossils,
    foundPieces,
    highlightPiece,
    showSlider,
    canvasCursor,
    focusPoint,
    onPick,
    sliderAge,
  })
  propsRef.current = {
    countries,
    land,
    ageMa,
    showLabels,
    fossils,
    foundPieces,
    highlightPiece,
    showSlider,
    canvasCursor,
    focusPoint,
    onPick,
    sliderAge,
  }

  useEffect(() => {
    setSliderAge(ageMa)
  }, [ageMa, showSlider])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const scene = new THREE.Scene()
    scene.background = new THREE.Color("#07141f")

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(0, 0.15, 2.55)

    const renderer = createWebGLRenderer({ antialias: true })
    if (!renderer) {
      setWebglUnavailable(true)
      return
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
    controls.enableDamping = true
    controls.minDistance = GLOBE_ORBIT_MIN_DISTANCE
    controls.maxDistance = GLOBE_ORBIT_MAX_DISTANCE

    const ambient = new THREE.AmbientLight(0xffffff, 0.85)
    const sun = new THREE.DirectionalLight(0xffffff, 1.1)
    sun.position.set(4, 2, 3)
    scene.add(ambient, sun)

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 48),
      new THREE.MeshPhongMaterial({ color: EARTH_OCEAN, shininess: 18 })
    )
    scene.add(earth)

    const leftoverGroup = new THREE.Group()
    const pieceRoot = new THREE.Group()
    scene.add(leftoverGroup, pieceRoot)

    const pieceGroups = new Map<PangaeaPieceId, THREE.Group>()
    const pieceMeshes: THREE.Object3D[] = []
    const labelObjects: CSS2DObject[] = []

    const clearGroup = (group: THREE.Group) => {
      while (group.children.length > 0) {
        const child = group.children[0]!
        group.remove(child)
        disposeObject(child)
      }
    }

    let builtKey = ""
    const rebuild = () => {
      const current = propsRef.current
      const key = [
        current.countries.length,
        current.land?.length ?? 0,
        current.showLabels ? 1 : 0,
        (current.fossils ?? []).join(","),
        current.foundPieces.join(","),
        current.highlightPiece ?? "",
      ].join("|")
      if (key === builtKey && pieceGroups.size > 0) return
      builtKey = key

      for (const label of labelObjects) {
        label.parent?.remove(label)
      }
      labelObjects.length = 0
      pieceMeshes.length = 0
      pieceGroups.clear()
      clearGroup(pieceRoot)
      clearGroup(leftoverGroup)

      const pieces = pangaeaPieces(current.countries)
      if (current.land) {
        for (const polygon of leftoverLand(current.land, pieces)) {
          const ice = polygonIsIce(polygon)
          leftoverGroup.add(landFill(polygon, ice ? EARTH_ICE : EARTH_LAND))
        }
      }

      const found = new Set(current.foundPieces)
      for (const piece of pieces) {
        const group = new THREE.Group()
        group.userData.pieceId = piece.id
        const active =
          found.has(piece.id) || current.highlightPiece === piece.id
        const fill = active ? FOUND_FILL : PIECE_FILL[piece.id]
        for (const polygon of piece.polygons) {
          const meshGroup = landFill(polygon, fill)
          meshGroup.traverse((child) => {
            if (!(child instanceof THREE.Mesh)) return
            child.userData.pieceId = piece.id
            pieceMeshes.push(child)
          })
          group.add(meshGroup)
        }
        const positions = outlinePositions(
          piece.polygons,
          piece.id === "eurasia" ? isUralSeam : undefined
        )
        if (positions.length > 0) {
          const outline = lineSegmentsFromPositions(
            positions,
            new THREE.Color(
              piece.id === "antarctica" ? EARTH_ICE_COAST : EARTH_COAST
            ).getHex()
          )
          outline.userData.pieceId = piece.id
          group.add(outline)
        }
        if (current.showLabels) {
          const center = pieceCenter(piece)
          const label = new CSS2DObject(makeLabel(piece.label, active))
          const xyz = latLonToXyz(center.lat, center.lon, 1.06)
          label.position.set(xyz.x, xyz.y, xyz.z)
          group.add(label)
          labelObjects.push(label)
        }
        if (current.fossils) {
          for (const clue of FOSSIL_CLUES) {
            if (clue.pieceId !== piece.id) continue
            if (!current.fossils.includes(clue.id)) continue
            const mark = new CSS2DObject(makeFossilMark(clue.id))
            const xyz = latLonToXyz(clue.lat, clue.lon, 1.03)
            mark.position.set(xyz.x, xyz.y, xyz.z)
            group.add(mark)
            labelObjects.push(mark)
          }
        }
        pieceRoot.add(group)
        pieceGroups.set(piece.id, group)
      }
    }

    const applyAge = (age: number) => {
      leftoverGroup.visible = age < 0.6
      for (const [id, group] of pieceGroups) {
        const quat = pieceSceneQuatAt(id, age)
        group.quaternion.set(quat[0], quat[1], quat[2], quat[3])
      }
    }

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let dragged = false
    let pointerDown = { x: 0, y: 0 }

    const pickPiece = (event: PointerEvent): PangaeaPieceId | null => {
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(pieceMeshes, false)
      const hit = hits.find((item) => item.object.userData.pieceId)
      return (
        (hit?.object.userData.pieceId as PangaeaPieceId | undefined) ?? null
      )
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
      const pieceId = pickPiece(event)
      const earthHit = raycaster.intersectObject(earth)[0]
      if (!earthHit && !pieceId) return
      propsRef.current.onPick(pieceId)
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
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    let currentAge = propsRef.current.showSlider
      ? propsRef.current.sliderAge
      : propsRef.current.ageMa
    let lastFocusKey = ""
    let frame = 0
    let lastShown = -1

    const animate = () => {
      frame = requestAnimationFrame(animate)
      const current = propsRef.current
      rebuild()
      const targetAge = clampDriftAge(
        current.showSlider ? current.sliderAge : current.ageMa
      )
      if (reducedMotion.matches) {
        currentAge = targetAge
      } else {
        currentAge += (targetAge - currentAge) * AGE_EASE
        if (Math.abs(targetAge - currentAge) < 0.15) currentAge = targetAge
      }
      applyAge(currentAge)
      const rounded = Math.round(currentAge)
      if (rounded !== lastShown) {
        lastShown = rounded
        setShownAge(rounded)
      }

      const focus = current.focusPoint
      const focusKey = focus ? `${focus.lat},${focus.lon}` : ""
      if (focusKey !== lastFocusKey) {
        lastFocusKey = focusKey
        if (focus) {
          const distance = globeFitDistance(
            (mount.clientWidth || 1) / (mount.clientHeight || 1)
          )
          const moved =
            currentAge > 0.6
              ? (() => {
                  const pieceId = current.highlightPiece
                  if (!pieceId) return focus
                  const next = driftLonLat(
                    pieceId,
                    [focus.lon, focus.lat],
                    currentAge
                  )
                  return { lon: next[0], lat: next[1] }
                })()
              : focus
          const xyz = latLonToXyz(moved.lat, moved.lon, distance)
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
      clearGroup(pieceRoot)
      clearGroup(leftoverGroup)
      earth.geometry.dispose()
      ;(earth.material as THREE.Material).dispose()
      controls.dispose()
      releaseWebGLRenderer(renderer)
      mount.replaceChildren()
    }
  }, [])

  if (webglUnavailable) return <WebGLUnavailable />

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="h-full w-full" />
      <p className="pointer-events-none absolute top-3 left-3 z-10 rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
        {formatDriftAge(shownAge)}
      </p>
      <p className="pointer-events-none absolute top-3 right-3 z-10 max-w-[14rem] rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
        The drifting pieces are simplified.
        {shownAge < 1 ? " Small islands stay in place today." : ""}
      </p>
      {showSlider ? (
        <label className="absolute inset-x-4 bottom-3 z-10 mx-auto flex max-w-md flex-col gap-1 rounded-xl bg-black/60 px-3 py-2 text-xs text-white">
          Time machine
          <input
            type="range"
            min={0}
            max={DRIFT_MAX_AGE_MA}
            step={1}
            value={Math.round(sliderAge)}
            onChange={(event) => setSliderAge(Number(event.target.value))}
            className="w-full"
          />
        </label>
      ) : null}
      {landError ? (
        <p className="absolute inset-x-0 top-12 z-10 p-4 text-center text-sm text-white">
          {landError}
        </p>
      ) : null}
    </div>
  )
}
