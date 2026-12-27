import {
  geoAzimuthalEquidistant,
  geoEquirectangular,
  geoMercator,
  geoNaturalEarth1,
  geoOrthographic,
  type GeoProjection,
} from "d3-geo"

export type ProjectionId =
  | "orthographic"
  | "equirectangular"
  | "mercator"
  | "natural-earth"
  | "azimuthal-equidistant"

export type ClassroomProjection = {
  id: ProjectionId
  name: string
  create: () => GeoProjection
}

export const CLASSROOM_PROJECTIONS: ClassroomProjection[] = [
  {
    id: "orthographic",
    name: "Orthographic",
    create: () => geoOrthographic().rotate([-20, -12]),
  },
  {
    id: "equirectangular",
    name: "Equirectangular",
    create: () => geoEquirectangular(),
  },
  {
    id: "mercator",
    name: "Mercator",
    create: () => geoMercator(),
  },
  {
    id: "natural-earth",
    name: "Natural Earth",
    create: () => geoNaturalEarth1(),
  },
  {
    id: "azimuthal-equidistant",
    name: "Azimuthal equidistant",
    create: () => geoAzimuthalEquidistant().rotate([0, -90]),
  },
]
