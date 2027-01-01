import type { LessonStep } from "./types"
import { PLATE_WORLD, type PlateScreen } from "./plate-screen"

export const MOUNTAINS_OCEAN_FLOOR_WIZARD_STEP_COUNT = 7

export const MOUNTAIN_SCREEN: Record<number, PlateScreen> = {
  1: {
    ...PLATE_WORLD,
    showNames: false,
    focusPoint: { lat: 28, lon: 84 },
    markers: [{ id: "himalayas", lat: 28, lon: 84, label: "Himalayas" }],
  },
  2: { visual: "diagram", diagram: "collide" },
  3: { visual: "diagram", diagram: "dive" },
  4: {
    ...PLATE_WORLD,
    showNames: false,
    focusPoint: { lat: 12, lon: 142 },
    markers: [
      { id: "mariana", lat: 11.3, lon: 142.2, label: "Mariana Trench" },
    ],
  },
  5: { visual: "diagram", diagram: "apart" },
  6: {
    ...PLATE_WORLD,
    showFills: false,
    showNames: false,
    focusPoint: { lat: 0, lon: -25 },
  },
  7: {
    ...PLATE_WORLD,
    showNames: false,
  },
}

export const MOUNTAIN_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Mountains from a crash",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "India crashed into Asia and pushed up the Himalayas, the highest mountains on Earth. What happens when two continents collide?",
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
    id: 2,
    title: "The Himalayas rise",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Watch India move north. The sea between India and Asia closes, and the rock crumples upward into mountains.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 3,
    title: "A trench",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "When an ocean plate dives, a deep ",
          },
          { kind: "keyword", word: "trench" },
          {
            kind: "text",
            text: " forms on the ocean floor. What is a trench?",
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
      answer: "A deep valley on the ocean floor",
      options: [
        "A dry desert",
        "A deep valley on the ocean floor",
        "A new continent",
      ],
    },
  },
  {
    id: 4,
    title: "Find the Mariana Trench",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Mariana Trench is the deepest place in the oceans. Click it.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Mariana Trench lies in the western Pacific Ocean.",
          },
        ],
      },
    ],
    hints: [
      "Look in the western Pacific, east of the Philippines.",
      "The marker shows the trench.",
    ],
    task: { type: "click", target: "mariana-trench" },
  },
  {
    id: 5,
    title: "Mountains under the sea",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "A ",
          },
          { kind: "keyword", word: "mid-ocean ridge" },
          {
            kind: "text",
            text: " is a long mountain chain on the ocean floor. It forms where plates pull apart and new floor piles up.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 6,
    title: "Find a ridge",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the Mid-Atlantic Ridge, a mountain chain under the Atlantic Ocean.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. That ridge is an underwater mountain chain down the middle of the Atlantic.",
          },
        ],
      },
    ],
    hints: [
      "Look in the Atlantic Ocean, between the Americas and Africa.",
      "Follow the yellow line that runs north to south.",
    ],
    task: { type: "click", target: "atlantic-ridge" },
  },
  {
    id: 7,
    title: "Three landforms",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Plate motion builds mountains on land, trenches where plates dive, and mid-ocean ridges where plates pull apart. Those landforms are still changing today.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
]
