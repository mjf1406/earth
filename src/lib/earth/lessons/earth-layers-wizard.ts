import type { LessonStep } from "./types"
import type { PlateScreen } from "./plate-screen"

export const EARTH_LAYERS_WIZARD_STEP_COUNT = 6

export const EARTH_LAYERS_SCREEN: Record<number, PlateScreen> = {
  1: { visual: "diagram", diagram: "layers" },
  2: { visual: "diagram", diagram: "layers" },
  3: { visual: "diagram", diagram: "layers" },
  4: { visual: "diagram", diagram: "layers" },
  5: { visual: "diagram", diagram: "layers" },
  6: { visual: "diagram", diagram: "layers" },
}

export const EARTH_LAYERS_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Look inside Earth",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Earth looks solid from the outside. If you could cut it open, you would see layers, like the layers of an onion.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "The crust",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The thin outer layer is the ",
          },
          { kind: "keyword", word: "crust" },
          {
            kind: "text",
            text: ". Continents and the ocean floor are part of the crust. What is the thin outer layer called?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The crust is the thin outer layer, the part you live on.",
          },
        ],
      },
    ],
    hints: ["It is the layer at the surface."],
    task: {
      type: "choice",
      answer: "Crust",
      options: ["Mantle", "Crust", "Core"],
    },
  },
  {
    id: 3,
    title: "The mantle",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Under the crust is the ",
          },
          { kind: "keyword", word: "mantle" },
          {
            kind: "text",
            text: ", a thick layer of hot rock. The mantle is much thicker than the crust. Where is the mantle?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The mantle sits under the crust and above the core.",
          },
        ],
      },
    ],
    hints: ["It is not the thin outer skin, and it is not the center."],
    task: {
      type: "choice",
      answer: "Under the crust",
      options: ["Above the crust", "Under the crust", "Only under the oceans"],
    },
  },
  {
    id: 4,
    title: "The core",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "At the center of Earth is the ",
          },
          { kind: "keyword", word: "core" },
          {
            kind: "text",
            text: ". The outer core is melted metal. The inner core is solid metal. What is the center of Earth called?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The core is the center. It has a melted outer part and a solid inner part.",
          },
        ],
      },
    ],
    hints: ["The crust is the outside. This layer is the middle."],
    task: {
      type: "choice",
      answer: "Core",
      options: ["Crust", "Mantle", "Core"],
    },
  },
  {
    id: 5,
    title: "Outer and inner core",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which part of the core is solid metal?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The inner core is solid. The outer core around it is melted.",
          },
        ],
      },
    ],
    hints: ["The inner part is squeezed so tightly that it stays solid."],
    task: {
      type: "choice",
      answer: "The inner core",
      options: ["The outer core", "The inner core", "The whole mantle"],
    },
  },
  {
    id: 6,
    title: "From the outside in",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Start at the surface and go inward. Which order is correct?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Crust, then mantle, then core. Those are Earth's main layers.",
          },
        ],
      },
    ],
    hints: ["The crust is first because it is the outside."],
    task: {
      type: "choice",
      answer: "Crust, mantle, core",
      options: [
        "Core, mantle, crust",
        "Mantle, crust, core",
        "Crust, mantle, core",
      ],
    },
  },
]
