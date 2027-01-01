import { useEffect, useRef, useState } from "react"
import * as THREE from "three"

import { Button } from "@/components/ui/button"
import { useCountries } from "@/hooks/use-countries"
import { useLand } from "@/hooks/use-land"
import type { CountryFeature } from "@/lib/earth/countries"
import {
  drawEarthTexture,
  type MapCircle,
  type MapHighlight,
} from "@/lib/earth/draw-map"
import { EARTH_OCEAN } from "@/lib/earth/earth-style"
import {
  latLonToXyz,
  type ContinentId,
  type LatLon,
} from "@/lib/earth/geo-math"
import type { LandPolygon } from "@/lib/earth/land"
import {
  MERCATOR_MAX_LAT,
  MORPH_STRIP_COUNT,
  latLonFromUv,
  morphAtmosphere,
  morphCutTrace,
  morphFraming,
  morphPoint,
  morphShowsCuts,
  morphShowsTube,
  morphStageCaption,
  morphTubeUnroll,
  stripLonRange,
  type MorphKind,
} from "@/lib/earth/map-morph"

const PLAY_MS = 7800
const FOLD_MS = 1600
const LON_SEGMENTS = 10
const LAT_SEGMENTS = 48
const TEXTURE_WIDTH = 2048

export type MapMorphCanvasProps = {
  kind: MorphKind
  playKey: number
  circles?: MapCircle[]
  highlights?: MapHighlight[]
  highlightContinents?: Array<{ id: ContinentId; fill: string }>
  showReferenceLines?: boolean
  autoRotate?: boolean
  canvasCursor?: "auto" | "pointer"
  onPick?: (point: LatLon) => void
}

type StripMesh = THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>

function textureHeight(kind: MorphKind) {
  const { min, max } = latRange(kind)
  return Math.round((TEXTURE_WIDTH * (max - min)) / 360)
}

function latRange(kind: MorphKind) {
  if (kind === "mercator") {
    return { min: -MERCATOR_MAX_LAT, max: MERCATOR_MAX_LAT }
  }
  return { min: -90, max: 90 }
}

function makeStripGeometry(strip: number, kind: MorphKind) {
  const { west, east } = stripLonRange(strip)
  const { min: latMin, max: latMax } = latRange(kind)
  const cols = LON_SEGMENTS + 1
  const rows = LAT_SEGMENTS + 1
  const positions = new Float32Array(cols * rows * 3)
  const uvs = new Float32Array(cols * rows * 2)
  const latLon = new Float32Array(cols * rows * 2)
  const indices: number[] = []

  for (let row = 0; row < rows; row += 1) {
    const lat = latMax - (row / LAT_SEGMENTS) * (latMax - latMin)
    for (let col = 0; col < cols; col += 1) {
      const lon = west + (col / LON_SEGMENTS) * (east - west)
      const index = row * cols + col
      const point = morphPoint(kind, lat, lon, 0, strip)
      positions[index * 3] = point.x
      positions[index * 3 + 1] = point.y
      positions[index * 3 + 2] = point.z
      uvs[index * 2] = (lon + 180) / 360
      uvs[index * 2 + 1] = (lat - latMin) / (latMax - latMin)
      latLon[index * 2] = lat
      latLon[index * 2 + 1] = lon
    }
  }

  for (let row = 0; row < LAT_SEGMENTS; row += 1) {
    for (let col = 0; col < LON_SEGMENTS; col += 1) {
      const a = row * cols + col
      const b = a + 1
      const c = a + cols
      const d = c + 1
      indices.push(a, c, b, b, c, d)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.userData.latLon = latLon
  geometry.userData.strip = strip
  geometry.userData.cols = cols
  geometry.userData.rows = rows
  return geometry
}

function updateStripGeometry(
  geometry: THREE.BufferGeometry,
  kind: MorphKind,
  t: number
) {
  const positions = geometry.getAttribute("position")
  const latLon = geometry.userData.latLon as Float32Array
  const strip = geometry.userData.strip as number
  for (let index = 0; index < positions.count; index += 1) {
    const lat = latLon[index * 2]!
    const lon = latLon[index * 2 + 1]!
    const point = morphPoint(kind, lat, lon, t, strip)
    positions.setXYZ(index, point.x, point.y, point.z)
  }
  positions.needsUpdate = true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  geometry.computeBoundingBox()
}

function makeStars() {
  const count = 700
  const positions = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    const radius = 18 + Math.random() * 22
    const theta = Math.random() * Math.PI * 2
    const phi = Math.acos(2 * Math.random() - 1)
    positions[index * 3] = radius * Math.sin(phi) * Math.cos(theta)
    positions[index * 3 + 1] = radius * Math.cos(phi)
    positions[index * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  const material = new THREE.PointsMaterial({
    color: 0xdbeafe,
    size: 0.045,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  })
  return new THREE.Points(geometry, material)
}

function makeAtmosphere() {
  const geometry = new THREE.SphereGeometry(1.045, 48, 32)
  const material = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.16,
    side: THREE.BackSide,
    depthWrite: false,
  })
  return new THREE.Mesh(geometry, material)
}

function makeTube() {
  const geometry = new THREE.CylinderGeometry(1.03, 1.03, 2.15, 64, 1, true)
  const material = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  return new THREE.Mesh(geometry, material)
}

function makeCutLines() {
  const group = new THREE.Group()
  for (let strip = 0; strip < MORPH_STRIP_COUNT; strip += 1) {
    const lon = stripLonRange(strip).west
    const points: THREE.Vector3[] = []
    for (let lat = -90; lat <= 90; lat += 3) {
      const point = latLonToXyz(lat, lon, 1.012)
      points.push(new THREE.Vector3(point.x, point.y, point.z))
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points)
    const material = new THREE.LineBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.95,
    })
    const line = new THREE.Line(geometry, material)
    line.userData.fullCount = points.length
    group.add(line)
  }
  return group
}

function paintTexture(
  kind: MorphKind,
  land: LandPolygon[],
  lakes: LandPolygon[],
  countries: CountryFeature[] | null,
  circles: MapCircle[],
  highlights: MapHighlight[],
  highlightContinents: Array<{ id: ContinentId; fill: string }>,
  showReferenceLines: boolean
) {
  const canvas = document.createElement("canvas")
  canvas.width = TEXTURE_WIDTH
  canvas.height = textureHeight(kind)
  drawEarthTexture(canvas, land, lakes, kind, {
    countries,
    circles,
    highlights,
    highlightContinents,
    showEquator: showReferenceLines,
    showPrimeMeridian: showReferenceLines,
  })
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

export function MapMorphCanvas({
  kind,
  playKey,
  circles = [],
  highlights = [],
  highlightContinents = [],
  showReferenceLines = false,
  autoRotate = false,
  canvasCursor = "auto",
  onPick,
}: MapMorphCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const { land, lakes, error: landError } = useLand()
  const { countries } = useCountries()
  const [caption, setCaption] = useState("The globe")
  const [progress, setProgress] = useState(kind === "globe" ? 0 : 1)
  const [ready, setReady] = useState(false)
  const propsRef = useRef({
    kind,
    playKey,
    circles,
    highlights,
    highlightContinents,
    showReferenceLines,
    autoRotate,
    canvasCursor,
    onPick,
    land,
    lakes,
    countries,
  })
  propsRef.current = {
    kind,
    playKey,
    circles,
    highlights,
    highlightContinents,
    showReferenceLines,
    autoRotate,
    canvasCursor,
    onPick,
    land,
    lakes,
    countries,
  }
  const controlRef = useRef({
    replay: 0,
    scrub: null as number | null,
    playing: true,
  })

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color("#07141f")
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 80)
    camera.position.set(0, 0.2, 3.2)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.domElement.style.display = "block"
    renderer.domElement.style.width = "100%"
    renderer.domElement.style.height = "100%"
    mount.appendChild(renderer.domElement)

    const earth = new THREE.Group()
    scene.add(earth)
    const stars = makeStars()
    scene.add(stars)
    const atmosphere = makeAtmosphere()
    earth.add(atmosphere)
    const tube = makeTube()
    earth.add(tube)
    const cuts = makeCutLines()
    earth.add(cuts)

    const strips: StripMesh[] = []
    let currentKind: MorphKind = propsRef.current.kind
    let texture: THREE.CanvasTexture | null = null
    let t = currentKind === "globe" ? 0 : 1
    let playFrom = t
    let playTo = t
    let playStarted = 0
    let playDuration = PLAY_MS
    let lastPlayKey = -1
    let lastKind = currentKind
    let folding = false
    let pendingKind: MorphKind | null = null
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

    const material = new THREE.MeshBasicMaterial({
      color: EARTH_OCEAN,
      side: THREE.DoubleSide,
    })

    const rebuildStrips = (kindNow: MorphKind) => {
      for (const strip of strips) {
        earth.remove(strip)
        strip.geometry.dispose()
      }
      strips.length = 0
      for (let strip = 0; strip < MORPH_STRIP_COUNT; strip += 1) {
        const geometry = makeStripGeometry(strip, kindNow)
        const mesh = new THREE.Mesh(geometry, material)
        mesh.userData.strip = strip
        earth.add(mesh)
        strips.push(mesh)
      }
    }

    const applyTexture = () => {
      const current = propsRef.current
      if (!current.land) return
      texture?.dispose()
      texture = paintTexture(
        currentKind,
        current.land,
        current.lakes ?? [],
        current.countries,
        current.circles,
        current.highlights,
        current.highlightContinents,
        current.showReferenceLines
      )
      material.map = texture
      material.color.set("#ffffff")
      material.needsUpdate = true
      setReady(true)
    }

    rebuildStrips(currentKind)

    const resize = () => {
      const width = mount.clientWidth || 1
      const height = mount.clientHeight || 1
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)

    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let dragged = false
    let pointerDown = { x: 0, y: 0 }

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
      const wasDragged = dragged
      dragged = false
      renderer.domElement.style.cursor = propsRef.current.canvasCursor
      if (wasDragged || !propsRef.current.onPick) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(strips, false)
      const hit = hits[0]
      if (!hit?.uv) return
      propsRef.current.onPick(latLonFromUv(currentKind, hit.uv.x, hit.uv.y))
    }

    renderer.domElement.addEventListener("pointerdown", handlePointerDown)
    renderer.domElement.addEventListener("pointermove", handlePointerMove)
    renderer.domElement.addEventListener("pointerup", handlePointerUp)

    const startPlay = (from: number, to: number, duration: number) => {
      playFrom = from
      playTo = to
      playDuration = duration
      playStarted = performance.now()
      controlRef.current.playing = true
    }

    const jumpTo = (value: number) => {
      t = value
      playFrom = value
      playTo = value
      controlRef.current.playing = false
    }

    let frame = 0
    let lastTextureKey = ""
    let lastCaption = ""
    let lastProgress = -1
    const animate = () => {
      frame = requestAnimationFrame(animate)
      const current = propsRef.current
      const textureKey = [
        currentKind,
        current.land?.length ?? 0,
        current.lakes?.length ?? 0,
        current.countries?.length ?? 0,
        current.showReferenceLines ? 1 : 0,
        current.circles
          .map((circle) => `${circle.lat}:${circle.lon}:${circle.radiusDeg}`)
          .join(","),
        current.highlights
          .map((highlight) => `${highlight.name}:${highlight.fill}`)
          .join(","),
        current.highlightContinents
          .map((highlight) => `${highlight.id}:${highlight.fill}`)
          .join(","),
      ].join("|")
      if (current.land && textureKey !== lastTextureKey) {
        lastTextureKey = textureKey
        applyTexture()
      }

      if (controlRef.current.replay > 0) {
        controlRef.current.replay = 0
        folding = false
        pendingKind = null
        if (currentKind === "globe") {
          jumpTo(0)
        } else if (reducedMotion.matches) {
          jumpTo(1)
        } else {
          startPlay(0, 1, PLAY_MS)
        }
      }

      if (current.playKey !== lastPlayKey || current.kind !== lastKind) {
        lastPlayKey = current.playKey
        lastKind = current.kind
        controlRef.current.scrub = null
        if (
          current.kind !== currentKind &&
          t > 0.02 &&
          !reducedMotion.matches
        ) {
          folding = true
          pendingKind = current.kind
          startPlay(t, 0, FOLD_MS)
        } else {
          currentKind = current.kind
          rebuildStrips(currentKind)
          lastTextureKey = ""
          if (currentKind === "globe") {
            jumpTo(0)
          } else if (reducedMotion.matches) {
            jumpTo(1)
          } else {
            startPlay(0, 1, PLAY_MS)
          }
        }
      }

      if (controlRef.current.scrub != null) {
        t = controlRef.current.scrub
        controlRef.current.playing = false
      } else if (controlRef.current.playing) {
        const elapsed = performance.now() - playStarted
        const u = Math.min(1, elapsed / playDuration)
        const eased = u * u * (3 - 2 * u)
        t = playFrom + (playTo - playFrom) * eased
        if (u >= 1) {
          t = playTo
          controlRef.current.playing = false
          if (folding && pendingKind) {
            folding = false
            currentKind = pendingKind
            pendingKind = null
            rebuildStrips(currentKind)
            lastTextureKey = ""
            if (currentKind === "globe") {
              jumpTo(0)
            } else if (reducedMotion.matches) {
              jumpTo(1)
            } else {
              startPlay(0, 1, PLAY_MS)
            }
          }
        }
      }

      for (const strip of strips) {
        updateStripGeometry(strip.geometry, currentKind, t)
      }

      const atmosphereOpacity = morphAtmosphere(currentKind, t)
      atmosphere.visible = atmosphereOpacity > 0.02
      atmosphere.material.opacity = 0.16 * atmosphereOpacity

      const showTube = morphShowsTube(currentKind, t)
      tube.visible = showTube
      if (showTube) {
        const unroll = morphTubeUnroll(t)
        tube.material.opacity = 0.22 * (1 - unroll)
        tube.scale.set(1 + unroll * 0.8, 1, 1 + unroll * 0.15)
      }

      const showCuts = morphShowsCuts(currentKind, t)
      cuts.visible = showCuts
      if (showCuts) {
        const trace = morphCutTrace(t)
        for (const child of cuts.children) {
          const line = child as THREE.Line
          const full = Number(line.userData.fullCount) || 2
          line.geometry.setDrawRange(0, Math.max(2, Math.round(full * trace)))
        }
      }

      if (current.autoRotate && t < 0.04 && !reducedMotion.matches) {
        earth.rotation.y += 0.0024
      } else if (t >= 0.04) {
        earth.rotation.y = 0
      }

      const framing = morphFraming(currentKind, t, camera.aspect)
      const globeCam = latLonToXyz(12, 18, framing.distance)
      const mapCam = {
        x: framing.lookAt.x,
        y: framing.lookAt.y + 0.04,
        z: framing.lookAt.z + framing.distance,
      }
      const camMix = currentKind === "globe" ? 0 : Math.min(1, t / 0.18)
      camera.position.set(
        globeCam.x + (mapCam.x - globeCam.x) * camMix,
        globeCam.y + (mapCam.y - globeCam.y) * camMix,
        globeCam.z + (mapCam.z - globeCam.z) * camMix
      )
      camera.lookAt(framing.lookAt.x, framing.lookAt.y, framing.lookAt.z)

      renderer.domElement.style.cursor = current.canvasCursor
      renderer.render(scene, camera)
      const nextCaption = morphStageCaption(currentKind, t)
      if (nextCaption !== lastCaption) {
        lastCaption = nextCaption
        setCaption(nextCaption)
      }
      if (Math.abs(t - lastProgress) > 0.002) {
        lastProgress = t
        setProgress(t)
      }
    }
    animate()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown)
      renderer.domElement.removeEventListener("pointermove", handlePointerMove)
      renderer.domElement.removeEventListener("pointerup", handlePointerUp)
      for (const strip of strips) {
        strip.geometry.dispose()
      }
      material.dispose()
      texture?.dispose()
      atmosphere.geometry.dispose()
      atmosphere.material.dispose()
      tube.geometry.dispose()
      tube.material.dispose()
      cuts.traverse((child) => {
        if (child instanceof THREE.Line) {
          child.geometry.dispose()
          child.material.dispose()
        }
      })
      stars.geometry.dispose()
      stars.material.dispose()
      renderer.dispose()
      mount.replaceChildren()
    }
  }, [])

  const showControls = kind !== "globe"

  return (
    <div className="relative h-full w-full">
      <div ref={mountRef} className="h-full w-full" />
      {landError ? (
        <p className="absolute inset-x-0 top-4 text-center text-sm text-white">
          {landError}
        </p>
      ) : null}
      {!ready && !landError ? (
        <p className="absolute inset-x-0 top-4 text-center text-sm text-white/80">
          Loading Earth...
        </p>
      ) : null}
      <p className="pointer-events-none absolute top-3 left-3 z-10 rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
        {caption}
      </p>
      {showControls ? (
        <div className="absolute top-3 right-3 z-10 flex w-[min(16rem,calc(100%-7rem))] flex-col gap-2 rounded-lg bg-black/55 p-2 text-white">
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
            onClick={() => {
              controlRef.current.replay += 1
              controlRef.current.scrub = null
            }}
          >
            Replay
          </Button>
          <label className="flex flex-col gap-1 text-xs text-white/80">
            Globe to map
            <input
              type="range"
              min={0}
              max={1000}
              value={Math.round(progress * 1000)}
              aria-label="Move between the globe and the map"
              onChange={(event) => {
                const next = Number(event.target.value) / 1000
                controlRef.current.scrub = next
                setProgress(next)
              }}
            />
          </label>
        </div>
      ) : null}
    </div>
  )
}
