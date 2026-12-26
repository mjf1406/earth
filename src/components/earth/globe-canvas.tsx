import { useEffect, useRef } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"
import {
  CSS2DObject,
  CSS2DRenderer,
} from "three/addons/renderers/CSS2DRenderer.js"

import {
  latLonToXyz,
  xyzToLatLon,
  type HemisphereId,
  type LatLon,
} from "@/lib/earth/geo-math"

export type GlobeMarker = LatLon & {
  id: string
  label: string
}

export type GlobeCanvasProps = {
  showEquator?: boolean
  showPrimeMeridian?: boolean
  showGrid?: boolean
  highlightHemisphere?: HemisphereId | null
  markers?: GlobeMarker[]
  onPick?: (point: LatLon) => void
  onSpin?: () => void
}

const EARTH_RADIUS = 1

function lineFromLatLon(
  points: LatLon[],
  color: number,
  radius = EARTH_RADIUS * 1.01
) {
  const positions = points.flatMap((point) => {
    const xyz = latLonToXyz(point.lat, point.lon, radius)
    return [xyz.x, xyz.y, xyz.z]
  })
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3)
  )
  return new THREE.Line(
    geometry,
    new THREE.LineBasicMaterial({ color, linewidth: 2 })
  )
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

export function GlobeCanvas({
  showEquator = false,
  showPrimeMeridian = false,
  showGrid = false,
  highlightHemisphere = null,
  markers = [],
  onPick,
  onSpin,
}: GlobeCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const propsRef = useRef({
    showEquator,
    showPrimeMeridian,
    showGrid,
    highlightHemisphere,
    markers,
    onPick,
    onSpin,
  })
  propsRef.current = {
    showEquator,
    showPrimeMeridian,
    showGrid,
    highlightHemisphere,
    markers,
    onPick,
    onSpin,
  }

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
    controls.minDistance = 1.6
    controls.maxDistance = 5
    controls.enableDamping = true

    const ambient = new THREE.AmbientLight(0xffffff, 0.85)
    const sun = new THREE.DirectionalLight(0xffffff, 1.1)
    sun.position.set(4, 2, 3)
    scene.add(ambient, sun)

    const texture = new THREE.TextureLoader().load(
      "/textures/earth-blue-marble.jpg"
    )
    texture.colorSpace = THREE.SRGBColorSpace
    const earth = new THREE.Mesh(
      new THREE.SphereGeometry(EARTH_RADIUS, 64, 48),
      new THREE.MeshPhongMaterial({ map: texture })
    )
    scene.add(earth)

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
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(mount)
    requestAnimationFrame(resize)

    const rebuildOverlay = () => {
      while (overlay.children.length > 0) {
        const child = overlay.children[0]
        overlay.remove(child)
        if (child instanceof THREE.Line) {
          child.geometry.dispose()
          const material = child.material
          if (!Array.isArray(material)) material.dispose()
        }
      }

      const current = propsRef.current
      if (current.showGrid) {
        for (const lat of [-60, -30, 30, 60]) {
          overlay.add(lineFromLatLon(parallelPoints(lat), 0xcbd5e1))
        }
        for (const lon of [-120, -60, 60, 120, 180]) {
          overlay.add(lineFromLatLon(meridianPoints(lon), 0xcbd5e1))
        }
      }
      if (current.showEquator || current.showGrid) {
        overlay.add(lineFromLatLon(parallelPoints(0), 0xfacc15))
      }
      if (current.showPrimeMeridian || current.showGrid) {
        overlay.add(lineFromLatLon(meridianPoints(0), 0xfacc15))
      }
      if (current.highlightHemisphere) {
        overlay.add(hemisphereTint(current.highlightHemisphere))
      }
    }

    const rebuildLabels = () => {
      while (labelGroup.children.length > 0) {
        labelGroup.remove(labelGroup.children[0]!)
      }
      for (const marker of propsRef.current.markers) {
        const element = document.createElement("div")
        element.textContent = marker.label
        element.style.color = "white"
        element.style.fontSize = "12px"
        element.style.padding = "2px 6px"
        element.style.borderRadius = "999px"
        element.style.background = "rgba(15,23,42,0.75)"
        const label = new CSS2DObject(element)
        const xyz = latLonToXyz(marker.lat, marker.lon, EARTH_RADIUS * 1.05)
        label.position.set(xyz.x, xyz.y, xyz.z)
        labelGroup.add(label)
      }
    }

    rebuildOverlay()
    rebuildLabels()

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
    }
    const handlePointerUp = (event: PointerEvent) => {
      if (dragged) {
        propsRef.current.onSpin?.()
        return
      }
      if (!propsRef.current.onPick) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hit = raycaster.intersectObject(earth)[0]
      if (!hit) return
      propsRef.current.onPick(
        xyzToLatLon(hit.point.x, hit.point.y, hit.point.z)
      )
    }

    renderer.domElement.addEventListener("pointerdown", handlePointerDown)
    renderer.domElement.addEventListener("pointermove", handlePointerMove)
    renderer.domElement.addEventListener("pointerup", handlePointerUp)

    let frame = 0
    let lastOverlayKey = ""
    let lastMarkerKey = ""
    const animate = () => {
      frame = requestAnimationFrame(animate)
      const current = propsRef.current
      const overlayKey = [
        current.showEquator,
        current.showPrimeMeridian,
        current.showGrid,
        current.highlightHemisphere,
      ].join("|")
      const markerKey = current.markers
        .map((marker) => `${marker.id}:${marker.lat}:${marker.lon}`)
        .join("|")
      if (overlayKey !== lastOverlayKey) {
        lastOverlayKey = overlayKey
        rebuildOverlay()
      }
      if (markerKey !== lastMarkerKey) {
        lastMarkerKey = markerKey
        rebuildLabels()
      }
      controls.update()
      renderer.render(scene, camera)
      labelRenderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      renderer.domElement.removeEventListener("pointerdown", handlePointerDown)
      renderer.domElement.removeEventListener("pointermove", handlePointerMove)
      renderer.domElement.removeEventListener("pointerup", handlePointerUp)
      controls.dispose()
      renderer.dispose()
      texture.dispose()
      mount.replaceChildren()
    }
  }, [])

  return <div ref={mountRef} className="relative h-full w-full" />
}

function hemisphereTint(hemisphere: HemisphereId) {
  const geometry = new THREE.SphereGeometry(
    EARTH_RADIUS * 1.015,
    48,
    32,
    hemisphere === "east" || hemisphere === "west" ? 0 : 0,
    Math.PI * 2,
    hemisphere === "south" ? Math.PI / 2 : 0,
    hemisphere === "north" || hemisphere === "south" ? Math.PI / 2 : Math.PI
  )
  if (hemisphere === "east" || hemisphere === "west") {
    geometry.rotateY(hemisphere === "east" ? 0 : Math.PI)
  }
  return new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  )
}
