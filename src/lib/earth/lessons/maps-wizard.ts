import type { ContinentId } from "../geo-math"
import type { MapCircle, MapHighlight } from "../draw-map"
import type { MorphKind } from "../map-morph"
import type { LessonStep } from "./types"

export const MAPS_WIZARD_STEP_COUNT = 15

export const GREENLAND_HIGHLIGHT: MapHighlight = {
  name: "Greenland",
  fill: "#F0E442",
}

export const AFRICA_HIGHLIGHT: { id: ContinentId; fill: string } = {
  id: "africa",
  fill: "#D55E00",
}

export const MAP_CIRCLES: MapCircle[] = [
  { lat: 0, lon: -150, radiusDeg: 8 },
  { lat: 0, lon: -90, radiusDeg: 8 },
  { lat: 0, lon: -30, radiusDeg: 8 },
  { lat: 0, lon: 20, radiusDeg: 8 },
  { lat: 0, lon: 80, radiusDeg: 8 },
  { lat: 0, lon: 140, radiusDeg: 8 },
  { lat: 40, lon: -100, radiusDeg: 8 },
  { lat: 40, lon: -40, radiusDeg: 8 },
  { lat: 40, lon: 20, radiusDeg: 8 },
  { lat: 40, lon: 90, radiusDeg: 8 },
  { lat: -40, lon: -60, radiusDeg: 8 },
  { lat: -40, lon: 20, radiusDeg: 8 },
  { lat: -40, lon: 134, radiusDeg: 8 },
  { lat: 70, lon: -40, radiusDeg: 8 },
  { lat: 70, lon: 20, radiusDeg: 8 },
  { lat: 70, lon: 100, radiusDeg: 8 },
  { lat: -70, lon: 0, radiusDeg: 8 },
  { lat: -70, lon: 140, radiusDeg: 8 },
]

export type MapsScreen = {
  kind: MorphKind
  circles: boolean
  highlightGreenland: boolean
  highlightAfrica: boolean
  showReferenceLines: boolean
  autoRotate: boolean
}

const GLOBE: MapsScreen = {
  kind: "globe",
  circles: false,
  highlightGreenland: false,
  highlightAfrica: false,
  showReferenceLines: false,
  autoRotate: true,
}

const MERCATOR: MapsScreen = {
  kind: "mercator",
  circles: false,
  highlightGreenland: false,
  highlightAfrica: false,
  showReferenceLines: true,
  autoRotate: false,
}

const EQUAL_EARTH: MapsScreen = {
  kind: "equal-earth",
  circles: false,
  highlightGreenland: false,
  highlightAfrica: false,
  showReferenceLines: true,
  autoRotate: false,
}

export const MAPS_SCREEN: Record<number, MapsScreen> = {
  1: GLOBE,
  2: { ...GLOBE, autoRotate: true },
  3: { ...GLOBE, autoRotate: false },
  4: MERCATOR,
  5: MERCATOR,
  6: { ...MERCATOR, circles: true },
  7: MERCATOR,
  8: {
    ...MERCATOR,
    highlightGreenland: true,
    highlightAfrica: true,
  },
  9: EQUAL_EARTH,
  10: {
    ...EQUAL_EARTH,
    highlightGreenland: true,
    highlightAfrica: true,
  },
  11: EQUAL_EARTH,
  12: { ...EQUAL_EARTH, circles: true },
  13: {
    ...EQUAL_EARTH,
    highlightGreenland: true,
    highlightAfrica: true,
  },
  14: MERCATOR,
  15: { ...GLOBE, autoRotate: true },
}

export function mapsClickTarget(
  target: string,
  hit: { countryName: string | null; continent: ContinentId | null }
): boolean {
  if (target === "greenland") return hit.countryName === "Greenland"
  if (target === "africa") return hit.continent === "africa"
  return false
}

export const MAPS_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "You have used a globe",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "You have used a globe to find lines, continents, oceans, and places. A globe is round, like Earth.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "A globe is hard on paper",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "A globe is not good for paper. Paper is flat. To put Earth on paper, we make a ",
          },
          { kind: "keyword", word: "map projection" },
          {
            kind: "text",
            text: ". A map projection is a flat map of the round Earth. It has two dimensions, length and width.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 3,
    title: "A round peel",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Can a round orange peel lie flat without tearing or stretching?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "No. A round peel has to tear or stretch to lie flat. A flat map of Earth has to change something too.",
          },
        ],
      },
    ],
    hints: [
      "Try to picture peeling an orange and pressing the peel onto a table.",
    ],
    task: {
      type: "choice",
      answer: "No",
      options: ["Yes", "No"],
    },
  },
  {
    id: 4,
    title: "The Mercator map",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Watch the globe turn into a Mercator map. Gerardus Mercator made this map in 1569 for sailors.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 5,
    title: "Compass directions",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "A Mercator map keeps ",
          },
          { kind: "keyword", word: "compass direction" },
          {
            kind: "text",
            text: "s true. North is straight up. East is straight right. Sailors could draw a straight line and follow it.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 6,
    title: "Circles that grow",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "These circles are the same size on the globe. On a Mercator map, the circles grow near the poles.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 7,
    title: "Find Greenland",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click Greenland.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Greenland is the big island northeast of North America.",
          },
        ],
      },
    ],
    hints: ["Look near the top of the map, between North America and Europe."],
    task: { type: "click", target: "greenland" },
  },
  {
    id: 8,
    title: "Which is really bigger?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Greenland and Africa are highlighted. On this map they look almost the same size. Which is really bigger?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Africa is really bigger. Africa is about 14 times as big as Greenland.",
          },
        ],
      },
    ],
    hints: ["Greenland looks huge on a Mercator map because it is far north."],
    task: {
      type: "choice",
      answer: "Africa",
      options: ["Greenland", "Africa", "They are the same size"],
    },
  },
  {
    id: 9,
    title: "The Equal Earth map",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Watch the globe turn into an Equal Earth map. This map was made in 2018.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 10,
    title: "Sizes stay true",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "An Equal Earth map keeps sizes true. Greenland and Africa are highlighted again. Africa looks much bigger, because it really is.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 11,
    title: "Find Africa",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click Africa.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Africa is the large continent south of Europe.",
          },
        ],
      },
    ],
    hints: ["Look below Europe, in the middle of the map."],
    task: { type: "click", target: "africa" },
  },
  {
    id: 12,
    title: "Circles that squash",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "These circles keep their size on an Equal Earth map, but they get squashed. The map keeps size true by changing shape.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 13,
    title: "Which map keeps sizes true?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which map keeps sizes true?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Equal Earth keeps sizes true.",
          },
        ],
      },
    ],
    hints: ["On this map, Africa looks much bigger than Greenland."],
    task: {
      type: "choice",
      answer: "Equal Earth",
      options: ["Mercator", "Equal Earth"],
    },
  },
  {
    id: 14,
    title: "Which map keeps directions true?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which map keeps compass directions true?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Mercator keeps compass directions true.",
          },
        ],
      },
    ],
    hints: [
      "Sailors used this map so a straight line kept the same compass direction.",
    ],
    task: {
      type: "choice",
      answer: "Mercator",
      options: ["Equal Earth", "Mercator"],
    },
  },
  {
    id: 15,
    title: "Every flat map changes something",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Every flat map changes something. Mercator keeps directions true and stretches sizes. Equal Earth keeps sizes true and squashes shapes. A globe keeps shapes and sizes much better than a flat map.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
]
