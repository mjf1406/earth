import type { LonLat } from "../land"
import { DRIFT_AGES_MA, DRIFT_KEYFRAMES } from "./drift-keyframes"
import type { PangaeaPieceId } from "./pieces"
import {
  identityMatrix,
  lonLatToVec,
  rotateLonLat,
  vecToLonLat,
  type Mat3,
  type Vec3,
} from "./rotation"

/** Quaternion in the rotation.ts data frame: x, y, z, w. */
export type Quat = [number, number, number, number]

export const DRIFT_MAX_AGE_MA = 250

export function clampDriftAge(ageMa: number): number {
  if (!Number.isFinite(ageMa)) return 0
  return Math.min(DRIFT_MAX_AGE_MA, Math.max(0, ageMa))
}

export function formatDriftAge(ageMa: number): string {
  const rounded = Math.round(clampDriftAge(ageMa))
  if (rounded <= 0) return "Today"
  return `${rounded} million years ago`
}

export function matrixToQuat(matrix: Mat3): Quat {
  const m00 = matrix[0][0]
  const m01 = matrix[0][1]
  const m02 = matrix[0][2]
  const m10 = matrix[1][0]
  const m11 = matrix[1][1]
  const m12 = matrix[1][2]
  const m20 = matrix[2][0]
  const m21 = matrix[2][1]
  const m22 = matrix[2][2]
  const trace = m00 + m11 + m22
  if (trace > 0) {
    const s = Math.sqrt(trace + 1) * 2
    return [(m21 - m12) / s, (m02 - m20) / s, (m10 - m01) / s, 0.25 * s]
  }
  if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1 + m00 - m11 - m22) * 2
    return [0.25 * s, (m01 + m10) / s, (m02 + m20) / s, (m21 - m12) / s]
  }
  if (m11 > m22) {
    const s = Math.sqrt(1 + m11 - m00 - m22) * 2
    return [(m01 + m10) / s, 0.25 * s, (m12 + m21) / s, (m02 - m20) / s]
  }
  const s = Math.sqrt(1 + m22 - m00 - m11) * 2
  return [(m02 + m20) / s, (m12 + m21) / s, 0.25 * s, (m10 - m01) / s]
}

export function quatToMatrix(quat: Quat): Mat3 {
  const [x, y, z, w] = normalizeQuat(quat)
  const xx = x * x
  const yy = y * y
  const zz = z * z
  const xy = x * y
  const xz = x * z
  const yz = y * z
  const wx = w * x
  const wy = w * y
  const wz = w * z
  return [
    [1 - 2 * (yy + zz), 2 * (xy - wz), 2 * (xz + wy)],
    [2 * (xy + wz), 1 - 2 * (xx + zz), 2 * (yz - wx)],
    [2 * (xz - wy), 2 * (yz + wx), 1 - 2 * (xx + yy)],
  ]
}

function normalizeQuat(quat: Quat): Quat {
  const length = Math.hypot(quat[0], quat[1], quat[2], quat[3]) || 1
  return [
    quat[0] / length,
    quat[1] / length,
    quat[2] / length,
    quat[3] / length,
  ]
}

function dotQuat(left: Quat, right: Quat): number {
  return (
    left[0] * right[0] +
    left[1] * right[1] +
    left[2] * right[2] +
    left[3] * right[3]
  )
}

export function slerpQuat(from: Quat, to: Quat, t: number): Quat {
  const start = normalizeQuat(from)
  let end = normalizeQuat(to)
  let cosine = dotQuat(start, end)
  if (cosine < 0) {
    end = [-end[0], -end[1], -end[2], -end[3]]
    cosine = -cosine
  }
  if (cosine > 0.9995) {
    return normalizeQuat([
      start[0] + (end[0] - start[0]) * t,
      start[1] + (end[1] - start[1]) * t,
      start[2] + (end[2] - start[2]) * t,
      start[3] + (end[3] - start[3]) * t,
    ])
  }
  const theta = Math.acos(Math.min(1, cosine))
  const sine = Math.sin(theta)
  const left = Math.sin((1 - t) * theta) / sine
  const right = Math.sin(t * theta) / sine
  return [
    start[0] * left + end[0] * right,
    start[1] * left + end[1] * right,
    start[2] * left + end[2] * right,
    start[3] * left + end[3] * right,
  ]
}

/**
 * Convert a data-frame quaternion to the Three.js / latLonToXyz frame.
 * Data (x, y, z) maps to scene (x, z, -y).
 */
export function dataQuatToScene(quat: Quat): Quat {
  return [quat[0], quat[2], -quat[1], quat[3]]
}

export function applyQuat(quat: Quat, vector: Vec3): Vec3 {
  const matrix = quatToMatrix(quat)
  return [
    matrix[0][0] * vector[0] +
      matrix[0][1] * vector[1] +
      matrix[0][2] * vector[2],
    matrix[1][0] * vector[0] +
      matrix[1][1] * vector[1] +
      matrix[1][2] * vector[2],
    matrix[2][0] * vector[0] +
      matrix[2][1] * vector[1] +
      matrix[2][2] * vector[2],
  ]
}

export function rotateLonLatByQuat(point: LonLat, quat: Quat): LonLat {
  return vecToLonLat(applyQuat(quat, lonLatToVec(point[0], point[1])))
}

function surroundingAges(ageMa: number): {
  from: (typeof DRIFT_AGES_MA)[number]
  to: (typeof DRIFT_AGES_MA)[number]
  t: number
} {
  const age = clampDriftAge(ageMa)
  for (let index = 0; index < DRIFT_AGES_MA.length - 1; index += 1) {
    const from = DRIFT_AGES_MA[index]!
    const to = DRIFT_AGES_MA[index + 1]!
    if (age <= to) {
      const span = to - from
      return { from, to, t: span === 0 ? 0 : (age - from) / span }
    }
  }
  const last = DRIFT_AGES_MA[DRIFT_AGES_MA.length - 1]!
  return { from: last, to: last, t: 0 }
}

export function pieceMatrixAt(pieceId: PangaeaPieceId, ageMa: number): Mat3 {
  const { from, to, t } = surroundingAges(ageMa)
  if (from === to || t <= 0) return DRIFT_KEYFRAMES[from][pieceId]
  if (t >= 1) return DRIFT_KEYFRAMES[to][pieceId]
  return quatToMatrix(
    slerpQuat(
      matrixToQuat(DRIFT_KEYFRAMES[from][pieceId]),
      matrixToQuat(DRIFT_KEYFRAMES[to][pieceId]),
      t
    )
  )
}

export function pieceQuatAt(pieceId: PangaeaPieceId, ageMa: number): Quat {
  return matrixToQuat(pieceMatrixAt(pieceId, ageMa))
}

export function pieceSceneQuatAt(pieceId: PangaeaPieceId, ageMa: number): Quat {
  return dataQuatToScene(pieceQuatAt(pieceId, ageMa))
}

export function driftLonLat(
  pieceId: PangaeaPieceId,
  point: LonLat,
  ageMa: number
): LonLat {
  return rotateLonLat(point, pieceMatrixAt(pieceId, ageMa))
}

export function identityQuat(): Quat {
  return matrixToQuat(identityMatrix())
}
