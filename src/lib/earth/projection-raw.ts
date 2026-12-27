import {
  geoAzimuthalEquidistant,
  geoProjection,
  type GeoProjection,
  type GeoRawProjection,
} from "d3-geo"

const HALF_PI = Math.PI / 2

export const orteliusRaw: GeoRawProjection = (lambda, phi) => {
  if (lambda === 0) return [0, phi]

  const absLambda = Math.abs(lambda)
  const sign = Math.sign(lambda)

  if (absLambda <= HALF_PI) {
    const focus = 0.5 * ((Math.PI * Math.PI) / (4 * absLambda) + absLambda)
    const inner = Math.max(0, focus * focus - phi * phi)
    return [sign * (absLambda - focus + Math.sqrt(inner)), phi]
  }

  const inner = Math.max(0, HALF_PI * HALF_PI - phi * phi)
  return [sign * (Math.sqrt(inner) + absLambda - HALF_PI), phi]
}

export function geoOrtelius(): GeoProjection {
  return geoProjection(orteliusRaw).precision(0.1)
}

export function geoGottGoldbergVanderbeiHemispheres(): [
  GeoProjection,
  GeoProjection,
] {
  return [
    geoAzimuthalEquidistant().rotate([0, -90]).clipAngle(90),
    geoAzimuthalEquidistant().rotate([180, 90]).clipAngle(90),
  ]
}
