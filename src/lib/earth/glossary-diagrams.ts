import antimeridianSvg from "../../education/antimeridian.svg?raw"
import compassDirectionSvg from "../../education/compass-direction.svg?raw"
import coordinatesSvg from "../../education/coordinates.svg?raw"
import crustSvg from "../../education/crust.svg?raw"
import degreeSvg from "../../education/degree.svg?raw"
import earthquakeSvg from "../../education/earthquake.svg?raw"
import equatorSvg from "../../education/equator.svg?raw"
import faultSvg from "../../education/fault.svg?raw"
import fossilSvg from "../../education/fossil.svg?raw"
import hemisphereSvg from "../../education/hemisphere.svg?raw"
import imaginaryLineSvg from "../../education/imaginary-line.svg?raw"
import latitudeSvg from "../../education/latitude.svg?raw"
import longitudeSvg from "../../education/longitude.svg?raw"
import mantleSvg from "../../education/mantle.svg?raw"
import mapProjectionSvg from "../../education/map-projection.svg?raw"
import midOceanRidgeSvg from "../../education/mid-ocean-ridge.svg?raw"
import oblateSpheroidSvg from "../../education/oblate-spheroid.svg?raw"
import plateBoundarySvg from "../../education/plate-boundary.svg?raw"
import poleSvg from "../../education/pole.svg?raw"
import primeMeridianSvg from "../../education/prime-meridian.svg?raw"
import ringOfFireSvg from "../../education/ring-of-fire.svg?raw"
import satelliteSvg from "../../education/satellite.svg?raw"
import scaleSvg from "../../education/scale.svg?raw"
import seaLevelSvg from "../../education/sea-level.svg?raw"
import tectonicPlateSvg from "../../education/tectonic-plate.svg?raw"
import trenchSvg from "../../education/trench.svg?raw"
import volcanoSvg from "../../education/volcano.svg?raw"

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
  crust: "crust.svg",
  mantle: "mantle.svg",
  "tectonic plate": "tectonic-plate.svg",
  "mid-ocean ridge": "mid-ocean-ridge.svg",
  fossil: "fossil.svg",
  "plate boundary": "plate-boundary.svg",
  fault: "fault.svg",
  earthquake: "earthquake.svg",
  volcano: "volcano.svg",
  "Ring of Fire": "ring-of-fire.svg",
  "sea level": "sea-level.svg",
  pole: "pole.svg",
  "180° line": "antimeridian.svg",
  "compass direction": "compass-direction.svg",
  scale: "scale.svg",
  satellite: "satellite.svg",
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
  crust: crustSvg,
  mantle: mantleSvg,
  "tectonic plate": tectonicPlateSvg,
  "mid-ocean ridge": midOceanRidgeSvg,
  fossil: fossilSvg,
  "plate boundary": plateBoundarySvg,
  fault: faultSvg,
  earthquake: earthquakeSvg,
  volcano: volcanoSvg,
  "Ring of Fire": ringOfFireSvg,
  "sea level": seaLevelSvg,
  pole: poleSvg,
  "180° line": antimeridianSvg,
  "compass direction": compassDirectionSvg,
  scale: scaleSvg,
  satellite: satelliteSvg,
} as const satisfies Record<GlossaryDiagramWord, string>

export function glossaryDiagram(word: GlossaryWord): string | undefined {
  if (word in GLOSSARY_DIAGRAMS) {
    return GLOSSARY_DIAGRAMS[word as GlossaryDiagramWord]
  }
  return undefined
}
