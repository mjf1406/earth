import {
  hemispheresFor,
  wrapLongitude,
  type LatLon,
  type NamedLineId,
} from "../geo-math"
import type { HemisphereSplit } from "../globe-geometry"
import type { LessonStep } from "./types"

export const HEMISPHERES_WIZARD_STEP_COUNT = 17

export const DIRECTION_PIN_A: LatLon = { lat: 8, lon: 15 }
export const DIRECTION_MARGIN_DEG = 5

export type HemisphereClickTarget =
  | "north-of-a"
  | "west-of-a"
  | "south"
  | "east"
  | "north"
  | "south-and-west"
  | "north-and-east"

export type HemispheresGlobeMarker = LatLon & {
  id: string
  label: string
  pin?: boolean
}

export type HemispheresGlobeView = {
  showEquator: boolean
  showPrimeMeridian: boolean
  showAntimeridian: boolean
  tintHemispheres: HemisphereSplit | null
  halfMarks: "top-bottom" | "left-right" | null
  markers: HemispheresGlobeMarker[]
  focusPoint: LatLon | null
  selectedLine: NamedLineId | null
}

const PLAIN: HemispheresGlobeView = {
  showEquator: false,
  showPrimeMeridian: false,
  showAntimeridian: false,
  tintHemispheres: null,
  halfMarks: null,
  markers: [],
  focusPoint: null,
  selectedLine: null,
}

const PIN_A: HemispheresGlobeMarker = {
  id: "a",
  label: "A",
  pin: true,
  ...DIRECTION_PIN_A,
}

const SOUTH_PIN_B: HemispheresGlobeMarker = {
  id: "b",
  label: "B",
  pin: true,
  lat: -18,
  lon: 15,
}

const EAST_PIN_A: HemispheresGlobeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: 8,
  lon: 0,
}

const EAST_PIN_B: HemispheresGlobeMarker = {
  id: "b",
  label: "B",
  pin: true,
  lat: 8,
  lon: 28,
}

const NORTHEAST_PIN: HemispheresGlobeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: 28,
  lon: 32,
}

const NORTHWEST_PIN: HemispheresGlobeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: 28,
  lon: -40,
}

const SOUTHEAST_PIN: HemispheresGlobeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: -22,
  lon: 32,
}

const SOUTHWEST_PIN: HemispheresGlobeMarker = {
  id: "a",
  label: "A",
  pin: true,
  lat: -18,
  lon: -48,
}

export const HEMISPHERES_GLOBE: Record<number, HemispheresGlobeView> = {
  1: {
    ...PLAIN,
    markers: [
      PIN_A,
      { id: "north", label: "North", lat: 30, lon: 15 },
      { id: "south", label: "South", lat: -14, lon: 15 },
    ],
    focusPoint: DIRECTION_PIN_A,
  },
  2: {
    ...PLAIN,
    markers: [PIN_A],
    focusPoint: DIRECTION_PIN_A,
  },
  3: {
    ...PLAIN,
    markers: [PIN_A, SOUTH_PIN_B],
    focusPoint: { lat: -4, lon: 15 },
  },
  4: {
    ...PLAIN,
    markers: [
      PIN_A,
      { id: "west", label: "West", lat: 8, lon: -8 },
      { id: "east", label: "East", lat: 8, lon: 38 },
    ],
    focusPoint: DIRECTION_PIN_A,
  },
  5: {
    ...PLAIN,
    markers: [PIN_A],
    focusPoint: DIRECTION_PIN_A,
  },
  6: {
    ...PLAIN,
    markers: [EAST_PIN_A, EAST_PIN_B],
    focusPoint: { lat: 8, lon: 14 },
  },
  7: {
    ...PLAIN,
    showEquator: true,
    focusPoint: { lat: 8, lon: -74 },
    tintHemispheres: "north-south",
    halfMarks: "top-bottom",
  },
  8: {
    ...PLAIN,
    showEquator: true,
  },
  9: {
    ...PLAIN,
    showPrimeMeridian: true,
    showAntimeridian: true,
    selectedLine: "prime-meridian",
    tintHemispheres: "east-west",
    halfMarks: "left-right",
  },
  10: {
    ...PLAIN,
    showPrimeMeridian: true,
    showAntimeridian: true,
    selectedLine: "prime-meridian",
  },
  11: {
    ...PLAIN,
    showEquator: true,
    showPrimeMeridian: true,
    markers: [NORTHEAST_PIN],
    focusPoint: { lat: NORTHEAST_PIN.lat, lon: NORTHEAST_PIN.lon },
  },
  12: {
    ...PLAIN,
    showEquator: true,
    showPrimeMeridian: true,
    markers: [NORTHWEST_PIN],
    focusPoint: { lat: NORTHWEST_PIN.lat, lon: NORTHWEST_PIN.lon },
  },
  13: {
    ...PLAIN,
    showEquator: true,
    showPrimeMeridian: true,
    markers: [SOUTHEAST_PIN],
    focusPoint: { lat: SOUTHEAST_PIN.lat, lon: SOUTHEAST_PIN.lon },
  },
  14: {
    ...PLAIN,
    showEquator: true,
    showPrimeMeridian: true,
    showAntimeridian: true,
    selectedLine: "prime-meridian",
  },
  15: {
    ...PLAIN,
    showEquator: true,
    showPrimeMeridian: true,
    markers: [SOUTHWEST_PIN],
    focusPoint: { lat: SOUTHWEST_PIN.lat, lon: SOUTHWEST_PIN.lon },
  },
  16: {
    ...PLAIN,
    showEquator: true,
  },
  17: {
    ...PLAIN,
    showEquator: true,
    showPrimeMeridian: true,
    showAntimeridian: true,
    selectedLine: "prime-meridian",
  },
}

export function hemisphereClickTarget(
  target: string,
  point: LatLon,
  pinA: LatLon = DIRECTION_PIN_A
): boolean {
  if (target === "north-of-a") {
    return point.lat >= pinA.lat + DIRECTION_MARGIN_DEG
  }
  if (target === "west-of-a") {
    return wrapLongitude(point.lon - pinA.lon) <= -DIRECTION_MARGIN_DEG
  }
  if (target === "south") return point.lat < 0
  if (target === "north") return point.lat >= 0
  if (target === "east") return wrapLongitude(point.lon) >= 0
  if (target === "south-and-west") {
    const halves = hemispheresFor(point.lat, point.lon)
    return halves.includes("south") && halves.includes("west")
  }
  if (target === "north-and-east") {
    const halves = hemispheresFor(point.lat, point.lon)
    return halves.includes("north") && halves.includes("east")
  }
  return false
}

export const HEMISPHERE_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "North and south",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "North is toward the North Pole, at the top of Earth. South is toward the South Pole, at the bottom. Pin A is on the globe. North is above the pin. South is below it.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "North of the pin",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click a spot north of pin A." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. North is toward the top of Earth, toward the North Pole.",
          },
        ],
      },
    ],
    hints: ["North is above pin A, toward the top of the globe."],
    task: { type: "click", target: "north-of-a" },
  },
  {
    id: 3,
    title: "Which way is pin B?",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Which way is pin B from pin A?" }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin B is south of pin A, toward the bottom of Earth.",
          },
        ],
      },
    ],
    hints: ["Pin B is below pin A."],
    task: {
      type: "choice",
      answer: "South",
      options: ["North", "South", "East"],
    },
  },
  {
    id: 4,
    title: "East and west",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "With north at the top, east is to the right and west is to the left. Pin A is on the globe. East is to the right of the pin. West is to the left.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 5,
    title: "West of the pin",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click a spot west of pin A." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. West is to the left when north is at the top.",
          },
        ],
      },
    ],
    hints: ["West is to the left of pin A."],
    task: { type: "click", target: "west-of-a" },
  },
  {
    id: 6,
    title: "Which way is pin B?",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Which way is pin B from pin A?" }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin B is east of pin A, to the right.",
          },
        ],
      },
    ],
    hints: ["Pin B is to the right of pin A."],
    task: {
      type: "choice",
      answer: "East",
      options: ["West", "East", "North"],
    },
  },
  {
    id: 7,
    title: "Northern and Southern",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "A " },
          { kind: "keyword", word: "hemisphere" },
          {
            kind: "text",
            text: " is half of Earth. The equator makes two hemispheres. The top half is the ",
          },
          { kind: "hemisphere", hemisphere: "north" },
          {
            kind: "text",
            text: ". The bottom half is the ",
          },
          { kind: "hemisphere", hemisphere: "south" },
          { kind: "text", text: "." },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 8,
    title: "Southern Hemisphere",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "Click the " },
          { kind: "hemisphere", hemisphere: "south" },
          { kind: "text", text: "." },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Southern Hemisphere is the bottom half of Earth, below the equator.",
          },
        ],
      },
    ],
    hints: ["The Southern Hemisphere is below the red equator line."],
    task: { type: "click", target: "south" },
  },
  {
    id: 9,
    title: "Western and Eastern",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The prime meridian and the ",
          },
          { kind: "keyword", word: "180° line" },
          {
            kind: "text",
            text: " make two more hemispheres. When the yellow line is in front of you, the left half is the ",
          },
          { kind: "hemisphere", hemisphere: "west" },
          {
            kind: "text",
            text: ". The right half is the ",
          },
          { kind: "hemisphere", hemisphere: "east" },
          { kind: "text", text: "." },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 10,
    title: "Eastern Hemisphere",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "Click the " },
          { kind: "hemisphere", hemisphere: "east" },
          { kind: "text", text: "." },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Eastern Hemisphere is the right half of Earth when the yellow prime meridian is in front of you.",
          },
        ],
      },
    ],
    hints: [
      "Keep the yellow line in front of you, then click the half on the right.",
    ],
    task: { type: "click", target: "east" },
  },
  {
    id: 11,
    title: "Two hemispheres at once",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Every place on Earth is in two hemispheres at once: one north or south of the equator, and one east or west of the prime meridian. This helps us say where a place is. Pin A is in the ",
          },
          { kind: "hemisphere", hemisphere: "north" },
          { kind: "text", text: " and the " },
          { kind: "hemisphere", hemisphere: "east" },
          { kind: "text", text: "." },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 12,
    title: "Which two hemispheres?",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Which two hemispheres is pin A in?" }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin A is north of the equator and west of the prime meridian, so it is in the Northern Hemisphere and the Western Hemisphere.",
          },
        ],
      },
    ],
    hints: [
      "Pin A is above the red equator and to the left of the yellow prime meridian.",
    ],
    task: {
      type: "choice",
      answer: "Northern and Western",
      options: [
        "Northern and Eastern",
        "Northern and Western",
        "Southern and Western",
      ],
    },
  },
  {
    id: 13,
    title: "Which two hemispheres?",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Which two hemispheres is pin A in?" }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin A is south of the equator and east of the prime meridian, so it is in the Southern Hemisphere and the Eastern Hemisphere.",
          },
        ],
      },
    ],
    hints: [
      "Pin A is below the red equator and to the right of the yellow prime meridian.",
    ],
    task: {
      type: "choice",
      answer: "Southern and Eastern",
      options: [
        "Southern and Western",
        "Southern and Eastern",
        "Northern and Eastern",
      ],
    },
  },
  {
    id: 14,
    title: "Southern and Western",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click a spot that is in both the ",
          },
          { kind: "hemisphere", hemisphere: "south" },
          { kind: "text", text: " and the " },
          { kind: "hemisphere", hemisphere: "west" },
          { kind: "text", text: "." },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. That spot is below the equator and on the left of the prime meridian.",
          },
        ],
      },
    ],
    hints: [
      "Look below the red equator and to the left of the yellow prime meridian.",
    ],
    task: { type: "click", target: "south-and-west" },
  },
  {
    id: 15,
    title: "Which two hemispheres?",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Which two hemispheres is pin A in?" }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Pin A is south of the equator and west of the prime meridian, so it is in the Southern Hemisphere and the Western Hemisphere.",
          },
        ],
      },
    ],
    hints: [
      "Pin A is below the red equator and to the left of the yellow prime meridian.",
    ],
    task: {
      type: "choice",
      answer: "Southern and Western",
      options: [
        "Northern and Western",
        "Southern and Western",
        "Southern and Eastern",
      ],
    },
  },
  {
    id: 16,
    title: "Northern Hemisphere",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "Click the " },
          { kind: "hemisphere", hemisphere: "north" },
          { kind: "text", text: "." },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Northern Hemisphere is the top half of Earth, above the equator.",
          },
        ],
      },
    ],
    hints: ["The Northern Hemisphere is above the red equator line."],
    task: { type: "click", target: "north" },
  },
  {
    id: 17,
    title: "Northern and Eastern",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click a spot that is in both the ",
          },
          { kind: "hemisphere", hemisphere: "north" },
          { kind: "text", text: " and the " },
          { kind: "hemisphere", hemisphere: "east" },
          { kind: "text", text: "." },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. That spot is above the equator and on the right of the prime meridian.",
          },
        ],
      },
    ],
    hints: [
      "Look above the red equator and to the right of the yellow prime meridian.",
    ],
    task: { type: "click", target: "north-and-east" },
  },
]
