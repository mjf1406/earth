import type { LessonStep } from "./types"

export const GRID_WIZARD_STEP_COUNT = 8

export const GRID_TARGET = { lat: 0, lon: 0 }

export const GRID_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Earth is round",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This is Earth. Drag the globe to spin it. Maps are flat, but Earth is a sphere.",
          },
        ],
      },
    ],
    hints: ["Click and drag on the globe, then let go."],
    task: { type: "spin" },
  },
  {
    id: 2,
    title: "Find the equator",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "The red line around the middle is the " },
          { kind: "keyword", word: "equator" },
          {
            kind: "text",
            text: ". Click the equator on the globe.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The equator is the starting line for measuring north and south.",
          },
        ],
      },
    ],
    hints: [
      "Look for the red line that circles Earth halfway between the poles.",
    ],
    task: { type: "click", target: "equator" },
  },
  {
    id: 3,
    title: "North and south",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Why do you think mapmakers drew the equator around the middle?",
          },
        ],
      },
      {
        reveal: "on-answer",
        pieces: [
          {
            kind: "text",
            text: "The equator splits Earth into a northern half and a southern half. It is 0° latitude.",
          },
        ],
      },
    ],
    task: { type: "reveal" },
  },
  {
    id: 4,
    title: "Find the prime meridian",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "The yellow line is the " },
          { kind: "keyword", word: "prime meridian" },
          {
            kind: "text",
            text: ". It runs from the North Pole to the South Pole. Click it.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The prime meridian is 0° longitude. It passes through Greenwich, England.",
          },
        ],
      },
    ],
    hints: [
      "Spin the globe until you see Europe and Africa, then click the yellow up-and-down line.",
    ],
    task: { type: "click", target: "prime-meridian" },
  },
  {
    id: 5,
    title: "Latitude",
    paragraphs: [
      {
        pieces: [
          { kind: "keyword", word: "latitude" },
          {
            kind: "text",
            text: " lines run east and west, parallel to the equator. Click the equator again. That line is 0° latitude.",
          },
        ],
      },
    ],
    hints: ["Latitude lines never meet. They circle Earth like stacked rings."],
    task: { type: "click", target: "equator" },
  },
  {
    id: 6,
    title: "Longitude",
    paragraphs: [
      {
        pieces: [
          { kind: "keyword", word: "longitude" },
          {
            kind: "text",
            text: " lines run from pole to pole. Click the prime meridian. That line is 0° longitude.",
          },
        ],
      },
    ],
    hints: [
      "Longitude lines meet at the poles. The prime meridian is the starting line.",
    ],
    task: { type: "click", target: "prime-meridian" },
  },
  {
    id: 7,
    title: "The globe grid",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Latitude and longitude make a grid on the globe. Paper maps flatten that same grid. The crossing of 0° latitude and 0° longitude is marked. Read that place: it is 0°, 0°.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 8,
    title: "Find 0°, 0°",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click the place where the equator and the prime meridian cross. That point is 0° latitude and 0° longitude.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "You found 0°, 0°. Every other place can be named with a latitude and a longitude too.",
          },
        ],
      },
    ],
    hints: [
      "Look where the red equator and the yellow prime meridian cross, off the west coast of Africa.",
    ],
    task: { type: "click", target: "origin" },
  },
]
