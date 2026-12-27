import type { LessonStep } from "./types"

export const CONTINENTS_WIZARD_STEP_COUNT = 9

export const CONTINENT_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Seven continents",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "A " },
          { kind: "keyword", word: "continent" },
          {
            kind: "text",
            text: " is a huge area of land. Drag the globe to see every side. This lesson uses the seven-continent model: Africa, Antarctica, Asia, Australia, Europe, North America, and South America.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "Africa",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click the continent of Africa." }],
      },
    ],
    hints: [
      "Drag the globe until Africa is in view. It is the large continent south of Europe.",
    ],
    task: { type: "click", target: "africa" },
  },
  {
    id: 3,
    title: "Antarctica",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click Antarctica, the icy continent around the South Pole.",
          },
        ],
      },
    ],
    hints: ["Spin the globe toward the South Pole to find Antarctica."],
    task: { type: "click", target: "antarctica" },
  },
  {
    id: 4,
    title: "Asia",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Asia is the largest continent. Click Asia.",
          },
        ],
      },
    ],
    hints: ["Asia is east of Europe and north of the Indian Ocean."],
    task: { type: "click", target: "asia" },
  },
  {
    id: 5,
    title: "Australia",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click Australia. Australia is both a country and a continent.",
          },
        ],
      },
    ],
    hints: ["Australia is the island continent southeast of Asia."],
    task: { type: "click", target: "australia" },
  },
  {
    id: 6,
    title: "Europe",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click Europe." }],
      },
    ],
    hints: ["Europe is north of Africa and west of Asia."],
    task: { type: "click", target: "europe" },
  },
  {
    id: 7,
    title: "North America",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click North America." }],
      },
    ],
    hints: [
      "North America is the continent that includes Canada, the United States, and Mexico.",
    ],
    task: { type: "click", target: "north-america" },
  },
  {
    id: 8,
    title: "South America",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click South America." }],
      },
    ],
    hints: [
      "South America is south of North America, between the Pacific and Atlantic.",
    ],
    task: { type: "click", target: "south-america" },
  },
  {
    id: 9,
    title: "Find all seven",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click all seven continents. They will light up as you find them.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "You found all seven continents.",
          },
        ],
      },
    ],
    hints: [
      "Work from the bottom up: Antarctica, then Australia, then the larger land masses.",
    ],
    task: {
      type: "click-all",
      targets: [
        "africa",
        "antarctica",
        "asia",
        "australia",
        "europe",
        "north-america",
        "south-america",
      ],
    },
  },
]
