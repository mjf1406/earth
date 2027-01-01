import {
  CONTINENT_IDS,
  CONTINENT_LABELS,
  OCEAN_IDS,
  OCEAN_LABELS,
} from "@/lib/earth/geo-math"
import {
  GLOSSARY_DIAGRAM_FILES,
  type GlossaryDiagramWord,
} from "@/lib/earth/glossary-diagrams"
import { CLASSROOM_PROJECTIONS } from "@/lib/earth/projections"

import type { ExportCatalogItem, ExportTheme, ExportTopic } from "./types"

function still(
  item: Omit<ExportCatalogItem, "kind" | "license"> & {
    license?: ExportCatalogItem["license"]
  }
): ExportCatalogItem {
  return { kind: "still", license: "by-nc-4.0", ...item }
}

export function glossaryDiagramImageKey(
  word: string,
  theme: ExportTheme
): string {
  return `glossary-diagram:${word}:${theme}`
}

function glossaryDiagramId(word: string): string {
  return `glossary-${word
    .toLowerCase()
    .replaceAll("°", "")
    .replaceAll(" ", "-")}`
}

function glossaryDiagramTitle(word: GlossaryDiagramWord): string {
  if (word === "Ring of Fire" || word === "180° line") return word
  return `${word[0]!.toUpperCase()}${word.slice(1)}`
}

const glossaryStills: ExportCatalogItem[] = (
  Object.keys(GLOSSARY_DIAGRAM_FILES) as GlossaryDiagramWord[]
).map((word) =>
  still({
    id: glossaryDiagramId(word),
    title: glossaryDiagramTitle(word),
    topic: "glossary",
    scene: "diagram",
    customizable: false,
    keywords: [
      word.toLowerCase(),
      "glossary",
      "diagram",
      ...word.toLowerCase().split(/\s+/),
    ],
    preset: { diagram: word },
  })
)

function animation(
  item: Omit<ExportCatalogItem, "kind" | "license" | "customizable"> & {
    customizable?: boolean
  }
): ExportCatalogItem {
  return {
    kind: "animation",
    license: "by-nc-4.0",
    customizable: item.customizable ?? true,
    ...item,
  }
}

const continentStills: ExportCatalogItem[] = CONTINENT_IDS.map((id) =>
  still({
    id: `continent-${id}`,
    title: CONTINENT_LABELS[id],
    topic: "continents",
    scene: "map",
    customizable: true,
    keywords: [CONTINENT_LABELS[id].toLowerCase(), "continent", "map"],
    preset: { highlightContinent: id, labels: true, view: "map" },
  })
)

const oceanStills: ExportCatalogItem[] = OCEAN_IDS.map((id) =>
  still({
    id: `ocean-${id}`,
    title: OCEAN_LABELS[id],
    topic: "oceans",
    scene: "map",
    customizable: true,
    keywords: [OCEAN_LABELS[id].toLowerCase(), "ocean", "map"],
    preset: { highlightOcean: id, labels: true, view: "map" },
  })
)

const projectionStills: ExportCatalogItem[] = CLASSROOM_PROJECTIONS.map(
  (projection) =>
    still({
      id: `projection-${projection.id}`,
      title: `${projection.name}, ${projection.year}`,
      topic: "maps",
      scene: "map",
      customizable: true,
      keywords: [
        projection.name.toLowerCase(),
        projection.id,
        "projection",
        "map",
      ],
      preset: { projection: projection.id, view: "map", grid: true },
    })
)

export const EXPORT_CATALOG: readonly ExportCatalogItem[] = [
  still({
    id: "lines-equator",
    title: "The equator",
    topic: "lines",
    scene: "globe",
    customizable: true,
    keywords: ["equator", "line", "globe"],
    preset: { equator: true, labels: true },
  }),
  still({
    id: "lines-prime-meridian",
    title: "The prime meridian",
    topic: "lines",
    scene: "globe",
    customizable: true,
    keywords: ["prime meridian", "line", "globe"],
    preset: { primeMeridian: true, labels: true },
  }),
  still({
    id: "lines-equator-prime-meridian",
    title: "Equator and prime meridian",
    topic: "lines",
    scene: "globe",
    customizable: true,
    keywords: ["equator", "prime meridian", "lines"],
    preset: { equator: true, primeMeridian: true, labels: true },
  }),
  still({
    id: "lines-tropics-circles",
    title: "Tropics and polar circles",
    topic: "lines",
    scene: "globe",
    customizable: true,
    keywords: ["tropic", "arctic", "antarctic", "circles"],
    preset: { tropics: true, polarCircles: true, labels: true },
  }),
  still({
    id: "lines-date-line",
    title: "International Date Line",
    topic: "lines",
    scene: "globe",
    customizable: true,
    keywords: ["date line", "180"],
    preset: { dateLine: true, labels: true, lon: -160 },
  }),
  still({
    id: "hemispheres-north-south",
    title: "Northern and Southern Hemispheres",
    topic: "hemispheres",
    scene: "globe",
    customizable: true,
    keywords: ["hemisphere", "north", "south", "equator"],
    preset: {
      equator: true,
      hemisphereTint: "north-south",
      labels: true,
    },
  }),
  still({
    id: "hemispheres-east-west",
    title: "Eastern and Western Hemispheres",
    topic: "hemispheres",
    scene: "globe",
    customizable: true,
    keywords: ["hemisphere", "east", "west", "prime meridian"],
    preset: {
      primeMeridian: true,
      hemisphereTint: "east-west",
      labels: true,
    },
  }),
  still({
    id: "hemispheres-north-south-split",
    title: "North and south split",
    topic: "hemispheres",
    scene: "globe",
    customizable: true,
    keywords: ["hemisphere", "split", "north", "south"],
    preset: {
      equator: true,
      hemisphereTint: "north-south",
      split: "north-south",
      splitAmount: 1,
      labels: true,
    },
  }),
  still({
    id: "hemispheres-east-west-split",
    title: "East and west split",
    topic: "hemispheres",
    scene: "globe",
    customizable: true,
    keywords: ["hemisphere", "split", "east", "west"],
    preset: {
      primeMeridian: true,
      hemisphereTint: "east-west",
      split: "east-west",
      splitAmount: 1,
      labels: true,
    },
  }),
  still({
    id: "hemispheres-all-four",
    title: "All four hemispheres",
    topic: "hemispheres",
    scene: "globe",
    customizable: true,
    keywords: ["hemisphere", "four", "north", "south", "east", "west"],
    preset: {
      equator: true,
      primeMeridian: true,
      hemisphereTint: "all",
      labels: true,
    },
  }),
  still({
    id: "continents-world-map",
    title: "Continents on a world map",
    topic: "continents",
    scene: "map",
    customizable: true,
    keywords: ["continents", "map", "labeled"],
    preset: { labels: true, view: "map", continentFills: true },
  }),
  still({
    id: "continents-globe",
    title: "Continents on a globe",
    topic: "continents",
    scene: "globe",
    customizable: true,
    keywords: ["continents", "globe", "labeled"],
    preset: { labels: true, continentFills: true },
  }),
  ...continentStills,
  still({
    id: "continents-blank",
    title: "Blank continent outline map",
    topic: "continents",
    scene: "map",
    customizable: true,
    keywords: ["continents", "blank", "outline", "worksheet"],
    preset: { blank: true, view: "map", labels: false },
  }),
  still({
    id: "oceans-world-map",
    title: "Oceans on a world map",
    topic: "oceans",
    scene: "map",
    customizable: true,
    keywords: ["oceans", "map", "labeled"],
    preset: { labels: true, view: "map", oceanFills: true },
  }),
  still({
    id: "oceans-world-ocean",
    title: "One world ocean",
    topic: "oceans",
    scene: "map",
    customizable: true,
    keywords: ["world ocean", "one ocean"],
    preset: { labels: true, view: "map", highlightOcean: "world" },
  }),
  ...oceanStills,
  still({
    id: "oceans-blank",
    title: "Blank ocean outline map",
    topic: "oceans",
    scene: "map",
    customizable: true,
    keywords: ["oceans", "blank", "outline", "worksheet"],
    preset: { blank: true, view: "map", labels: false },
  }),
  still({
    id: "grid-latitude",
    title: "Latitude lines",
    topic: "latitude-longitude",
    scene: "globe",
    customizable: true,
    keywords: ["latitude", "parallels"],
    preset: { latitudeLines: true, equator: true, labels: true },
  }),
  still({
    id: "grid-longitude",
    title: "Longitude lines",
    topic: "latitude-longitude",
    scene: "globe",
    customizable: true,
    keywords: ["longitude", "meridians"],
    preset: { longitudeLines: true, primeMeridian: true, labels: true },
  }),
  still({
    id: "grid-labeled",
    title: "Labeled latitude and longitude grid",
    topic: "latitude-longitude",
    scene: "globe",
    customizable: true,
    keywords: ["grid", "latitude", "longitude", "labeled"],
    preset: {
      latitudeLines: true,
      longitudeLines: true,
      equator: true,
      primeMeridian: true,
      labels: true,
      degreeLabels: true,
    },
  }),
  ...projectionStills,
  still({
    id: "real-earth-squish",
    title: "Earth’s squished shape",
    topic: "real-earth",
    scene: "squish",
    customizable: true,
    keywords: ["squish", "oblate", "shape"],
    preset: { shape: "exaggerated" },
  }),
  still({
    id: "real-earth-day",
    title: "Earth from space, daytime",
    topic: "real-earth",
    scene: "photo",
    customizable: false,
    license: "nasa",
    keywords: ["nasa", "blue marble", "day"],
    artSrc: "/textures/real-earth/day.jpg",
  }),
  still({
    id: "real-earth-night",
    title: "Earth at night",
    topic: "real-earth",
    scene: "photo",
    customizable: false,
    license: "nasa",
    keywords: ["nasa", "black marble", "night"],
    artSrc: "/textures/real-earth/night.jpg",
  }),
  still({
    id: "real-earth-clouds",
    title: "Earth’s clouds",
    topic: "real-earth",
    scene: "photo",
    customizable: false,
    license: "nasa",
    keywords: ["nasa", "clouds"],
    artSrc: "/textures/real-earth/clouds.jpg",
  }),
  still({
    id: "real-earth-1972",
    title: "The Blue Marble, 1972",
    topic: "real-earth",
    scene: "photo",
    customizable: false,
    license: "nasa",
    keywords: ["nasa", "apollo", "1972"],
    artSrc: "/textures/real-earth/blue-marble-1972.jpg",
  }),
  ...glossaryStills,
  animation({
    id: "lines-spin",
    title: "Globe spinning with named lines",
    topic: "lines",
    scene: "globe",
    keywords: ["spin", "equator", "prime meridian", "animation"],
    preset: { equator: true, primeMeridian: true, labels: true },
    animation: { durationSec: 8, fps: 24, kind: "spin" },
  }),
  animation({
    id: "lines-draw-on",
    title: "Named lines drawing on",
    topic: "lines",
    scene: "globe",
    keywords: ["draw", "equator", "prime meridian", "animation"],
    preset: {
      equator: true,
      primeMeridian: true,
      tropics: true,
      polarCircles: true,
      dateLine: true,
      labels: true,
    },
    animation: { durationSec: 6, fps: 24, kind: "draw-lines" },
  }),
  animation({
    id: "hemispheres-split-north-south",
    title: "North and south hemispheres splitting",
    topic: "hemispheres",
    scene: "globe",
    keywords: ["split", "north", "south", "animation"],
    preset: {
      equator: true,
      hemisphereTint: "north-south",
      split: "north-south",
      labels: true,
    },
    animation: { durationSec: 6, fps: 24, kind: "split" },
  }),
  animation({
    id: "hemispheres-split-east-west",
    title: "East and west hemispheres splitting",
    topic: "hemispheres",
    scene: "globe",
    keywords: ["split", "east", "west", "animation"],
    preset: {
      primeMeridian: true,
      hemisphereTint: "east-west",
      split: "east-west",
      labels: true,
    },
    animation: { durationSec: 6, fps: 24, kind: "split" },
  }),
  animation({
    id: "continents-highlight",
    title: "Continents highlighting in turn",
    topic: "continents",
    scene: "map",
    keywords: ["continents", "highlight", "animation"],
    preset: { labels: true, view: "map", continentFills: true },
    animation: { durationSec: 8, fps: 24, kind: "highlight-cycle" },
  }),
  animation({
    id: "oceans-highlight",
    title: "Oceans highlighting in turn",
    topic: "oceans",
    scene: "map",
    keywords: ["oceans", "highlight", "animation"],
    preset: { labels: true, view: "map", oceanFills: true },
    animation: { durationSec: 8, fps: 24, kind: "highlight-cycle" },
  }),
  animation({
    id: "grid-build",
    title: "Latitude and longitude grid building up",
    topic: "latitude-longitude",
    scene: "globe",
    keywords: ["grid", "build", "animation"],
    preset: { labels: true, degreeLabels: true },
    animation: { durationSec: 6, fps: 24, kind: "grid-build" },
  }),
  animation({
    id: "maps-unroll-equirectangular",
    title: "Globe unrolling to an equirectangular map",
    topic: "maps",
    scene: "morph",
    keywords: ["unroll", "equirectangular", "animation"],
    preset: { morphKind: "equirectangular" },
    animation: { durationSec: 8, fps: 24, kind: "morph" },
  }),
  animation({
    id: "maps-unroll-mercator",
    title: "Globe unrolling to a Mercator map",
    topic: "maps",
    scene: "morph",
    keywords: ["unroll", "mercator", "animation"],
    preset: { morphKind: "mercator" },
    animation: { durationSec: 8, fps: 24, kind: "morph" },
  }),
  animation({
    id: "real-earth-squish-motion",
    title: "Sphere squishing into Earth’s shape",
    topic: "real-earth",
    scene: "squish",
    keywords: ["squish", "animation"],
    preset: { shape: "sphere" },
    animation: { durationSec: 6, fps: 24, kind: "squish" },
  }),
]

export function catalogItemById(id: string): ExportCatalogItem | undefined {
  return EXPORT_CATALOG.find((item) => item.id === id)
}

export function catalogMatchesQuery(
  item: ExportCatalogItem,
  query: string
): boolean {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  if (item.title.toLowerCase().includes(needle)) return true
  if (item.topic.includes(needle)) return true
  return item.keywords.some((keyword) => keyword.includes(needle))
}

export function catalogTopics(): ExportTopic[] {
  return [...new Set(EXPORT_CATALOG.map((item) => item.topic))]
}
