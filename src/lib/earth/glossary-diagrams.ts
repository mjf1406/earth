import coordinatesSvg from "../../education/coordinates.svg?raw"
import degreeSvg from "../../education/degree.svg?raw"
import equatorSvg from "../../education/equator.svg?raw"
import hemisphereSvg from "../../education/hemisphere.svg?raw"
import imaginaryLineSvg from "../../education/imaginary-line.svg?raw"
import latitudeSvg from "../../education/latitude.svg?raw"
import longitudeSvg from "../../education/longitude.svg?raw"
import mapProjectionSvg from "../../education/map-projection.svg?raw"
import oblateSpheroidSvg from "../../education/oblate-spheroid.svg?raw"
import primeMeridianSvg from "../../education/prime-meridian.svg?raw"
import trenchSvg from "../../education/trench.svg?raw"

import type { GlossaryWord } from "./glossary"

export const GLOSSARY_DIAGRAM_FILES = {
  equator: "equator.svg",
  "prime meridian": "prime-meridian.svg",
  latitude: "latitude.svg",
  longitude: "longitude.svg",
  degree: "degree.svg",
  coordinates: "coordinates.svg",
  hemisphere: "hemisphere.svg",
  "imaginary line": "imaginary-line.svg",
  trench: "trench.svg",
  "map projection": "map-projection.svg",
  "oblate spheroid": "oblate-spheroid.svg",
} as const satisfies Partial<Record<GlossaryWord, string>>

export type GlossaryDiagramWord = keyof typeof GLOSSARY_DIAGRAM_FILES

export const GLOSSARY_DIAGRAMS = {
  equator: equatorSvg,
  "prime meridian": primeMeridianSvg,
  latitude: latitudeSvg,
  longitude: longitudeSvg,
  degree: degreeSvg,
  coordinates: coordinatesSvg,
  hemisphere: hemisphereSvg,
  "imaginary line": imaginaryLineSvg,
  trench: trenchSvg,
  "map projection": mapProjectionSvg,
  "oblate spheroid": oblateSpheroidSvg,
} as const satisfies Record<GlossaryDiagramWord, string>

export function glossaryDiagram(word: GlossaryWord): string | undefined {
  if (word in GLOSSARY_DIAGRAMS) {
    return GLOSSARY_DIAGRAMS[word as GlossaryDiagramWord]
  }
  return undefined
}
