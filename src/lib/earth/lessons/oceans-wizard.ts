import type { LessonStep } from "./types"

export const OCEANS_WIZARD_STEP_COUNT = 8

export const OCEAN_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Five oceans",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "Most of Earth is covered by " },
          { kind: "keyword", word: "ocean" },
          {
            kind: "text",
            text: " water. Classroom maps name five oceans: Pacific, Atlantic, Indian, Southern, and Arctic.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "Pacific Ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Pacific Ocean is the largest ocean. Click the Pacific Ocean.",
          },
        ],
      },
    ],
    hints: ["The Pacific is the huge ocean between Asia and the Americas."],
    task: { type: "click", target: "pacific" },
  },
  {
    id: 3,
    title: "Atlantic Ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Atlantic Ocean sits between the Americas and Europe and Africa. Click the Atlantic Ocean.",
          },
        ],
      },
    ],
    hints: ["Look between North America and Europe."],
    task: { type: "click", target: "atlantic" },
  },
  {
    id: 4,
    title: "Indian Ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Indian Ocean is south of Asia, between Africa and Australia. Click the Indian Ocean.",
          },
        ],
      },
    ],
    hints: ["Find the ocean just south of India."],
    task: { type: "click", target: "indian" },
  },
  {
    id: 5,
    title: "Southern Ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Southern Ocean circles Antarctica at the bottom of the map. Click the Southern Ocean.",
          },
        ],
      },
    ],
    hints: ["Look at the water around Antarctica."],
    task: { type: "click", target: "southern" },
  },
  {
    id: 6,
    title: "Arctic Ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The Arctic Ocean is the smallest ocean. It sits at the top of the map, around the North Pole. Click the Arctic Ocean.",
          },
        ],
      },
    ],
    hints: ["Look at the water at the very top of the map."],
    task: { type: "click", target: "arctic" },
  },
  {
    id: 7,
    title: "Largest and smallest",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which ocean is the largest?",
          },
        ],
      },
    ],
    task: {
      type: "choice",
      answer: "Pacific Ocean",
      options: ["Pacific Ocean", "Arctic Ocean", "Indian Ocean"],
    },
  },
  {
    id: 8,
    title: "Find all five",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click all five oceans. The names will light up as you find them.",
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
      "Start with the easy edges: Arctic at the top, Southern at the bottom.",
    ],
    task: {
      type: "click-all",
      targets: ["pacific", "atlantic", "indian", "southern", "arctic"],
    },
  },
]
