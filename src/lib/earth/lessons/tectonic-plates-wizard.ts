import type { LatLon } from "../geo-math"
import type { BoundaryKind } from "../plates/types"
import type { LessonStep } from "./types"

export type PlateDiagramKind =
  | "layers"
  | "apart"
  | "dive"
  | "collide"
  | "slide"
  | "meet"

export const TECTONIC_PLATES_WIZARD_STEP_COUNT = 16

export const SOUTH_AMERICA_AFRICA_PLATES = ["south-america", "africa"]
export const BOUNDARY_CLICK_TARGETS: BoundaryKind[] = [
  "apart",
  "together",
  "slide",
]

export type PlateGlobeScreen = {
  visual: "globe"
  focusPoint: LatLon | null
  showFills: boolean
  showNames: boolean
  showBoundaries: boolean
  showEarthquakes: boolean
  showVolcanoes: boolean
  highlightPlate: string | null
  highlightBoundary: BoundaryKind | null
}

export type PlateDiagramScreen = {
  visual: "diagram"
  diagram: PlateDiagramKind
}

export type PlateScreen = PlateGlobeScreen | PlateDiagramScreen

const WORLD: PlateGlobeScreen = {
  visual: "globe",
  focusPoint: { lat: 8, lon: -30 },
  showFills: true,
  showNames: true,
  showBoundaries: true,
  showEarthquakes: false,
  showVolcanoes: false,
  highlightPlate: null,
  highlightBoundary: null,
}

export const PLATE_SCREEN: Record<number, PlateScreen> = {
  1: { ...WORLD, showNames: false },
  2: { visual: "diagram", diagram: "layers" },
  3: WORLD,
  4: {
    ...WORLD,
    showNames: false,
    focusPoint: { lat: 0, lon: -150 },
  },
  5: {
    ...WORLD,
    showNames: false,
    focusPoint: { lat: -8, lon: -20 },
  },
  6: WORLD,
  7: { visual: "diagram", diagram: "apart" },
  8: {
    ...WORLD,
    showFills: false,
    showNames: false,
    focusPoint: { lat: 0, lon: -25 },
  },
  9: { visual: "diagram", diagram: "dive" },
  10: { visual: "diagram", diagram: "collide" },
  11: { visual: "diagram", diagram: "slide" },
  12: { visual: "diagram", diagram: "meet" },
  13: {
    ...WORLD,
    showNames: false,
    showEarthquakes: true,
  },
  14: {
    ...WORLD,
    showNames: false,
    showVolcanoes: true,
  },
  15: {
    ...WORLD,
    showNames: false,
    showEarthquakes: true,
    showVolcanoes: true,
    focusPoint: { lat: 10, lon: -160 },
  },
  16: {
    ...WORLD,
    showFills: false,
    showNames: false,
    focusPoint: { lat: 8, lon: -40 },
  },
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
    title: "Crust and mantle",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The thin outer layer of Earth is the ",
          },
          { kind: "keyword", word: "crust" },
          {
            kind: "text",
            text: ". Under the crust is the ",
          },
          { kind: "keyword", word: "mantle" },
          {
            kind: "text",
            text: ", a thick layer of hot rock. What is the thin outer shell called?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The crust is the thin outer shell. The mantle sits under it.",
          },
        ],
      },
    ],
    hints: ["The crust is the layer you live on."],
    task: {
      type: "choice",
      answer: "Crust",
      options: ["Mantle", "Crust", "Core"],
    },
  },
  {
    id: 3,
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
            text: ". Continents and oceans ride on the plates. The plates move a few centimeters a year, about as fast as fingernails grow.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 4,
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
    id: 5,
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
    id: 6,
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
    id: 7,
    title: "Moving apart",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "When plates pull apart, melted rock rises and cools into new ocean floor. A long underwater mountain chain forms. That chain is a ",
          },
          { kind: "keyword", word: "mid-ocean ridge" },
          { kind: "text", text: "." },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 8,
    title: "The Atlantic ridge",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Atlantic Ocean floor is pulling apart. Click the boundary where that happens.",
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
    id: 9,
    title: "An ocean plate dives",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "When an ocean plate meets a continent, the ocean plate can dive under. A deep ",
          },
          { kind: "keyword", word: "trench" },
          {
            kind: "text",
            text: " forms, and ",
          },
          { kind: "keyword", word: "volcano" },
          {
            kind: "text",
            text: "es can grow on the land. What forms where the ocean plate dives?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. A trench is a long, deep valley on the ocean floor.",
          },
        ],
      },
    ],
    hints: ["Look at the deep dip beside the diving plate."],
    task: {
      type: "choice",
      answer: "A trench",
      options: ["A desert", "A trench", "A new continent"],
    },
  },
  {
    id: 10,
    title: "Continents collide",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "When two continents crash, the crust crumples upward. India crashed into Asia and pushed up the Himalayas. What happens when continents collide?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The crash folds and lifts the crust into mountains.",
          },
        ],
      },
    ],
    hints: ["Think about the highest mountains on Earth."],
    task: {
      type: "choice",
      answer: "Mountains rise",
      options: [
        "A new ocean opens",
        "Mountains rise",
        "The plates stop moving",
      ],
    },
  },
  {
    id: 11,
    title: "Sliding past",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Some plates slide past each other. A crack where rocks can slip is a ",
          },
          { kind: "keyword", word: "fault" },
          {
            kind: "text",
            text: ". The San Andreas Fault in California is one of those edges. What are the plates doing there?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The plates slide past each other. The ground can stick, then slip, and that can cause an ",
          },
          { kind: "keyword", word: "earthquake" },
          {
            kind: "text",
            text: ".",
          },
        ],
      },
    ],
    hints: ["The plates are not pulling apart, and they are not diving."],
    task: {
      type: "choice",
      answer: "Sliding past each other",
      options: [
        "Moving apart",
        "Sliding past each other",
        "Diving under each other",
      ],
    },
  },
  {
    id: 12,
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
    id: 13,
    title: "Where earthquakes happen",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The pink dots are large earthquakes. Where do most of them happen?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Most large earthquakes happen along plate boundaries, where plates meet.",
          },
        ],
      },
    ],
    hints: ["Look at the colored lines. Do the dots sit on those lines?"],
    task: {
      type: "choice",
      answer: "Along plate boundaries",
      options: [
        "Only in the middle of continents",
        "Along plate boundaries",
        "Only at the North Pole",
      ],
    },
  },
  {
    id: 14,
    title: "Where volcanoes form",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The triangles mark well-known volcanoes. Many volcanoes grow where an ocean plate dives, or where plates pull apart. A few, like the volcanoes of Hawaii, grow in the middle of a plate.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 15,
    title: "The Ring of Fire",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Around the Pacific Ocean, many earthquakes and volcanoes form a ring. What do people call that ring?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The ",
          },
          { kind: "keyword", word: "Ring of Fire" },
          {
            kind: "text",
            text: " is the belt of earthquakes and volcanoes around the Pacific Ocean.",
          },
        ],
      },
    ],
    hints: ["The name uses a word for flames."],
    task: {
      type: "choice",
      answer: "The Ring of Fire",
      options: ["The Ice Belt", "The Ring of Fire", "The Quiet Coast"],
    },
  },
  {
    id: 16,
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
            text: "Yes. You found all three ways plates meet. Earth's plates are still moving today.",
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
]
