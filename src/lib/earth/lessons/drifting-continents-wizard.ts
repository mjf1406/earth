import type { LatLon } from "../geo-math"
import type { FossilId } from "../pangaea/fossils"
import type { PangaeaPieceId } from "../pangaea/pieces"
import type { LessonStep } from "./types"

export const DRIFTING_CONTINENTS_WIZARD_STEP_COUNT = 15

export type DriftScreen = {
  ageMa: number
  focusPoint: LatLon | null
  showLabels: boolean
  fossils: FossilId[] | null
  highlightPiece: PangaeaPieceId | null
  showSlider: boolean
}

const TODAY: DriftScreen = {
  ageMa: 0,
  focusPoint: { lat: 8, lon: -30 },
  showLabels: true,
  fossils: null,
  highlightPiece: null,
  showSlider: false,
}

const PANGAEA: DriftScreen = {
  ageMa: 250,
  focusPoint: { lat: -18, lon: 8 },
  showLabels: true,
  fossils: null,
  highlightPiece: null,
  showSlider: false,
}

export const DRIFT_SCREEN: Record<number, DriftScreen> = {
  1: TODAY,
  2: { ...TODAY, showLabels: false, focusPoint: { lat: -10, lon: -25 } },
  3: TODAY,
  4: PANGAEA,
  5: { ...PANGAEA, showLabels: false, highlightPiece: null },
  6: {
    ...PANGAEA,
    fossils: ["mesosaurus"],
    focusPoint: { lat: -22, lon: -5 },
  },
  7: {
    ...PANGAEA,
    fossils: ["lystrosaurus"],
    showLabels: false,
    focusPoint: { lat: -28, lon: 30 },
  },
  8: PANGAEA,
  9: TODAY,
  10: TODAY,
  11: {
    ...TODAY,
    ageMa: 150,
    focusPoint: { lat: -10, lon: -10 },
  },
  12: {
    ...TODAY,
    ageMa: 100,
    showLabels: false,
    focusPoint: { lat: 5, lon: -25 },
  },
  13: { ...TODAY, focusPoint: { lat: 28, lon: 84 } },
  14: TODAY,
  15: { ...TODAY, showSlider: true, showLabels: true },
}

export const LYSTROSAURUS_LANDS: PangaeaPieceId[] = [
  "africa",
  "india",
  "antarctica",
]

export const DRIFT_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Do continents move?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Look at the continents on this globe. Do they stay in the same place forever?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "No. Continents move, but they move very slowly.",
          },
        ],
      },
    ],
    hints: ["Think about a very long time, much longer than a person's life."],
    task: {
      type: "choice",
      answer: "No, they move",
      options: ["Yes, they stay put", "No, they move"],
    },
  },
  {
    id: 2,
    title: "A fitting coast",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The east coast of South America looks like it could fit against another coast. Click the land that fits.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. South America and Africa look like two puzzle pieces.",
          },
        ],
      },
    ],
    hints: [
      "Look across the Atlantic Ocean, east of South America.",
      "The matching land is the continent south of Europe.",
    ],
    task: { type: "click", target: "africa" },
  },
  {
    id: 3,
    title: "Alfred Wegener",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "In 1912, Alfred Wegener said the continents had once been joined. He called the idea continental drift. Many people did not believe him yet.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 4,
    title: "Pangaea",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Watch time run backward. About 250 million years ago, the continents were joined in one huge land. That land is called ",
          },
          { kind: "keyword", word: "Pangaea" },
          { kind: "text", text: "." },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 5,
    title: "Find India",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "India was not yet joined to Asia. Click India on Pangaea.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Long ago, India sat near Africa and Antarctica.",
          },
        ],
      },
    ],
    hints: [
      "India is the orange piece.",
      "Look south of Africa, next to Antarctica.",
    ],
    task: { type: "click", target: "india" },
  },
  {
    id: 6,
    title: "A fossil clue",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "A " },
          { kind: "keyword", word: "fossil" },
          {
            kind: "text",
            text: " is a trace of a living thing, kept in rock. Mesosaurus fossils are found in South America and Africa. How could that happen?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The continents were joined, so the animal could live on both lands.",
          },
        ],
      },
    ],
    hints: [
      "Mesosaurus lived in fresh water. It was not a strong ocean swimmer.",
    ],
    task: {
      type: "choice",
      answer: "The continents were joined",
      options: [
        "The animal swam across the ocean",
        "People carried the fossils",
        "The continents were joined",
      ],
    },
  },
  {
    id: 7,
    title: "Find the Lystrosaurus lands",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Lystrosaurus fossils are found on three lands. Click Africa, India, and Antarctica.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Those three lands were close together on Pangaea.",
          },
        ],
      },
    ],
    hints: [
      "Start with Africa, the large piece in the middle.",
      "India and Antarctica sit against the south side of Africa.",
    ],
    task: { type: "click-all", targets: LYSTROSAURUS_LANDS },
  },
  {
    id: 8,
    title: "More clues",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Wegener also found matching rocks and mountains on coasts that are now far apart. He found traces of ancient ice on lands that are warm today. Those clues fit if the lands were once joined.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 9,
    title: "Why people doubted him",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Wegener could not explain what moved the continents. Many scientists did not believe him. Later, new evidence showed that the ocean floor is spreading.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 10,
    title: "Tectonic plates",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Earth's outer shell is broken into pieces called ",
          },
          { kind: "keyword", word: "tectonic plate" },
          {
            kind: "text",
            text: "s. The plates move, and the continents ride on them.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 11,
    title: "Pangaea breaks apart",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Watch the land move forward in time. About 150 million years ago, Pangaea was breaking apart. The continents were drifting away from each other.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 12,
    title: "A new ocean",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "As the Americas moved away from Africa and Europe, a new ocean opened between them. Which ocean is that?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The Atlantic Ocean opened as those continents drifted apart.",
          },
        ],
      },
    ],
    hints: ["Look at the water between the Americas and Africa."],
    task: {
      type: "choice",
      answer: "Atlantic Ocean",
      options: ["Pacific Ocean", "Indian Ocean", "Atlantic Ocean"],
    },
  },
  {
    id: 13,
    title: "India meets Asia",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "India drifted north and crashed into Asia. The crash pushed up the Himalayas, the highest mountains on Earth.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 14,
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
            text: "Yes. Plates move about as fast as fingernails grow. That is slow, but over millions of years the continents travel far.",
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
    id: 15,
    title: "Time machine",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Use the slider to move through time. Watch the continents drift from Pangaea to the Earth we know today.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
]
