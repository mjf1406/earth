import type { LessonStep } from "./types"
import { PLATE_WORLD, type PlateScreen } from "./plate-screen"

export const EARTHQUAKES_WIZARD_STEP_COUNT = 7

const QUAKE_GLOBE: PlateScreen = {
  ...PLATE_WORLD,
  showNames: false,
  showEarthquakes: true,
}

export const EARTHQUAKE_SCREEN: Record<number, PlateScreen> = {
  1: QUAKE_GLOBE,
  2: QUAKE_GLOBE,
  3: { visual: "diagram", diagram: "slide" },
  4: { visual: "diagram", diagram: "slide" },
  5: {
    ...PLATE_WORLD,
    showNames: false,
    focusPoint: { lat: 36, lon: -120 },
    highlightBoundary: "slide",
  },
  6: {
    ...QUAKE_GLOBE,
    focusPoint: { lat: 10, lon: -160 },
  },
  7: {
    ...QUAKE_GLOBE,
    focusPoint: { lat: 10, lon: -160 },
  },
}

export const EARTHQUAKE_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Where the ground shakes",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The pink dots are large earthquakes. An ",
          },
          { kind: "keyword", word: "earthquake" },
          {
            kind: "text",
            text: " is a sudden shaking of the ground. Where do most of these dots sit?",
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
    id: 2,
    title: "Stuck, then slip",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Plates do not slide smoothly all the time. Their edges can stick. Stress builds up. Then the rocks suddenly slip, and the ground shakes.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 3,
    title: "A fault",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "A crack where rocks can slip is a ",
          },
          { kind: "keyword", word: "fault" },
          {
            kind: "text",
            text: ". Watch the road and the creek. What happens when the stuck rocks finally slip?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The sudden slip shakes the ground. That shaking is an earthquake.",
          },
        ],
      },
    ],
    hints: ["Look for the moment the picture says Slip."],
    task: {
      type: "choice",
      answer: "The ground shakes",
      options: [
        "A new ocean opens",
        "The ground shakes",
        "The plates stop moving",
      ],
    },
  },
  {
    id: 4,
    title: "Sliding past",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The San Andreas Fault in California is a place where plates slide past each other. The ground sticks, then slips. What are the plates doing there?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The plates slide past each other along that fault.",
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
    id: 5,
    title: "Find a sliding edge",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click a boundary where plates slide past each other.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Blue lines mark places where plates slide past.",
          },
        ],
      },
    ],
    hints: [
      "Blue lines are sliding boundaries.",
      "Look along the coast of California.",
    ],
    task: { type: "click", target: "slide" },
  },
  {
    id: 6,
    title: "The Ring of Fire",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Around the Pacific Ocean, many earthquakes form a ring. What do people call that ring?",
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
    id: 7,
    title: "Find the ring",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click a place on the Ring of Fire, where earthquakes gather around the Pacific.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. That edge is part of the Ring of Fire.",
          },
        ],
      },
    ],
    hints: [
      "Look around the rim of the Pacific Ocean.",
      "Orange lines around that ocean are a good place to click.",
    ],
    task: { type: "click", target: "ring-of-fire" },
  },
]
