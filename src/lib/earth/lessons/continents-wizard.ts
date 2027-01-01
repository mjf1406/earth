import { CONTINENT_IDS, CONTINENT_LABELS, type ContinentId } from "../geo-math"
import type { LessonStep } from "./types"

export const CONTINENTS_WIZARD_STEP_COUNT = 26

export type ContinentsScreen =
  | {
      kind: "shapes"
      continents: ContinentId[]
      labels: boolean
      referenceLines: boolean
    }
  | { kind: "globe" }

const ALL_SHAPES: ContinentsScreen = {
  kind: "shapes",
  continents: CONTINENT_IDS,
  labels: true,
  referenceLines: false,
}

function shapeScreen(
  continent: ContinentId,
  labels: boolean
): ContinentsScreen {
  return {
    kind: "shapes",
    continents: [continent],
    labels,
    referenceLines: labels,
  }
}

const GLOBE: ContinentsScreen = { kind: "globe" }

export const CONTINENT_NAME_QUIZ_ORDER: ContinentId[] = [
  "africa",
  "north-america",
  "europe",
  "australia",
  "south-america",
  "antarctica",
  "asia",
]

export const CONTINENT_SIZE_CLICK_ORDER: ContinentId[] = [
  "asia",
  "africa",
  "north-america",
  "south-america",
  "antarctica",
  "europe",
  "australia",
]

const CONTINENT_NAMES_ALPHA = CONTINENT_IDS.map(
  (id) => CONTINENT_LABELS[id]
).sort((left, right) => left.localeCompare(right))

export function continentNameQuizOptions(answer: string): string[] {
  if (CONTINENT_NAMES_ALPHA[0] !== answer) return [...CONTINENT_NAMES_ALPHA]
  return [...CONTINENT_NAMES_ALPHA.slice(1), answer]
}

export function continentIdFromLabel(label: string): ContinentId | null {
  return CONTINENT_IDS.find((id) => CONTINENT_LABELS[id] === label) ?? null
}

export const WRONG_CONTINENT_PIN = "This is the wrong continent. Try again."

export const CONTINENT_FOCUS_ZOOM: Record<ContinentId, number> = {
  africa: 0.74,
  antarctica: 0.8,
  asia: 0.9,
  australia: 0.62,
  europe: 0.62,
  "north-america": 0.74,
  "south-america": 0.74,
}

const NAME_QUIZ_HINTS: Record<ContinentId, string> = {
  africa: "The equator goes across this continent.",
  antarctica: "This is the icy land around the South Pole.",
  asia: "This is the largest continent. It is east of Europe.",
  australia: "This is the smallest continent. It is south and east of Asia.",
  europe: "This continent is north of Africa.",
  "north-america":
    "This continent is in the Northern Hemisphere and the Western Hemisphere.",
  "south-america": "This continent is south of North America.",
}

function nameQuizStep(id: number, continent: ContinentId): LessonStep {
  const name = CONTINENT_LABELS[continent]
  return {
    id,
    title: "Name this continent",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "What is the name of this continent?" }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: `Yes. This continent is ${name}.`,
          },
        ],
      },
    ],
    hints: [NAME_QUIZ_HINTS[continent]],
    task: {
      type: "choice",
      answer: name,
      options: continentNameQuizOptions(name),
    },
  }
}

export const CONTINENTS_SCREEN: Record<number, ContinentsScreen> = {
  1: ALL_SHAPES,
  2: shapeScreen("africa", true),
  3: GLOBE,
  4: shapeScreen("europe", true),
  5: GLOBE,
  6: shapeScreen("asia", true),
  7: GLOBE,
  8: shapeScreen("north-america", true),
  9: GLOBE,
  10: shapeScreen("south-america", true),
  11: GLOBE,
  12: shapeScreen("australia", true),
  13: GLOBE,
  14: shapeScreen("antarctica", true),
  15: GLOBE,
  16: ALL_SHAPES,
  17: GLOBE,
  18: GLOBE,
  19: shapeScreen("africa", false),
  20: shapeScreen("north-america", false),
  21: shapeScreen("europe", false),
  22: shapeScreen("australia", false),
  23: shapeScreen("south-america", false),
  24: shapeScreen("antarctica", false),
  25: shapeScreen("asia", false),
  26: GLOBE,
}

export const CONTINENT_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "The Seven Continents",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "A " },
          { kind: "keyword", word: "continent" },
          {
            kind: "text",
            text: " is a huge area of land. There are seven continents: Africa, Antarctica, Asia, Australia, Europe, North America, and South America.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "Africa",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This is Africa. The equator goes across Africa.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 3,
    title: "Find Africa",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click Africa on the globe." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Africa is the continent the equator goes across.",
          },
        ],
      },
    ],
    hints: ["The equator goes across Africa. Drag the globe to find it."],
    task: { type: "click", target: "africa" },
  },
  {
    id: 4,
    title: "Europe",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This is Europe. Europe is north of Africa.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 5,
    title: "Find Europe",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click Europe on the globe." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Europe is north of Africa.",
          },
        ],
      },
    ],
    hints: ["Europe is north of Africa."],
    task: { type: "click", target: "europe" },
  },
  {
    id: 6,
    title: "Asia",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This is Asia. Asia is east of Europe.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 7,
    title: "Find Asia",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click Asia on the globe." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Asia is east of Europe.",
          },
        ],
      },
    ],
    hints: ["Asia is east of Europe. Drag the globe to the east."],
    task: { type: "click", target: "asia" },
  },
  {
    id: 8,
    title: "North America",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This is North America. North America is in the ",
          },
          { kind: "hemisphere", hemisphere: "north" },
          { kind: "text", text: " and the " },
          { kind: "hemisphere", hemisphere: "west" },
          { kind: "text", text: "." },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 9,
    title: "Find North America",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click North America on the globe." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. North America is in the Northern Hemisphere and the Western Hemisphere.",
          },
        ],
      },
    ],
    hints: [
      "North America is north of the equator and west of the prime meridian.",
    ],
    task: { type: "click", target: "north-america" },
  },
  {
    id: 10,
    title: "South America",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This is South America. South America is south of North America.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 11,
    title: "Find South America",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click South America on the globe." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. South America is south of North America.",
          },
        ],
      },
    ],
    hints: ["South America is south of North America."],
    task: { type: "click", target: "south-america" },
  },
  {
    id: 12,
    title: "Australia",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This is Australia. Australia is south and east of Asia. Australia is both a country and a continent. Some people call this continent Oceania, not Australia.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 13,
    title: "Find Australia",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click Australia on the globe." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Australia is south and east of Asia.",
          },
        ],
      },
    ],
    hints: ["Australia is south and east of Asia."],
    task: { type: "click", target: "australia" },
  },
  {
    id: 14,
    title: "Antarctica",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This is Antarctica. Antarctica is the icy land around the South Pole.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 15,
    title: "Find Antarctica",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click Antarctica on the globe." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Antarctica is the icy land around the South Pole.",
          },
        ],
      },
    ],
    hints: ["Spin the globe toward the bottom to find Antarctica."],
    task: { type: "click", target: "antarctica" },
  },
  {
    id: 16,
    title: "Largest and smallest",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "These shapes are drawn to the same ",
          },
          { kind: "keyword", word: "scale" },
          {
            kind: "text",
            text: ". Asia is the largest continent. Australia is the smallest continent.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 17,
    title: "Largest continent",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Which continent is the largest?" }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Asia is the largest continent.",
          },
        ],
      },
    ],
    hints: ["Asia is larger than Africa and North America."],
    task: {
      type: "choice",
      answer: "Asia",
      options: ["Africa", "Asia", "North America"],
    },
  },
  {
    id: 18,
    title: "Smallest continent",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Which continent is the smallest?" }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Australia is the smallest continent.",
          },
        ],
      },
    ],
    hints: ["Australia is smaller than Europe and Antarctica."],
    task: {
      type: "choice",
      answer: "Australia",
      options: ["Europe", "Australia", "Antarctica"],
    },
  },
  ...CONTINENT_NAME_QUIZ_ORDER.map((continent, index) =>
    nameQuizStep(19 + index, continent)
  ),
  {
    id: 26,
    title: "Largest to smallest",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the continents from largest to smallest. They will light up as you find them.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "You clicked the seven continents from largest to smallest.",
          },
        ],
      },
    ],
    hints: [
      "Start with Asia, the largest continent.",
      "After Asia, click Africa, then North America, then South America, then Antarctica, then Europe, then Australia.",
    ],
    task: {
      type: "click-order",
      targets: CONTINENT_SIZE_CLICK_ORDER,
    },
  },
]
