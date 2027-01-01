import type { LessonStep } from "./types"
import { PLATE_WORLD, type PlateScreen } from "./plate-screen"

export const VOLCANOES_WIZARD_STEP_COUNT = 8

const VOLCANO_GLOBE: PlateScreen = {
  ...PLATE_WORLD,
  showNames: false,
  showVolcanoes: true,
}

export const VOLCANO_SCREEN: Record<number, PlateScreen> = {
  1: VOLCANO_GLOBE,
  2: { visual: "diagram", diagram: "dive" },
  3: { visual: "diagram", diagram: "apart" },
  4: VOLCANO_GLOBE,
  5: { visual: "diagram", diagram: "hotspot" },
  6: {
    ...VOLCANO_GLOBE,
    showFills: false,
    focusPoint: { lat: 20, lon: -156 },
    markers: [{ id: "hawaii", lat: 19.5, lon: -155.5, label: "Hawaii" }],
  },
  7: {
    ...VOLCANO_GLOBE,
    focusPoint: { lat: 20, lon: -156 },
  },
  8: VOLCANO_GLOBE,
}

export const VOLCANO_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Where volcanoes grow",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The triangles mark well-known volcanoes. A ",
          },
          { kind: "keyword", word: "volcano" },
          {
            kind: "text",
            text: " is an opening where melted rock, ash, and gas can come out. Many volcanoes sit near plate edges.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "A diving plate",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "When an ocean plate dives under another plate, rock can melt. The melted rock rises and builds volcanoes. Where do those volcanoes grow?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. They grow on the plate that stays on top, beside the diving plate.",
          },
        ],
      },
    ],
    hints: ["Look at the mountain on the continent side of the trench."],
    task: {
      type: "choice",
      answer: "On the plate that stays on top",
      options: [
        "Only at the North Pole",
        "On the plate that stays on top",
        "In the middle of deserts",
      ],
    },
  },
  {
    id: 3,
    title: "A spreading ridge",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Volcanoes also grow where plates pull apart. Melted rock rises in the gap and cools. Iceland sits on one of those spreading ridges.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 4,
    title: "Not only at the edges",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "A few volcanoes grow far from plate edges, in the middle of a plate. Hawaii is one of those places. What is a hot place under a plate called?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. A ",
          },
          { kind: "keyword", word: "hotspot" },
          {
            kind: "text",
            text: " can melt rock and build volcanoes in the middle of a plate.",
          },
        ],
      },
    ],
    hints: ["The word starts with hot."],
    task: {
      type: "choice",
      answer: "A hotspot",
      options: ["A glacier", "A hotspot", "A desert"],
    },
  },
  {
    id: 5,
    title: "A chain of islands",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The plate keeps moving over the hotspot. Older islands are carried away, and a new island can grow. Which island is oldest?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The oldest island is farthest from the hotspot.",
          },
        ],
      },
    ],
    hints: ["The newest island is the one still sitting over the hot spot."],
    task: {
      type: "choice",
      answer: "The one farthest from the hotspot",
      options: [
        "The one sitting on the hotspot",
        "The one farthest from the hotspot",
        "They are all the same age",
      ],
    },
  },
  {
    id: 6,
    title: "Find Hawaii",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Hawaii sits in the middle of the Pacific Plate, over a hotspot. Click Hawaii.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Hawaii is a chain of volcanic islands in the Pacific Ocean.",
          },
        ],
      },
    ],
    hints: [
      "Look in the Pacific Ocean, southwest of North America.",
      "The islands sit near the middle of that ocean.",
    ],
    task: { type: "click", target: "hawaii" },
  },
  {
    id: 7,
    title: "Three places",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which list names the three places volcanoes often grow?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Volcanoes grow where plates dive, where plates pull apart, and over hotspots.",
          },
        ],
      },
    ],
    hints: ["Hawaii is the hotspot example."],
    task: {
      type: "choice",
      answer: "Diving plates, spreading ridges, and hotspots",
      options: [
        "Spreading ridges, sliding edges, and hotspots",
        "Diving plates, spreading ridges, and hotspots",
        "Diving plates, hotspots, and the middle of continents",
      ],
    },
  },
  {
    id: 8,
    title: "Still erupting",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Plates are still moving, so volcanoes still grow at diving edges, spreading ridges, and hotspots like Hawaii.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
]
