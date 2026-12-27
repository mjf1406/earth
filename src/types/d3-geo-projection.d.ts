declare module "d3-geo-projection" {
  import type { GeoProjection } from "d3-geo"

  export function geoBoggs(): GeoProjection
  export function geoVanDerGrinten(): GeoProjection
  export function geoPeirceQuincuncial(): GeoProjection
}
