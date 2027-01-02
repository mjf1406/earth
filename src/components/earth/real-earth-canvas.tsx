import { useEffect, useRef, useState } from "react"
import * as THREE from "three"
import { OrbitControls } from "three/addons/controls/OrbitControls.js"

import { WebGLUnavailable } from "@/components/earth/webgl-unavailable"
import { useLand } from "@/hooks/use-land"
import { drawEarthTexture } from "@/lib/earth/draw-map"
import { EARTH_OCEAN } from "@/lib/earth/earth-style"
import {
  GLOBE_ORBIT_MAX_DISTANCE,
  GLOBE_ORBIT_MIN_DISTANCE,
  globeFitDistance,
} from "@/lib/earth/geo-math"
import { polarScale, type EarthShape } from "@/lib/earth/real-earth"
import { createWebGLRenderer, releaseWebGLRenderer } from "@/lib/earth/webgl"

export type RealEarthLook = "model" | "real"
export type RealEarthView = "equator" | "day" | "night"

export type RealEarthCanvasProps = {
  look: RealEarthLook
  shape: EarthShape
  showOutline: boolean
  view: RealEarthView
  squishLabel?: boolean
}

const TEXTURE_WIDTH = 2048
const TEXTURE_HEIGHT = 1024
const SUN_DIRECTION = new THREE.Vector3(1, 0.15, 0.35).normalize()

const EARTH_VERTEX = `
varying vec2 vUv;
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;
void main() {
  vUv = uv;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPosition = world.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const EARTH_FRAGMENT = `
uniform sampler2D dayMap;
uniform sampler2D nightMap;
uniform sampler2D modelMap;
uniform float realMix;
uniform float modelReady;
uniform vec3 sunDirection;
varying vec2 vUv;
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;
void main() {
  vec3 normal = normalize(vWorldNormal);
  float sun = dot(normal, normalize(sunDirection));
  float dayAmount = smoothstep(-0.12, 0.28, sun);
  vec3 dayColor = texture2D(dayMap, vUv).rgb;
  float lights = texture2D(nightMap, vUv).r;
  vec3 nightColor = vec3(0.012, 0.02, 0.045) + vec3(1.0, 0.78, 0.42) * lights * 1.35;
  vec3 realColor = mix(nightColor, dayColor * (0.18 + 0.82 * dayAmount), dayAmount);
  vec3 modelColor = texture2D(modelMap, vUv).rgb;
  if (modelReady < 0.5) modelColor = vec3(0.10, 0.49, 0.85);
  vec3 color = mix(modelColor, realColor, realMix);
  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`

const CLOUD_FRAGMENT = `
uniform sampler2D cloudMap;
uniform float realMix;
uniform vec3 sunDirection;
varying vec2 vUv;
varying vec3 vWorldNormal;
void main() {
  float cloud = texture2D(cloudMap, vUv).r;
  float sun = dot(normalize(vWorldNormal), normalize(sunDirection));
  float lit = smoothstep(-0.2, 0.45, sun);
  vec3 color = vec3(cloud) * mix(0.22, 1.0, lit);
  gl_FragColor = vec4(color, cloud * 0.78 * realMix);
  #include <colorspace_fragment>
}
`

const ATMOSPHERE_VERTEX = `
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorldPosition = world.xyz;
  vWorldNormal = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const ATMOSPHERE_FRAGMENT = `
uniform float realMix;
uniform vec3 sunDirection;
varying vec3 vWorldNormal;
varying vec3 vWorldPosition;
void main() {
  vec3 viewDir = normalize(cameraPosition - vWorldPosition);
  float fresnel = pow(1.0 - abs(dot(normalize(vWorldNormal), viewDir)), 2.4);
  float sun = smoothstep(-0.4, 0.6, dot(normalize(vWorldNormal), normalize(sunDirection)));
  vec3 color = mix(vec3(0.15, 0.28, 0.55), vec3(0.45, 0.72, 1.0), sun);
  gl_FragColor = vec4(color, fresnel * 0.72 * realMix);
  #include <colorspace_fragment>
}
`

function loadTexture(url: string, color: boolean) {
  return new Promise<THREE.Texture>((resolve, reject) => {
    new THREE.TextureLoader().load(
      url,
      (texture) => {
        texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace
        texture.anisotropy = 4
        texture.wrapS = THREE.RepeatWrapping
        texture.wrapT = THREE.ClampToEdgeWrapping
        resolve(texture)
      },
      undefined,
      () => reject(new Error("Could not load Earth."))
    )
  })
}

function cameraOn(direction: THREE.Vector3, distance: number) {
  return direction.clone().normalize().multiplyScalar(distance)
}

export function RealEarthCanvas({
  look,
  shape,
  showOutline,
  view,
  squishLabel = false,
}: RealEarthCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null)
  const { land, lakes, error: landError } = useLand()
  const [textureError, setTextureError] = useState<string | null>(null)
  const [texturesReady, setTexturesReady] = useState(false)
  const [outlineSize, setOutlineSize] = useState(0)
  const [webglUnavailable, setWebglUnavailable] = useState(false)
  const propsRef = useRef({ look, shape, showOutline, view })
  propsRef.current = { look, shape, showOutline, view }
  const landRef = useRef({ land, lakes })
  landRef.current = { land, lakes }

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const scene = new THREE.Scene()
    scene.background = new THREE.Color("#07141f")

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.set(0, 0.05, 2.7)

    const renderer = createWebGLRenderer({ antialias: true })
    if (!renderer) {
      setWebglUnavailable(true)
      return
    }
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.domElement.style.display = "block"
    renderer.domElement.style.width = "100%"
    renderer.domElement.style.height = "100%"
    mount.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enablePan = false
    controls.enableDamping = true
    controls.minDistance = GLOBE_ORBIT_MIN_DISTANCE
    controls.maxDistance = GLOBE_ORBIT_MAX_DISTANCE
    controls.autoRotateSpeed = 0.45

    const earthGroup = new THREE.Group()
    scene.add(earthGroup)

    const placeholder = new THREE.DataTexture(
      new Uint8Array([26, 125, 216, 255]),
      1,
      1
    )
    placeholder.needsUpdate = true
    placeholder.colorSpace = THREE.SRGBColorSpace

    const earthMaterial = new THREE.ShaderMaterial({
      uniforms: {
        dayMap: { value: placeholder },
        nightMap: { value: placeholder },
        modelMap: { value: placeholder },
        realMix: { value: 0 },
        modelReady: { value: 0 },
        sunDirection: { value: SUN_DIRECTION.clone() },
      },
      vertexShader: EARTH_VERTEX,
      fragmentShader: EARTH_FRAGMENT,
    })
    const earthGeometry = new THREE.SphereGeometry(1, 96, 64)
    const earth = new THREE.Mesh(earthGeometry, earthMaterial)
    earthGroup.add(earth)

    const cloudMaterial = new THREE.ShaderMaterial({
      uniforms: {
        cloudMap: { value: placeholder },
        realMix: { value: 0 },
        sunDirection: { value: SUN_DIRECTION.clone() },
      },
      vertexShader: EARTH_VERTEX,
      fragmentShader: CLOUD_FRAGMENT,
      transparent: true,
      depthWrite: false,
    })
    const cloudGeometry = new THREE.SphereGeometry(1.012, 64, 48)
    const clouds = new THREE.Mesh(cloudGeometry, cloudMaterial)
    earthGroup.add(clouds)

    const atmosphereMaterial = new THREE.ShaderMaterial({
      uniforms: {
        realMix: { value: 0 },
        sunDirection: { value: SUN_DIRECTION.clone() },
      },
      vertexShader: ATMOSPHERE_VERTEX,
      fragmentShader: ATMOSPHERE_FRAGMENT,
      transparent: true,
      side: THREE.BackSide,
      depthWrite: false,
    })
    const atmosphereGeometry = new THREE.SphereGeometry(1.045, 64, 48)
    const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial)
    earthGroup.add(atmosphere)

    let modelTexture: THREE.CanvasTexture | null = null
    let dayTexture: THREE.Texture | null = null
    let nightTexture: THREE.Texture | null = null
    let cloudTexture: THREE.Texture | null = null
    let paintedLand = false
    let cancelled = false
    let frame = 0
    let polar = 1
    let realMix = 0
    let lastView: RealEarthView | null = null
    let cameraGoal: THREE.Vector3 | null = null

    const fitDistance = () =>
      globeFitDistance((mount.clientWidth || 1) / (mount.clientHeight || 1))

    const resize = () => {
      const width = mount.clientWidth || 1
      const height = mount.clientHeight || 1
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
      const distance = globeFitDistance(width / height)
      const angular = Math.asin(1 / distance)
      const radius =
        (Math.tan(angular) / Math.tan((camera.fov * Math.PI) / 360)) *
        (height / 2)
      setOutlineSize(radius * 2)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(mount)
    resize()

    Promise.all([
      loadTexture("/textures/real-earth/day.jpg", true),
      loadTexture("/textures/real-earth/night.jpg", true),
      loadTexture("/textures/real-earth/clouds.jpg", false),
    ])
      .then(([day, night, cloud]) => {
        if (cancelled) {
          day.dispose()
          night.dispose()
          cloud.dispose()
          return
        }
        dayTexture = day
        nightTexture = night
        cloudTexture = cloud
        earthMaterial.uniforms.dayMap.value = day
        earthMaterial.uniforms.nightMap.value = night
        cloudMaterial.uniforms.cloudMap.value = cloud
        setTexturesReady(true)
      })
      .catch(() => {
        if (!cancelled) setTextureError("Could not load Earth.")
      })

    const paintModel = () => {
      const currentLand = landRef.current
      if (!currentLand.land || paintedLand) return
      paintedLand = true
      const canvas = document.createElement("canvas")
      canvas.width = TEXTURE_WIDTH
      canvas.height = TEXTURE_HEIGHT
      drawEarthTexture(
        canvas,
        currentLand.land,
        currentLand.lakes ?? [],
        "equal-earth",
        {
          plain: true,
        }
      )
      modelTexture = new THREE.CanvasTexture(canvas)
      modelTexture.colorSpace = THREE.SRGBColorSpace
      modelTexture.anisotropy = 4
      modelTexture.needsUpdate = true
      earthMaterial.uniforms.modelMap.value = modelTexture
      earthMaterial.uniforms.modelReady.value = 1
    }

    const viewDirection = (next: RealEarthView) => {
      if (next === "night") return SUN_DIRECTION.clone().multiplyScalar(-1)
      if (next === "day") return SUN_DIRECTION.clone()
      return new THREE.Vector3(0.15, 0.02, 1)
    }

    const animate = () => {
      frame = requestAnimationFrame(animate)
      paintModel()
      const current = propsRef.current
      const snap = reducedMotion.matches
      const targetPolar = polarScale(current.shape)
      polar = snap ? targetPolar : polar + (targetPolar - polar) * 0.08
      if (Math.abs(targetPolar - polar) < 0.0004) polar = targetPolar
      earthGroup.scale.set(1, polar, 1)

      const targetMix = current.look === "real" ? 1 : 0
      realMix = snap ? targetMix : realMix + (targetMix - realMix) * 0.06
      if (Math.abs(targetMix - realMix) < 0.01) realMix = targetMix
      earthMaterial.uniforms.realMix.value = realMix
      cloudMaterial.uniforms.realMix.value = realMix
      atmosphereMaterial.uniforms.realMix.value = realMix
      clouds.visible = realMix > 0.02
      atmosphere.visible = realMix > 0.02

      if (!snap) {
        const spin = current.view === "equator" ? 0.0015 : 0.0022
        earthGroup.rotation.y += spin
        clouds.rotation.y += 0.00035
      }

      if (current.view !== lastView) {
        lastView = current.view
        cameraGoal = cameraOn(viewDirection(current.view), fitDistance())
      }
      if (cameraGoal) {
        if (snap) camera.position.copy(cameraGoal)
        else camera.position.lerp(cameraGoal, 0.06)
        if (camera.position.distanceTo(cameraGoal) < 0.01) {
          camera.position.copy(cameraGoal)
          cameraGoal = null
        }
        camera.lookAt(0, 0, 0)
      }

      const locked = current.view === "equator"
      controls.enabled = !locked
      controls.enableZoom = !locked
      controls.autoRotate =
        !locked && current.look === "real" && !snap && cameraGoal == null
      if (locked) camera.lookAt(0, 0, 0)
      controls.update()

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      controls.dispose()
      earthGeometry.dispose()
      cloudGeometry.dispose()
      atmosphereGeometry.dispose()
      earthMaterial.dispose()
      cloudMaterial.dispose()
      atmosphereMaterial.dispose()
      placeholder.dispose()
      modelTexture?.dispose()
      dayTexture?.dispose()
      nightTexture?.dispose()
      cloudTexture?.dispose()
      releaseWebGLRenderer(renderer)
      mount.replaceChildren()
    }
  }, [])

  const showLoading = look === "real" && !texturesReady && !textureError
  const message = textureError ?? (showLoading ? "Loading Earth..." : null)

  if (webglUnavailable) return <WebGLUnavailable />

  return (
    <div className="relative h-full w-full" style={{ background: EARTH_OCEAN }}>
      <div ref={mountRef} className="h-full w-full" />
      {showOutline && outlineSize > 0 ? (
        <div
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-white/80"
          style={{ width: outlineSize, height: outlineSize }}
        />
      ) : null}
      {squishLabel ? (
        <p className="pointer-events-none absolute top-3 left-1/2 z-10 -translate-x-1/2 rounded-lg bg-black/55 px-2 py-1 text-xs text-white">
          Squish made bigger so you can see it
        </p>
      ) : null}
      {message ? (
        <p className="absolute inset-0 z-10 flex items-center justify-center bg-[#07141f]/80 p-6 text-white">
          {message}
        </p>
      ) : null}
      {landError && look === "model" ? (
        <p className="absolute inset-x-0 top-3 z-10 p-6 text-center text-white">
          {landError}
        </p>
      ) : null}
    </div>
  )
}
