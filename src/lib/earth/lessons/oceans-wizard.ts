import {
  OCEAN_CENTERS,
  OCEAN_IDS,
  OCEAN_LABELS,
  type LatLon,
  type OceanId,
} from "../geo-math"
import type { LessonStep } from "./types"

export const OCEANS_WIZARD_STEP_COUNT = 15

export type OceansGlobeView = {
  oceanView: "one" | null
  taughtOcean: OceanId | null
  focusPoint: LatLon | null
  distinctOceanColors?: boolean
  revealOcean?: OceanId
}

export function nextOceanInOrder(
  targets: readonly string[],
  found: readonly string[]
): string | null {
  return targets.find((id) => !found.includes(id)) ?? null
}

export function oceanIdFromLabel(label: string): OceanId | null {
  return OCEAN_IDS.find((id) => OCEAN_LABELS[id] === label) ?? null
}

export const WRONG_OCEAN_PIN = "This is the wrong ocean. Try again."

const CONNECTED: OceansGlobeView = {
  oceanView: "one",
  taughtOcean: null,
  focusPoint: { lat: 8, lon: -30 },
}

const QUIZ: OceansGlobeView = {
  oceanView: null,
  taughtOcean: null,
  focusPoint: null,
}

export const OCEANS_GLOBE: Record<number, OceansGlobeView> = {
  1: CONNECTED,
  2: CONNECTED,
  3: {
    oceanView: null,
    taughtOcean: "pacific",
    focusPoint: OCEAN_CENTERS.pacific,
  },
  4: { ...QUIZ, focusPoint: OCEAN_CENTERS.atlantic },
  5: {
    oceanView: null,
    taughtOcean: "atlantic",
    focusPoint: OCEAN_CENTERS.atlantic,
  },
  6: { ...QUIZ, focusPoint: OCEAN_CENTERS.indian },
  7: {
    oceanView: null,
    taughtOcean: "indian",
    focusPoint: OCEAN_CENTERS.indian,
  },
  8: { ...QUIZ, focusPoint: OCEAN_CENTERS.atlantic },
  9: {
    oceanView: null,
    taughtOcean: "southern",
    focusPoint: OCEAN_CENTERS.southern,
  },
  10: { ...QUIZ, focusPoint: { lat: 10, lon: 20 } },
  11: {
    oceanView: null,
    taughtOcean: "arctic",
    focusPoint: OCEAN_CENTERS.arctic,
  },
  12: { ...QUIZ, focusPoint: { lat: 8, lon: -30 } },
  13: { ...QUIZ, revealOcean: "pacific" },
  14: { ...QUIZ, revealOcean: "arctic" },
  15: { ...QUIZ, distinctOceanColors: true },
}

export const OCEAN_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Ocean water",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "An " },
          { kind: "keyword", word: "ocean" },
          {
            kind: "text",
            text: " is a huge body of salt water. All ocean water is connected. People name five parts of it: Pacific, Atlantic, Indian, Southern, and Arctic.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "What is true?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "What is true about ocean water?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. All ocean water is connected. People still give the five parts different names.",
          },
        ],
      },
    ],
    hints: [
      "Look at the globe. The water around Earth is not split into separate puddles.",
    ],
    task: {
      type: "choice",
      answer: "It is all connected",
      options: [
        "Each ocean is a separate puddle",
        "It is all connected",
        "Only the Pacific is salt water",
      ],
    },
  },
  {
    id: 3,
    title: "Pacific Ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Pacific Ocean is the largest ocean. It lies between Asia and Australia on one side and the Americas on the other.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 4,
    title: "Find the Pacific",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click the Pacific Ocean." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Pacific Ocean is the largest ocean. It lies between Asia and Australia and the Americas.",
          },
        ],
      },
    ],
    hints: [
      "Spin the globe until you see the huge ocean between Asia and the Americas.",
    ],
    task: { type: "click", target: "pacific" },
  },
  {
    id: 5,
    title: "Atlantic Ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Atlantic Ocean lies between the Americas and Europe and Africa.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 6,
    title: "Find the Atlantic",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click the Atlantic Ocean." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Atlantic Ocean lies between the Americas and Europe and Africa.",
          },
        ],
      },
    ],
    hints: ["Look for the ocean between the Americas and Europe."],
    task: { type: "click", target: "atlantic" },
  },
  {
    id: 7,
    title: "Indian Ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Indian Ocean lies south of Asia, between Africa and Australia.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 8,
    title: "Find the Indian Ocean",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click the Indian Ocean." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Indian Ocean lies south of Asia, between Africa and Australia.",
          },
        ],
      },
    ],
    hints: [
      "Spin the globe until you see Asia, then look at the ocean just south of it.",
    ],
    task: { type: "click", target: "indian" },
  },
  {
    id: 9,
    title: "Southern Ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Southern Ocean circles Antarctica, near the bottom of Earth.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 10,
    title: "Find the Southern Ocean",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click the Southern Ocean." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Southern Ocean circles Antarctica, near the bottom of Earth.",
          },
        ],
      },
    ],
    hints: ["Look at the water around Antarctica."],
    task: { type: "click", target: "southern" },
  },
  {
    id: 11,
    title: "Arctic Ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Arctic Ocean is the smallest ocean. It sits around the North Pole, at the top of Earth.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 12,
    title: "Find the Arctic Ocean",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click the Arctic Ocean." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Arctic Ocean is the smallest ocean. It sits around the North Pole.",
          },
        ],
      },
    ],
    hints: [
      "Spin the globe toward the top of Earth and look at the water there.",
    ],
    task: { type: "click", target: "arctic" },
  },
  {
    id: 13,
    title: "Largest ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which ocean is the largest?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Pacific Ocean is the largest ocean.",
          },
        ],
      },
    ],
    hints: [
      "The largest ocean is the huge one between Asia and Australia and the Americas.",
    ],
    task: {
      type: "choice",
      answer: "Pacific Ocean",
      options: ["Atlantic Ocean", "Pacific Ocean", "Indian Ocean"],
    },
  },
  {
    id: 14,
    title: "Smallest ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which ocean is the smallest?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Arctic Ocean is the smallest ocean.",
          },
        ],
      },
    ],
    hints: ["The smallest ocean sits around the North Pole."],
    task: {
      type: "choice",
      answer: "Arctic Ocean",
      options: ["Southern Ocean", "Arctic Ocean", "Atlantic Ocean"],
    },
  },
  {
    id: 15,
    title: "Find all five",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the five oceans from largest to smallest. Each one will light up and show its name when you find it.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "You found the Pacific, Atlantic, Indian, Southern, and Arctic oceans.",
          },
        ],
      },
    ],
    hints: [
      "Start with the largest ocean, the huge one between Asia and Australia and the Americas.",
      "After the Pacific, find the Atlantic, then the Indian, then the Southern, then the Arctic.",
    ],
    task: {
      type: "click-all",
      targets: ["pacific", "atlantic", "indian", "southern", "arctic"],
    },
  },
]
