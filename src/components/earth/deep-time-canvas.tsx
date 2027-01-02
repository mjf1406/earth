import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import {
  CSS2DObject,
  CSS2DRenderer,
} from "three/addons/renderers/CSS2DRenderer.js"

import { WebGLUnavailable } from "@/components/earth/webgl-unavailable"
import { EARTH_ICE, EARTH_LAND, EARTH_OCEAN } from "@/lib/earth/earth-style"
import {
  globeFitDistance,
  GLOBE_ORBIT_MAX_DISTANCE,
  GLOBE_ORBIT_MIN_DISTANCE,
} from "@/lib/earth/geo-math"
import {
  appendPolygonOutlinePositions,
  disposeObject,
  landFill,
  lineSegmentsFromPositions,
} from "@/lib/earth/globe-geometry"
import {
  fetchDeepTimeBase,
  fetchDeepTimeSnapshot,
  polygonVisible,
  preloadDeepTimeSnapshots,
  type DeepTimeBase,
  type DeepTimePolygon,
  type SnapshotLayers,
} from "@/lib/earth/deep-time/data"
import { formatDeepTimeAge, periodAt } from "@/lib/earth/deep-time/periods"
import { plateSceneQuatAt } from "@/lib/earth/deep-time/rotations"
import {
  crustOpacity,
  formatMapSpan,
  mapAt,
  mapFile,
  neighboringSnapshotFiles,
} from "@/lib/earth/deep-time/timeline"
import { createWebGLRenderer, releaseWebGLRenderer } from "@/lib/earth/webgl"

const CRUST_FILL = "#7d9a62"
const SEA_FILL = "#7dd3fc"
const MOUNTAIN_FILL = "#c4a574"
const COAST_LINE = 0xdbeafe

type LayerName = "crust" | "sea" | "land" | "mountain" | "ice" | "coast"

const LAYER_COLOR: Record<LayerName, string> = {
  crust: CRUST_FILL,
  sea: SEA_FILL,
  land: EARTH_LAND,
  mountain: MOUNTAIN_FILL,
  ice: EARTH_ICE,
  coast: EARTH_LAND,
}

const LAYER_RADIUS: Record<LayerName, number> = {
  crust: 1.002,
  sea: 1.004,
  land: 1.006,
  mountain: 1.008,
  ice: 1.01,
  coast: 1.006,
}

const LAYER_ORDER: Record<LayerName, number> = {
  crust: 1,
  sea: 2,
  land: 3,
  mountain: 4,
  ice: 5,
  coast: 3,
}

const AXIS_COLOR = 0xe2e8f0
const AXIS_RADIUS = 0.012
const AXIS_END = 1.22
const AXIS_LABEL_Y = 1.02

function makePoleLabel(text: string, offsetY: number) {
  const wrap = document.createElement("div")
  const element = document.createElement("div")
  element.textContent = text
  element.style.color = "white"
  element.style.fontSize = "12px"
  element.style.padding = "2px 6px"
  element.style.borderRadius = "999px"
  element.style.background = "rgba(15,23,42,0.75)"
  element.style.whiteSpace = "nowrap"
  element.style.transform = `translate(46px, ${offsetY}px)`
  wrap.appendChild(element)
  return wrap
}

function poleFacesCamera(pole: THREE.Vector3, camera: THREE.Vector3) {
  const poleLength = pole.length() || 1
  const cameraLength = camera.length() || 1
  return pole.dot(camera) / (poleLength * cameraLength) > -0.18
}

function makeAxisSegment(fromY: number, toY: number, throughGlobe: boolean) {
  const length = Math.abs(toY - fromY)
  const material = new THREE.MeshBasicMaterial({
    color: AXIS_COLOR,
    transparent: throughGlobe,
    opacity: throughGlobe ? 0.5 : 1,
    depthTest: !throughGlobe,
    depthWrite: !throughGlobe,
  })
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(AXIS_RADIUS, AXIS_RADIUS, length, 10),
    material
  )
  mesh.position.y = (fromY + toY) / 2
  if (throughGlobe) mesh.renderOrder = 8
  return mesh
}

function makePolarAxis() {
  const group = new THREE.Group()
  group.add(makeAxisSegment(-1, 1, true))
  group.add(makeAxisSegment(1, AXIS_END, false))
  group.add(makeAxisSegment(-AXIS_END, -1, false))

  const north = new CSS2DObject(makePoleLabel("North Pole", 10))
  north.position.set(0, AXIS_LABEL_Y, 0)
  north.center.set(0.5, 0)
  const south = new CSS2DObject(makePoleLabel("South Pole", -52))
  south.position.set(0, -AXIS_LABEL_Y, 0)
  south.center.set(0.5, 1)
  group.add(north, south)

  return { group, labels: [north, south] }
}

function mergeFill(
  polygons: DeepTimePolygon[],
  color: string,
  radius: number,
  renderOrder = 0
) {
  const positions: number[] = []
  for (const polygon of polygons) {
    const group = landFill(polygon, color, radius)
    group.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return
      const attribute = child.geometry.getAttribute("position")
      for (let index = 0; index < attribute.count; index += 1) {
        positions.push(
          attribute.getX(index),
          attribute.getY(index),
          attribute.getZ(index)
        )
      }
    })
    disposeObject(group)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  geometry.computeVertexNormals()
  const material = new THREE.MeshBasicMaterial({
    color,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
    depthWrite: false,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.renderOrder = renderOrder
  return mesh
}

function mergeOutline(polygons: DeepTimePolygon[], radius: number) {
  const positions: number[] = []
  for (const polygon of polygons) {
    appendPolygonOutlinePositions(polygon, radius, positions)
  }
  const lines = lineSegmentsFromPositions(positions, COAST_LINE)
  const material = lines.material as THREE.LineBasicMaterial
  material.transparent = true
  material.opacity = 0.35
  return lines
}

function groupByPlate(polygons: DeepTimePolygon[]) {
  const groups = new Map<number, DeepTimePolygon[]>()
  for (const polygon of polygons) {
    const list = groups.get(polygon.plate) ?? []
    list.push(polygon)
    groups.set(polygon.plate, list)
  }
  return groups
}

function setGroupOpacity(group: THREE.Object3D, opacity: number) {
  group.visible = opacity > 0.02
  group.traverse((child) => {
    if (
      !(child instanceof THREE.Mesh) &&
      !(child instanceof THREE.LineSegments)
    ) {
      return
    }
    const material = child.material
    if (Array.isArray(material)) return
    material.transparent = opacity < 1
    material.opacity = opacity
    material.depthWrite = opacity >= 1
  })
}

export function DeepTimeCanvas({ ageMa }: { ageMa: number }) {
  const mountRef = useRef<HTMLDivElement>(null)
  const ageRef = useRef(ageMa)
  ageRef.current = ageMa
  const [status, setStatus] = useState("Loading Earth...")
  const [error, setError] = useState<string | null>(null)
  const [caption, setCaption] = useState(formatDeepTimeAge(ageMa))
  const [mapCaption, setMapCaption] = useState("")
  const [note, setNote] = useState("")
  const [legend, setLegend] = useState({
    land: false,
    sea: false,
    mountain: false,
    ice: false,
  })
  const [webglUnavailable, setWebglUnavailable] = useState(false)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let cancelled = false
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

    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(1, 64, 48),
      new THREE.MeshPhongMaterial({ color: EARTH_OCEAN, shininess: 18 })
    )
    scene.add(earth)
    scene.add(new THREE.AmbientLight(0xffffff, 0.9))
    const sun = new THREE.DirectionalLight(0xffffff, 0.7)
    sun.position.set(4, 2, 3)
    scene.add(sun)

    const crustRoot = new THREE.Group()
    const coastLineRoot = new THREE.Group()
    const mapRoot = new THREE.Group()
    scene.add(crustRoot, coastLineRoot, mapRoot)

    const polarAxis = makePolarAxis()
    scene.add(polarAxis.group)

    const clearRoot = (root: THREE.Group) => {
      while (root.children.length > 0) {
        const child = root.children[0]!
        root.remove(child)
        disposeObject(child)
      }
    }

    const rebuildPlates = (
      root: THREE.Group,
      polygons: DeepTimePolygon[],
      layer: LayerName
    ) => {
      clearRoot(root)
      for (const [plate, items] of groupByPlate(polygons)) {
        const group = new THREE.Group()
        group.userData.plate = plate
        const mesh = mergeFill(
          items,
          LAYER_COLOR[layer],
          LAYER_RADIUS[layer],
          LAYER_ORDER[layer]
        )
        group.add(mesh)
        root.add(group)
      }
    }

    const rebuildOutlines = (
      root: THREE.Group,
      polygons: DeepTimePolygon[]
    ) => {
      clearRoot(root)
      for (const [plate, items] of groupByPlate(polygons)) {
        const group = new THREE.Group()
        group.userData.plate = plate
        group.add(mergeOutline(items, 1.013))
        root.add(group)
      }
    }

    const applyPlateRotations = (age: number) => {
      if (!base) return
      for (const root of [crustRoot, coastLineRoot, mapRoot]) {
        for (const child of root.children) {
          const plate = Number(child.userData.plate)
          const quat = plateSceneQuatAt(base.rotations, plate, age)
          child.quaternion.set(quat[0], quat[1], quat[2], quat[3])
        }
      }
    }

    let base: DeepTimeBase | null = null
    const snapshots = new Map<string, SnapshotLayers>()
    let crustKey = ""
    let mapKey = ""
    let overlayKey = ""

    const addLayer = (
      root: THREE.Group,
      polygons: DeepTimePolygon[],
      layer: LayerName
    ) => {
      for (const [plate, items] of groupByPlate(polygons)) {
        const group = new THREE.Group()
        group.userData.plate = plate
        group.add(
          mergeFill(
            items,
            LAYER_COLOR[layer],
            LAYER_RADIUS[layer],
            LAYER_ORDER[layer]
          )
        )
        root.add(group)
      }
    }

    const rebuildAgeMeshes = (age: number) => {
      if (!base) return
      const nextCrustKey = String(Math.round(age))
      if (nextCrustKey !== crustKey) {
        crustKey = nextCrustKey
        rebuildPlates(
          crustRoot,
          base.crust.filter((polygon) => polygonVisible(polygon, age)),
          "crust"
        )
        rebuildOutlines(
          coastLineRoot,
          base.coasts.filter((polygon) => polygonVisible(polygon, age))
        )
      }

      const selection = mapAt(age, base.manifest.snapshots)
      const file = mapFile(selection)
      const layers = file ? snapshots.get(file) : undefined
      const nextMapKey = !file
        ? "crust-only"
        : layers
          ? file
          : `loading:${file}`
      if (nextMapKey !== mapKey) {
        if (file && !layers) {
          clearRoot(mapRoot)
          mapKey = nextMapKey
          preloadDeepTimeSnapshots(
            neighboringSnapshotFiles(age, base.manifest.snapshots)
          )
          void fetchDeepTimeSnapshot(file)
            .then((loaded) => {
              if (cancelled) return
              snapshots.set(file, loaded)
              mapKey = ""
            })
            .catch(() => undefined)
        } else {
          mapKey = nextMapKey
          clearRoot(mapRoot)
          if (layers) {
            // Published draw order, bottom to top: sea, land, mountains, ice.
            addLayer(mapRoot, layers.sm, "sea")
            addLayer(mapRoot, layers.lm, "land")
            addLayer(mapRoot, layers.m, "mountain")
            addLayer(mapRoot, layers.i, "ice")
          }
        }
      }

      const period = periodAt(age)
      const waiting = Boolean(file && !layers)
      const nextOverlay = `${selection.kind}:${file ?? ""}:${waiting ? 1 : 0}:${period.id}:${formatDeepTimeAge(age)}`
      if (nextOverlay !== overlayKey) {
        overlayKey = nextOverlay
        setCaption(`${formatDeepTimeAge(age)} · ${period.name}`)
        if (waiting) {
          setMapCaption("Loading map")
          setNote("")
          setLegend({ land: false, sea: false, mountain: false, ice: false })
        } else if (selection.kind === "crust-only") {
          setMapCaption("")
          setNote(
            period.mapNote ??
              "Crust only. This globe has no land, sea, or ice map this far back."
          )
          setLegend({ land: false, sea: false, mountain: false, ice: false })
        } else if (layers) {
          const start =
            selection.kind === "present-day"
              ? selection.start
              : selection.snapshot.start
          const end =
            selection.kind === "present-day"
              ? selection.end
              : selection.snapshot.end
          setMapCaption(formatMapSpan(start, end))
          setNote(
            selection.kind === "present-day" && age >= 0.05
              ? "Today's ice is shown. Ice sheets grew and shrank many times during this period."
              : ""
          )
          setLegend({
            land: layers.lm.length > 0,
            sea: layers.sm.length > 0,
            mountain: layers.m.length > 0,
            ice: layers.i.length > 0,
          })
        }
      }
    }

    const resize = () => {
      const width = mount.clientWidth || 1
      const height = mount.clientHeight || 1
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      labelRenderer.setSize(width, height)
      const fit = globeFitDistance(width / height)
      if (camera.position.length() < fit) camera.position.setLength(fit)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    let frame = 0
    const animate = () => {
      frame = requestAnimationFrame(animate)
      const age = ageRef.current
      if (base) {
        rebuildAgeMeshes(age)
        const selection = mapAt(age, base.manifest.snapshots)
        const file = mapFile(selection)
        const ready = !file || snapshots.has(file)
        setGroupOpacity(crustRoot, ready ? crustOpacity(selection) : 1)
        setGroupOpacity(coastLineRoot, 0.4)
        setGroupOpacity(mapRoot, ready && file ? 1 : 0)
        applyPlateRotations(age)
      }
      controls.update()
      renderer.render(scene, camera)
      labelRenderer.render(scene, camera)
      for (const label of polarAxis.labels) {
        label.element.style.visibility = poleFacesCamera(
          label.position,
          camera.position
        )
          ? "visible"
          : "hidden"
      }
    }
    animate()

    void fetchDeepTimeBase()
      .then((loaded) => {
        if (cancelled) return
        base = loaded
        setStatus("")
        preloadDeepTimeSnapshots(
          neighboringSnapshotFiles(ageRef.current, loaded.manifest.snapshots)
        )
      })
      .catch((caught: unknown) => {
        if (cancelled) return
        setError(
          caught instanceof Error
            ? caught.message
            : "Could not load the deep-time Earth."
        )
        setStatus("")
      })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      clearRoot(crustRoot)
      clearRoot(coastLineRoot)
      clearRoot(mapRoot)
      scene.remove(polarAxis.group)
      disposeObject(polarAxis.group)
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
      <div ref={mountRef} className="relative h-full w-full" />
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex max-w-[min(18rem,100%)] flex-col gap-1 sm:max-w-[min(18rem,calc(100%-15rem))]">
          <p className="rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
            {caption}
          </p>
          {mapCaption ? (
            <p className="rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
              {mapCaption}
            </p>
          ) : null}
          {note ? (
            <p className="rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
              {note}
            </p>
          ) : null}
        </div>
        <div className="max-w-[14rem] self-start rounded-lg bg-black/55 px-2 py-1 text-xs text-white sm:self-auto">
          <p>
            <span className="mr-1 inline-block size-2 rounded-full bg-[#7d9a62]" />
            Crust
          </p>
          {legend.land ? (
            <p>
              <span className="mr-1 inline-block size-2 rounded-full bg-[#2fbf2a]" />
              Land
            </p>
          ) : null}
          {legend.sea ? (
            <p>
              <span className="mr-1 inline-block size-2 rounded-full bg-[#7dd3fc]" />
              Shallow sea
            </p>
          ) : null}
          {legend.mountain ? (
            <p>
              <span className="mr-1 inline-block size-2 rounded-full bg-[#c4a574]" />
              Mountains
            </p>
          ) : null}
          {legend.ice ? (
            <p>
              <span className="mr-1 inline-block size-2 rounded-full bg-[#d6fcfd]" />
              Ice
            </p>
          ) : null}
          <p>
            <span className="mr-1 inline-block h-0.5 w-3 bg-[#dbeafe]" />
            Today's coastlines, for reference
          </p>
        </div>
      </div>
      {status ? (
        <p className="absolute inset-x-0 top-12 z-10 p-4 text-center text-sm text-white">
          {status}
        </p>
      ) : null}
      {error ? (
        <p className="absolute inset-x-0 top-12 z-10 p-4 text-center text-sm text-white">
          {error}
        </p>
      ) : null}
    </div>
  )
}
