import {
  geoCircle,
  geoEqualEarth,
  geoGnomonic,
  geoMercator,
  geoStereographic,
  geoTransverseMercator,
  type GeoPermissibleObjects,
  type GeoProjection,
} from "d3-geo"
import {
  geoBoggs,
  geoCylindricalEqualArea,
  geoPeirceQuincuncial,
  geoVanDerGrinten,
} from "d3-geo-projection"

import {
  geoGottGoldbergVanderbeiHemispheres,
  geoOrtelius,
} from "@/lib/earth/projection-raw"

export const MAP_PROJECTIONS_LEARN_MORE_URL =
  "https://en.wikipedia.org/wiki/List_of_map_projections"

export const EQUAL_EARTH_UN_NOTE = {
  text: "The United Nations now promotes this map.",
  href: "https://www.cnn.com/2026/09/04/world/un-vote-new-world-map-intl-scli",
} as const

export type ProjectionId =
  | "gott-goldberg-vanderbei"
  | "equal-earth"
  | "gall-peters"
  | "boggs-eumorphic"
  | "van-der-grinten"
  | "peirce-quincuncial"
  | "gauss-kruger"
  | "mercator"
  | "ortelius-oval"
  | "stereographic"
  | "gnomonic"

export type ClassroomProjection = {
  id: ProjectionId
  name: string
  year: string
  note?: {
    text: string
    href: string
  }
  create: () => GeoProjection
  fitObject: GeoPermissibleObjects
  layout?: "world" | "hemispheres"
  polarRings?: boolean
}

const SPHERE: GeoPermissibleObjects = { type: "Sphere" }
const GNOMONIC_CLIP_DEGREES = 60

export const CLASSROOM_PROJECTIONS: ClassroomProjection[] = [
  {
    id: "gott-goldberg-vanderbei",
    name: "Gott, Goldberg and Vanderbei’s",
    year: "2021",
    create: () => geoGottGoldbergVanderbeiHemispheres()[0],
    fitObject: SPHERE,
    layout: "hemispheres",
    polarRings: false,
  },
  {
    id: "equal-earth",
    name: "Equal Earth",
    year: "2018",
    note: EQUAL_EARTH_UN_NOTE,
    create: () => geoEqualEarth(),
    fitObject: SPHERE,
  },
  {
    id: "gall-peters",
    name: "Gall–Peters",
    year: "1973",
    create: () => geoCylindricalEqualArea().parallel(45),
    fitObject: SPHERE,
  },
  {
    id: "boggs-eumorphic",
    name: "Boggs eumorphic",
    year: "1929",
    create: () => geoBoggs(),
    fitObject: SPHERE,
  },
  {
    id: "van-der-grinten",
    name: "Van der Grinten",
    year: "1904",
    create: () => geoVanDerGrinten(),
    fitObject: SPHERE,
  },
  {
    id: "peirce-quincuncial",
    name: "Peirce quincuncial",
    year: "1879",
    create: () => geoPeirceQuincuncial(),
    fitObject: SPHERE,
    polarRings: false,
  },
  {
    id: "gauss-kruger",
    name: "Gauss–Krüger",
    year: "1822",
    create: () => geoTransverseMercator(),
    fitObject: SPHERE,
  },
  {
    id: "mercator",
    name: "Mercator",
    year: "1569",
    create: () => geoMercator(),
    fitObject: SPHERE,
  },
  {
    id: "ortelius-oval",
    name: "Ortelius oval",
    year: "1540",
    create: () => geoOrtelius(),
    fitObject: SPHERE,
  },
  {
    id: "stereographic",
    name: "Stereographic",
    year: "150 BC",
    create: () =>
      geoStereographic().rotate([-20, -12]).clipAngle(140).precision(0.2),
    fitObject: SPHERE,
  },
  {
    id: "gnomonic",
    name: "Gnomonic",
    year: "580 BC",
    create: () =>
      geoGnomonic()
        .rotate([-20, -12])
        .clipAngle(GNOMONIC_CLIP_DEGREES)
        .precision(0.2),
    fitObject: geoCircle().center([20, 12]).radius(GNOMONIC_CLIP_DEGREES)(),
  },
]

export function projectionCaption(projection: ClassroomProjection): string {
  return `${projection.name}, ${projection.year}`
}
