import * as THREE from "three"

function loseContext(gl: WebGLRenderingContext | WebGL2RenderingContext) {
  gl.getExtension("WEBGL_lose_context")?.loseContext()
}

export function canCreateWebGL() {
  if (typeof document === "undefined") return false

  try {
    const canvas = document.createElement("canvas")
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ??
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false })
    if (!gl) return false
    loseContext(gl)
    return true
  } catch {
    return false
  }
}

export function createWebGLRenderer(
  parameters: THREE.WebGLRendererParameters = {}
): THREE.WebGLRenderer | null {
  if (!canCreateWebGL()) return null

  try {
    return new THREE.WebGLRenderer(parameters)
  } catch {
    return null
  }
}

export function releaseWebGLRenderer(renderer: THREE.WebGLRenderer) {
  renderer.dispose()
  try {
    renderer.forceContextLoss()
  } catch {
    // The context may already be gone.
  }
}
