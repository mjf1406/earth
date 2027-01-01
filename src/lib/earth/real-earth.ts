/** WGS 84 flattening. Earth is this much shorter through the poles than through the equator. */
export const FLATTENING = 1 / 298.257223563

/** Polar radius divided by equatorial radius, at true scale. */
export const TRUE_POLAR_SCALE = 1 - FLATTENING

/** Polar scale used only so students can see the squish. */
export const EXAGGERATED_POLAR_SCALE = 0.8

export type EarthShape = "sphere" | "exaggerated" | "true"

export function polarScale(shape: EarthShape): number {
  if (shape === "exaggerated") return EXAGGERATED_POLAR_SCALE
  if (shape === "true") return TRUE_POLAR_SCALE
  return 1
}

/**
 * Radius of a circle drawn in the plane through the sphere's center that
 * projects to the same silhouette as a unit sphere, at camera distance `d`.
 */
export function sphereSilhouetteRadius(distance: number): number {
  const safe = distance > 1.0001 ? distance : 1.0001
  return 1 / Math.sqrt(1 - 1 / (safe * safe))
}
