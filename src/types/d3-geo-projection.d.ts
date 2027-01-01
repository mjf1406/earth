declare module "d3-geo-projection" {
  import type { GeoProjection, GeoRawProjection } from "d3-geo"

  export interface GeoCylindricalEqualAreaProjection extends GeoProjection {
    parallel(): number
    parallel(parallel: number): this
  }

  export function geoBoggs(): GeoProjection
  export function geoVanDerGrinten(): GeoProjection
  export function geoPeirceQuincuncial(): GeoProjection
  export function geoSinusoidal(): GeoProjection
  export function geoMollweide(): GeoProjection
  export function geoCylindricalEqualArea(): GeoCylindricalEqualAreaProjection
  export function geoCylindricalEqualAreaRaw(phi0: number): GeoRawProjection
  export const geoBoggsRaw: GeoRawProjection
  export const geoVanDerGrintenRaw: GeoRawProjection
  export const geoSinusoidalRaw: GeoRawProjection
  export const geoMollweideRaw: GeoRawProjection
}
