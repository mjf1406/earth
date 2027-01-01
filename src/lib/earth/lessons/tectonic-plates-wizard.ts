import type { LessonStep } from "./types"
import { PLATE_WORLD, type PlateScreen } from "./plate-screen"

export const TECTONIC_PLATES_WIZARD_STEP_COUNT = 9

export const SOUTH_AMERICA_AFRICA_PLATES = ["south-america", "africa"]
export const BOUNDARY_CLICK_TARGETS = ["apart", "together", "slide"]

export const PLATE_SCREEN: Record<number, PlateScreen> = {
  1: { ...PLATE_WORLD, showNames: false },
  2: PLATE_WORLD,
  3: {
    ...PLATE_WORLD,
    showNames: false,
    focusPoint: { lat: 0, lon: -150 },
  },
  4: {
    ...PLATE_WORLD,
    showNames: false,
    focusPoint: { lat: -8, lon: -20 },
  },
  5: PLATE_WORLD,
  6: { visual: "diagram", diagram: "meet" },
  7: {
    ...PLATE_WORLD,
    showFills: false,
    showNames: false,
    focusPoint: { lat: 8, lon: -40 },
  },
  8: PLATE_WORLD,
  9: PLATE_WORLD,
}

export const PLATE_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "A cracked shell",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Earth's outer shell looks solid, but it is cracked into giant pieces. The colored lines on this globe mark those cracks.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "Tectonic plates",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Each giant piece of crust and upper mantle is a ",
          },
          { kind: "keyword", word: "tectonic plate" },
          {
            kind: "text",
            text: ". Continents and oceans ride on the plates.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 3,
    title: "Find the Pacific Plate",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Pacific Plate is the largest plate. Click it.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Pacific Plate sits under most of the Pacific Ocean.",
          },
        ],
      },
    ],
    hints: [
      "Look at the huge ocean between Asia and the Americas.",
      "The plate covers most of that ocean, not just one island.",
    ],
    task: { type: "click", target: "pacific" },
  },
  {
    id: 4,
    title: "Two more plates",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the South American Plate and the African Plate.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Those plates carry South America and Africa, and some of the ocean floor around them.",
          },
        ],
      },
    ],
    hints: [
      "South America is west of the Atlantic Ocean.",
      "Africa is east of the Atlantic Ocean.",
    ],
    task: { type: "click-all", targets: SOUTH_AMERICA_AFRICA_PLATES },
  },
  {
    id: 5,
    title: "Three ways to meet",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Plates meet along their edges. They can move apart, come together, or slide past each other. The colors on the globe show those three kinds of edges.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 6,
    title: "Name this boundary",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Look at this view from above. Two continents are crashing, and mountains are rising. What kind of ",
          },
          { kind: "keyword", word: "plate boundary" },
          {
            kind: "text",
            text: " is this?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. This is a boundary where plates come together.",
          },
        ],
      },
    ],
    hints: ["The arrows point toward each other."],
    task: {
      type: "choice",
      answer: "Coming together",
      options: ["Moving apart", "Coming together", "Sliding past"],
    },
  },
  {
    id: 7,
    title: "Find each kind",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click one boundary of each kind: moving apart, coming together, and sliding past.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. You found all three ways plates meet.",
          },
        ],
      },
    ],
    hints: [
      "Yellow lines are moving apart. Orange lines are coming together. Blue lines are sliding past.",
      "The Atlantic ridge is a good place to find plates moving apart.",
    ],
    task: { type: "click-all", targets: BOUNDARY_CLICK_TARGETS },
  },
  {
    id: 8,
    title: "How fast?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "How fast do tectonic plates move?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Plates move a few centimeters a year, about as fast as fingernails grow.",
          },
        ],
      },
    ],
    hints: ["The motion is slow enough that you cannot feel it."],
    task: {
      type: "choice",
      answer: "About as fast as fingernails grow",
      options: [
        "As fast as a running person",
        "About as fast as fingernails grow",
        "As fast as a car",
      ],
    },
  },
  {
    id: 9,
    title: "Still moving",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Earth's plates are still moving today. The continents ride on those plates, so the map of Earth keeps changing, very slowly.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
]
