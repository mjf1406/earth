import { describe, expect, it } from "vite-plus/test"

import { latLonToXyz } from "@/lib/earth/geo-math"

import {
  dataQuatToScene,
  driftLonLat,
  formatDriftAge,
  identityQuat,
  matrixToQuat,
  pieceMatrixAt,
  pieceQuatAt,
  rotateLonLatByQuat,
} from "./drift"
import { DRIFT_KEYFRAMES } from "./drift-keyframes"
import { PANGAEA_PIECE_ORDER } from "./pieces"
import { REFERENCE_POINTS } from "./reference-points"
import { angularDistanceDeg, identityMatrix, rotateLonLat } from "./rotation"
import { PUBLISHED_ROTATIONS } from "./rotations"

describe("continent drift", () => {
  it("keeps today at the identity and 250 Ma on the published jigsaw", () => {
    for (const id of PANGAEA_PIECE_ORDER) {
      expect(pieceMatrixAt(id, 0)).toEqual(identityMatrix())
      expect(pieceMatrixAt(id, 250)).toEqual(PUBLISHED_ROTATIONS[id])
      expect(DRIFT_KEYFRAMES[250][id]).toEqual(PUBLISHED_ROTATIONS[id])
    }
    expect(formatDriftAge(0)).toBe("Today")
    expect(formatDriftAge(250)).toBe("250 million years ago")
  })

  it("matches rotateLonLat after converting into the globe frame", () => {
    const point: [number, number] = [20, 5]
    const matrix = PUBLISHED_ROTATIONS.africa
    const moved = rotateLonLat(point, matrix)
    const byQuat = rotateLonLatByQuat(point, matrixToQuat(matrix))
    expect(angularDistanceDeg(moved, byQuat)).toBeLessThan(0.001)

    const scene = dataQuatToScene(matrixToQuat(matrix))
    const present = latLonToXyz(point[1], point[0], 1)
    const rotated = applySceneQuat(scene, [present.x, present.y, present.z])
    const expected = latLonToXyz(moved[1], moved[0], 1)
    expect(rotated[0]).toBeCloseTo(expected.x, 5)
    expect(rotated[1]).toBeCloseTo(expected.y, 5)
    expect(rotated[2]).toBeCloseTo(expected.z, 5)
  })

  it("slerps between keyframes without jumping off the sphere", () => {
    const start = REFERENCE_POINTS.india[0]!
    const today = driftLonLat("india", start, 0)
    const mid = driftLonLat("india", start, 75)
    const later = driftLonLat("india", start, 100)
    expect(today[0]).toBeCloseTo(start[0], 5)
    expect(today[1]).toBeCloseTo(start[1], 5)
    expect(angularDistanceDeg(today, mid)).toBeGreaterThan(5)
    expect(angularDistanceDeg(mid, later)).toBeGreaterThan(1)
    expect(pieceQuatAt("india", 0)).toEqual(identityQuat())
  })
})

function applySceneQuat(
  quat: [number, number, number, number],
  vector: [number, number, number]
): [number, number, number] {
  const [x, y, z, w] = quat
  const ix = w * vector[0] + y * vector[2] - z * vector[1]
  const iy = w * vector[1] + z * vector[0] - x * vector[2]
  const iz = w * vector[2] + x * vector[1] - y * vector[0]
  const iw = -x * vector[0] - y * vector[1] - z * vector[2]
  return [
    ix * w + iw * -x + iy * -z - iz * -y,
    iy * w + iw * -y + iz * -x - ix * -z,
    iz * w + iw * -z + ix * -y - iy * -x,
  ]
}
