import { useEffect, useRef, useState } from "react"
import * as THREE from "three"

import { WebGLUnavailable } from "@/components/earth/webgl-unavailable"
import { Button } from "@/components/ui/button"
import { useCountries } from "@/hooks/use-countries"
import { useLand } from "@/hooks/use-land"
import type { CountryFeature } from "@/lib/earth/countries"
import {
  drawEarthTexture,
  type MapCircle,
  type MapHighlight,
} from "@/lib/earth/draw-map"
import {
  latLonToXyz,
  type ContinentId,
  type LatLon,
} from "@/lib/earth/geo-math"
import type { LandPolygon } from "@/lib/earth/land"
import {
  clipCenterVector,
  getStory,
  storyFraming,
  storyLatLonFromUv,
  type ProjectionStory,
  type StoryKind,
  type StoryPatch,
} from "@/lib/earth/projection-stories"
import { createWebGLRenderer, releaseWebGLRenderer } from "@/lib/earth/webgl"

const PLAY_MS = 7800
const FOLD_MS = 1600
const TEXTURE_WIDTH = 2048

export type MapMorphCanvasProps = {
  kind: StoryKind
  playKey: number
  circles?: MapCircle[]
  highlights?: MapHighlight[]
  highlightContinents?: Array<{ id: ContinentId; fill: string }>
  showReferenceLines?: boolean
  autoRotate?: boolean
  canvasCursor?: "auto" | "pointer"
  onPick?: (point: LatLon) => void
}

type PatchMesh = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>

const EARTH_VERTEX = `
attribute float lat;
attribute float lon;
varying float vLat;
varying float vLon;
varying vec3 vSphere;
void main() {
  vLat = lat;
  vLon = lon;
  float phi = radians(90.0 - lat);
  float theta = radians(lon + 180.0);
  vSphere = vec3(
    -sin(phi) * cos(theta),
    cos(phi),
    sin(phi) * sin(theta)
  );
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const EARTH_FRAGMENT = `
uniform sampler2D map;
uniform vec3 clipCenter;
uniform float clipCos;
uniform float latMin;
uniform float latMax;
varying float vLat;
varying float vLon;
varying vec3 vSphere;
void main() {
  if (clipCos > -0.999 && dot(normalize(vSphere), clipCenter) < clipCos) discard;
  float u = (vLon + 180.0) / 360.0;
  float v = (vLat - latMin) / max(0.0001, latMax - latMin);
  gl_FragColor = texture2D(map, vec2(u, v));
}
`

function textureHeight(story: ProjectionStory) {
  return Math.round((TEXTURE_WIDTH * (story.latMax - story.latMin)) / 360)
}

function makePatchGeometry(
  patch: StoryPatch,
  patchIndex: number,
  story: ProjectionStory
) {
  const cols = patch.lonSteps + 1
  const rows = patch.latSteps + 1
  const positions = new Float32Array(cols * rows * 3)
  const uvs = new Float32Array(cols * rows * 2)
  const latLon = new Float32Array(cols * rows * 2)
  const lats = new Float32Array(cols * rows)
  const lons = new Float32Array(cols * rows)
  const indices: number[] = []

  for (let row = 0; row < rows; row += 1) {
    const lat =
      patch.latMax - (row / patch.latSteps) * (patch.latMax - patch.latMin)
    for (let col = 0; col < cols; col += 1) {
      const lon =
        patch.lonMin + (col / patch.lonSteps) * (patch.lonMax - patch.lonMin)
      const index = row * cols + col
      const point = story.point(lat, lon, 0, patchIndex)
      positions[index * 3] = point.x
      positions[index * 3 + 1] = point.y
      positions[index * 3 + 2] = point.z
      uvs[index * 2] = (lon + 180) / 360
      uvs[index * 2 + 1] =
        (lat - story.latMin) / Math.max(0.0001, story.latMax - story.latMin)
      latLon[index * 2] = lat
      latLon[index * 2 + 1] = lon
      lats[index] = lat
      lons[index] = lon
    }
  }

  for (let row = 0; row < patch.latSteps; row += 1) {
    for (let col = 0; col < patch.lonSteps; col += 1) {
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
  geometry.setAttribute("lat", new THREE.BufferAttribute(lats, 1))
  geometry.setAttribute("lon", new THREE.BufferAttribute(lons, 1))
  geometry.setIndex(indices)
  geometry.userData.latLon = latLon
  geometry.userData.patchIndex = patchIndex
  return geometry
}

function updatePatchGeometry(
  geometry: THREE.BufferGeometry,
  story: ProjectionStory,
  t: number
) {
  const positions = geometry.getAttribute("position")
  const latLon = geometry.userData.latLon as Float32Array
  const patchIndex = geometry.userData.patchIndex as number
  for (let index = 0; index < positions.count; index += 1) {
    const lat = latLon[index * 2]!
    const lon = latLon[index * 2 + 1]!
    const point = story.point(lat, lon, t, patchIndex)
    positions.setXYZ(index, point.x, point.y, point.z)
  }
  positions.needsUpdate = true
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

function makeTube(axis: "polar" | "side") {
  const geometry = new THREE.CylinderGeometry(1.03, 1.03, 2.15, 64, 1, true)
  const material = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  const mesh = new THREE.Mesh(geometry, material)
  if (axis === "side") mesh.rotation.z = Math.PI / 2
  return mesh
}

function makeLamp() {
  const geometry = new THREE.SphereGeometry(0.07, 16, 12)
  const material = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 1,
  })
  return new THREE.Mesh(geometry, material)
}

function makeCard() {
  const geometry = new THREE.CircleGeometry(1, 48)
  const material = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
    depthWrite: false,
  })
  return new THREE.Mesh(geometry, material)
}

function makeCutLines(meridians: number[]) {
  const group = new THREE.Group()
  const lines = meridians.length > 0 ? meridians : [0]
  for (const lon of lines) {
    const points: THREE.Vector3[] = []
    if (meridians.length === 0) {
      for (let sampleLon = -180; sampleLon <= 180; sampleLon += 3) {
        const point = latLonToXyz(0, sampleLon, 1.012)
        points.push(new THREE.Vector3(point.x, point.y, point.z))
      }
    } else {
      for (let lat = -90; lat <= 90; lat += 3) {
        const point = latLonToXyz(lat, lon, 1.012)
        points.push(new THREE.Vector3(point.x, point.y, point.z))
      }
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
  story: ProjectionStory,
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
  canvas.height = textureHeight(story)
  drawEarthTexture(canvas, land, lakes, story.kind, {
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

function makeEarthMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      map: { value: null },
      clipCenter: { value: new THREE.Vector3(0, 0, 1) },
      clipCos: { value: -1 },
      latMin: { value: -90 },
      latMax: { value: 90 },
    },
    vertexShader: EARTH_VERTEX,
    fragmentShader: EARTH_FRAGMENT,
    side: THREE.DoubleSide,
  })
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
  const [webglUnavailable, setWebglUnavailable] = useState(false)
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

    const earth = new THREE.Group()
    scene.add(earth)
    const stars = makeStars()
    scene.add(stars)
    const atmosphere = makeAtmosphere()
    earth.add(atmosphere)
    const polarTube = makeTube("polar")
    earth.add(polarTube)
    const sideTube = makeTube("side")
    earth.add(sideTube)
    const lamp = makeLamp()
    earth.add(lamp)
    const card = makeCard()
    earth.add(card)
    let cuts = makeCutLines([])
    earth.add(cuts)

    const patches: PatchMesh[] = []
    let currentKind: StoryKind = propsRef.current.kind
    let currentStory = getStory(currentKind)
    let texture: THREE.CanvasTexture | null = null
    let t = currentKind === "globe" ? 0 : 1
    let playFrom = t
    let playTo = t
    let playStarted = 0
    let playDuration = PLAY_MS
    let lastPlayKey = -1
    let lastKind = currentKind
    let folding = false
    let pendingKind: StoryKind | null = null
    let lastT = Number.NaN
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const material = makeEarthMaterial()

    const rebuildPatches = (kindNow: StoryKind) => {
      currentStory = getStory(kindNow)
      for (const patch of patches) {
        earth.remove(patch)
        patch.geometry.dispose()
      }
      patches.length = 0
      currentStory.patches.forEach((patch, patchIndex) => {
        const geometry = makePatchGeometry(patch, patchIndex, currentStory)
        const mesh = new THREE.Mesh(geometry, material)
        earth.add(mesh)
        patches.push(mesh)
      })
      material.uniforms.latMin.value = currentStory.latMin
      material.uniforms.latMax.value = currentStory.latMax
      if (currentStory.clip) {
        const center = clipCenterVector(currentStory.clip)
        material.uniforms.clipCenter.value.set(center.x, center.y, center.z)
        material.uniforms.clipCos.value = Math.cos(
          (currentStory.clip.angleDeg * Math.PI) / 180
        )
      } else {
        material.uniforms.clipCos.value = -1
      }
      earth.remove(cuts)
      cuts.traverse((child) => {
        if (child instanceof THREE.Line) {
          child.geometry.dispose()
          child.material.dispose()
        }
      })
      const meridians =
        currentStory.visuals(0.2).cuts?.meridians ??
        currentStory.visuals(0.5).cuts?.meridians ??
        []
      cuts = makeCutLines(meridians)
      earth.add(cuts)
      lastT = Number.NaN
    }

    const applyTexture = () => {
      const current = propsRef.current
      if (!current.land) return
      texture?.dispose()
      texture = paintTexture(
        currentStory,
        current.land,
        current.lakes ?? [],
        current.countries,
        current.circles,
        current.highlights,
        current.highlightContinents,
        current.showReferenceLines
      )
      material.uniforms.map.value = texture
      material.needsUpdate = true
      setReady(true)
    }

    rebuildPatches(currentKind)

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
      const hits = raycaster.intersectObjects(patches, false)
      const hit = hits[0]
      if (!hit?.uv) return
      propsRef.current.onPick(
        storyLatLonFromUv(currentKind, hit.uv.x, hit.uv.y)
      )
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
          rebuildPatches(currentKind)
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
            rebuildPatches(currentKind)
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

      if (t !== lastT) {
        lastT = t
        for (const patch of patches) {
          updatePatchGeometry(patch.geometry, currentStory, t)
        }
      }

      const atmosphereOpacity = currentKind === "globe" ? 1 : 1 - t
      atmosphere.visible = atmosphereOpacity > 0.02
      atmosphere.material.opacity = 0.16 * atmosphereOpacity

      const visuals = currentStory.visuals(t)
      polarTube.visible = visuals.tube?.axis === "polar"
      sideTube.visible = visuals.tube?.axis === "side"
      if (visuals.tube) {
        const tube = visuals.tube.axis === "polar" ? polarTube : sideTube
        tube.material.opacity = visuals.tube.opacity
        const unroll = visuals.tube.unroll
        if (visuals.tube.axis === "polar") {
          tube.scale.set(1 + unroll * 0.8, 1, 1 + unroll * 0.15)
        } else {
          tube.scale.set(1, 1 + unroll * 0.8, 1 + unroll * 0.15)
        }
      }

      lamp.visible = Boolean(visuals.lamp && visuals.lamp.opacity > 0.02)
      if (visuals.lamp) {
        lamp.position.set(visuals.lamp.x, visuals.lamp.y, visuals.lamp.z)
        lamp.material.opacity = visuals.lamp.opacity
      }

      card.visible = Boolean(visuals.card && visuals.card.opacity > 0.02)
      if (visuals.card) {
        card.position.set(
          visuals.card.origin.x,
          visuals.card.origin.y,
          visuals.card.origin.z
        )
        card.lookAt(
          visuals.card.origin.x + visuals.card.normal.x,
          visuals.card.origin.y + visuals.card.normal.y,
          visuals.card.origin.z + visuals.card.normal.z
        )
        card.scale.setScalar(visuals.card.radius)
        card.material.opacity = visuals.card.opacity
      }

      const showCuts = Boolean(visuals.cuts && visuals.cuts.opacity > 0.02)
      cuts.visible = showCuts
      if (visuals.cuts) {
        for (const child of cuts.children) {
          const line = child as THREE.Line
          const full = Number(line.userData.fullCount) || 2
          line.geometry.setDrawRange(
            0,
            Math.max(2, Math.round(full * visuals.cuts.trace))
          )
          const lineMaterial = line.material as THREE.LineBasicMaterial
          lineMaterial.opacity = visuals.cuts.opacity
        }
      }

      if (current.autoRotate && t < 0.04 && !reducedMotion.matches) {
        earth.rotation.y += 0.0024
      } else if (t >= 0.04) {
        earth.rotation.y = 0
      }

      const framing = storyFraming(currentKind, t, camera.aspect)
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
      const nextCaption = currentStory.caption(t)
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
      for (const patch of patches) {
        patch.geometry.dispose()
      }
      material.dispose()
      texture?.dispose()
      atmosphere.geometry.dispose()
      atmosphere.material.dispose()
      polarTube.geometry.dispose()
      polarTube.material.dispose()
      sideTube.geometry.dispose()
      sideTube.material.dispose()
      lamp.geometry.dispose()
      lamp.material.dispose()
      card.geometry.dispose()
      card.material.dispose()
      cuts.traverse((child) => {
        if (child instanceof THREE.Line) {
          child.geometry.dispose()
          child.material.dispose()
        }
      })
      stars.geometry.dispose()
      stars.material.dispose()
      releaseWebGLRenderer(renderer)
      mount.replaceChildren()
    }
  }, [])

  const showControls = kind !== "globe"

  if (webglUnavailable) return <WebGLUnavailable />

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
