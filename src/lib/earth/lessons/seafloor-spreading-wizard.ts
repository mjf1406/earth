import type { LessonStep } from "./types"
import { PLATE_WORLD, type PlateScreen } from "./plate-screen"

export const SEAFLOOR_SPREADING_WIZARD_STEP_COUNT = 8

const AGE_MAP: PlateScreen = {
  ...PLATE_WORLD,
  showFills: false,
  showNames: false,
  showBoundaries: true,
  showSeafloorAge: true,
  focusPoint: { lat: 0, lon: -25 },
}

export const SEAFLOOR_SCREEN: Record<number, PlateScreen> = {
  1: { visual: "diagram", diagram: "apart" },
  2: { visual: "diagram", diagram: "apart" },
  3: {
    ...PLATE_WORLD,
    showFills: false,
    showNames: false,
    focusPoint: { lat: 0, lon: -25 },
  },
  4: AGE_MAP,
  5: AGE_MAP,
  6: AGE_MAP,
  7: AGE_MAP,
  8: AGE_MAP,
}

export const SEAFLOOR_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "A missing piece",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Alfred Wegener showed that continents drift, but he could not explain how. Later, scientists studied the ocean floor and found the missing evidence.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "A mid-ocean ridge",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "In some oceans, the floor pulls apart. Melted rock rises and cools into new ocean floor. A long underwater mountain chain forms. That chain is a ",
          },
          { kind: "keyword", word: "mid-ocean ridge" },
          { kind: "text", text: "." },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 3,
    title: "Find the Atlantic ridge",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Atlantic Ocean floor is spreading. Click the ridge where that happens.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Mid-Atlantic Ridge runs down the middle of the Atlantic Ocean.",
          },
        ],
      },
    ],
    hints: [
      "Look in the Atlantic Ocean, between the Americas and Africa.",
      "Follow the yellow line that runs north to south through that ocean.",
    ],
    task: { type: "click", target: "atlantic-ridge" },
  },
  {
    id: 4,
    title: "Young and old floor",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This map colors the ocean floor by age. Gold is young rock. Purple is old rock. Where is the youngest rock?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The youngest rock sits beside the ridge, where new floor is made.",
          },
        ],
      },
    ],
    hints: ["Look at the gold stripe down the middle of the Atlantic."],
    task: {
      type: "choice",
      answer: "Beside the ridge",
      options: [
        "Beside the continents",
        "Beside the ridge",
        "Only at the poles",
      ],
    },
  },
  {
    id: 5,
    title: "Click young rock",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click a place where the ocean floor is young.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. That rock formed recently, near a spreading ridge.",
          },
        ],
      },
    ],
    hints: [
      "Young rock is gold on this map.",
      "Try the middle of the Atlantic.",
    ],
    task: { type: "click", target: "young-floor" },
  },
  {
    id: 6,
    title: "Click old rock",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Now click a place where the ocean floor is old.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Older rock sits farther from the ridge, closer to the continents.",
          },
        ],
      },
    ],
    hints: [
      "Old rock is purple or dark red.",
      "Look nearer a coast, away from the gold ridge.",
    ],
    task: { type: "click", target: "old-floor" },
  },
  {
    id: 7,
    title: "The floor is growing",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "If new floor keeps forming at the ridge, what happens to the ocean floor?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The ocean floor grows at the ridge. That is seafloor spreading.",
          },
        ],
      },
    ],
    hints: ["New rock is added in the middle, so the floor gets wider."],
    task: {
      type: "choice",
      answer: "It grows wider",
      options: ["It stays the same size", "It grows wider", "It disappears"],
    },
  },
  {
    id: 8,
    title: "The evidence Wegener lacked",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Wegener could not show how continents moved. Seafloor spreading showed that the ocean floor itself is growing and carrying the continents with it.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
]
