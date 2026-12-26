import type { LessonStep } from "./types"

export const HEMISPHERES_WIZARD_STEP_COUNT = 7

export const HEMISPHERE_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Half of Earth",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "A " },
          { kind: "keyword", word: "hemisphere" },
          {
            kind: "text",
            text: " is half of a sphere. Earth can be split into halves in more than one way.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "Northern Hemisphere",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The equator splits Earth into north and south. Click anywhere in the Northern Hemisphere.",
          },
        ],
      },
    ],
    hints: ["The Northern Hemisphere is above the yellow equator line."],
    task: { type: "click", target: "north" },
  },
  {
    id: 3,
    title: "Southern Hemisphere",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Now click anywhere in the Southern Hemisphere, below the equator.",
          },
        ],
      },
    ],
    hints: ["Australia and Antarctica are south of the equator."],
    task: { type: "click", target: "south" },
  },
  {
    id: 4,
    title: "Eastern Hemisphere",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The prime meridian and the 180° line split Earth into east and west. Click the Eastern Hemisphere.",
          },
        ],
      },
    ],
    hints: [
      "Africa, Europe, Asia, and Australia are mostly in the Eastern Hemisphere.",
    ],
    task: { type: "click", target: "east" },
  },
  {
    id: 5,
    title: "Western Hemisphere",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the Western Hemisphere, west of the prime meridian.",
          },
        ],
      },
    ],
    hints: ["North America and South America are in the Western Hemisphere."],
    task: { type: "click", target: "west" },
  },
  {
    id: 6,
    title: "Two hemispheres at once",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The marker is on the United States. Which two hemispheres is it in?",
          },
        ],
      },
    ],
    hints: ["It is north of the equator and west of the prime meridian."],
    task: {
      type: "choice",
      answer: "Northern and Western",
      options: [
        "Northern and Western",
        "Southern and Eastern",
        "Northern and Eastern",
      ],
    },
  },
  {
    id: 7,
    title: "Australia's two halves",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The marker moved to Australia. Which two hemispheres is Australia in?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Every place on Earth is in two hemispheres: one north or south, and one east or west.",
          },
        ],
      },
    ],
    hints: [
      "Australia is south of the equator and east of the prime meridian.",
    ],
    task: {
      type: "choice",
      answer: "Southern and Eastern",
      options: [
        "Southern and Eastern",
        "Northern and Western",
        "Southern and Western",
      ],
    },
  },
]
