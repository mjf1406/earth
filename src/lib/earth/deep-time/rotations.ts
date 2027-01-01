import {
  dataQuatToScene,
  matrixToQuat,
  quatToMatrix,
  slerpQuat,
  type Quat,
} from "../pangaea/drift"
import { lonLatToVec, rotateLonLat, type Mat3 } from "../pangaea/rotation"
import type { LonLat } from "../land"

/** time, pole lat, pole lon, angle, conjugate plate */
export type RotationSample = [number, number, number, number, number]

export type RotationModel = {
  anchor: number
  plates: Record<string, RotationSample[]>
}

const DEG = Math.PI / 180

export function multiplyQuat(left: Quat, right: Quat): Quat {
  const [ax, ay, az, aw] = left
  const [bx, by, bz, bw] = right
  return [
    aw * bx + ax * bw + ay * bz - az * by,
    aw * by - ax * bz + ay * bw + az * bx,
    aw * bz + ax * by - ay * bx + az * bw,
    aw * bw - ax * bx - ay * by - az * bz,
  ]
}

export function identitySceneQuat(): Quat {
  return [0, 0, 0, 1]
}

function poleQuat(lat: number, lon: number, angleDeg: number): Quat {
  const axis = lonLatToVec(lon, lat)
  const half = (angleDeg * DEG) / 2
  const sine = Math.sin(half)
  return [axis[0] * sine, axis[1] * sine, axis[2] * sine, Math.cos(half)]
}

function samplesFor(model: RotationModel, plate: number): RotationSample[] {
  return model.plates[String(plate)] ?? []
}

function bracket(samples: RotationSample[], age: number) {
  if (samples.length === 0) return null
  if (age <= samples[0]![0]) return { from: samples[0]!, to: samples[0]!, t: 0 }
  const last = samples[samples.length - 1]!
  if (age >= last[0]) return { from: last, to: last, t: 0 }
  for (let index = 0; index < samples.length - 1; index += 1) {
    const from = samples[index]!
    const to = samples[index + 1]!
    if (age <= to[0]) {
      const span = to[0] - from[0]
      return { from, to, t: span === 0 ? 0 : (age - from[0]) / span }
    }
  }
  return { from: last, to: last, t: 0 }
}

function relativeQuat(sample: RotationSample): Quat {
  return poleQuat(sample[1], sample[2], sample[3])
}

function invertQuat(quat: Quat): Quat {
  return [-quat[0], -quat[1], -quat[2], quat[3]]
}

function relativeToFixed(
  model: RotationModel,
  plate: number,
  fixed: number,
  age: number,
  stack: Set<number>
): Quat {
  return multiplyQuat(
    invertQuat(totalQuat(model, fixed, age, stack)),
    totalQuat(model, plate, age, stack)
  )
}

function totalQuat(
  model: RotationModel,
  plate: number,
  age: number,
  stack: Set<number>
): Quat {
  if (plate === model.anchor) return [0, 0, 0, 1]
  if (stack.has(plate)) return [0, 0, 0, 1]
  const samples = samplesFor(model, plate)
  const span = bracket(samples, age)
  if (!span) return [0, 0, 0, 1]
  stack.add(plate)
  let total: Quat
  if (span.from === span.to || span.t <= 0) {
    // Outside the sampled ages, keep this stage's relative rotation and
    // follow the conjugate plate at the requested age.
    total = multiplyQuat(
      totalQuat(model, span.from[4], age, stack),
      relativeQuat(span.from)
    )
  } else if (span.t >= 1) {
    total = multiplyQuat(
      totalQuat(model, span.to[4], age, stack),
      relativeQuat(span.to)
    )
  } else if (span.from[4] === span.to[4]) {
    const relative = slerpQuat(
      relativeQuat(span.from),
      relativeQuat(span.to),
      span.t
    )
    total = multiplyQuat(totalQuat(model, span.from[4], age, stack), relative)
  } else {
    stack.delete(plate)
    const fixed = span.from[4]
    const start = relativeToFixed(model, plate, fixed, span.from[0], stack)
    const end = relativeToFixed(model, plate, fixed, span.to[0], stack)
    const relative = slerpQuat(start, end, span.t)
    total = multiplyQuat(totalQuat(model, fixed, age, stack), relative)
    stack.add(plate)
  }
  stack.delete(plate)
  return total
}

export function plateQuatAt(
  model: RotationModel,
  plate: number,
  ageMa: number
): Quat {
  return totalQuat(model, plate, ageMa, new Set())
}

export function plateMatrixAt(
  model: RotationModel,
  plate: number,
  ageMa: number
): Mat3 {
  return quatToMatrix(plateQuatAt(model, plate, ageMa))
}

export function plateSceneQuatAt(
  model: RotationModel,
  plate: number,
  ageMa: number
): Quat {
  return dataQuatToScene(plateQuatAt(model, plate, ageMa))
}

export function rotatePlateLonLat(
  model: RotationModel,
  plate: number,
  point: LonLat,
  ageMa: number
): LonLat {
  return rotateLonLat(point, plateMatrixAt(model, plate, ageMa))
}

export function quatFromMatrix(matrix: Mat3): Quat {
  return matrixToQuat(matrix)
}
