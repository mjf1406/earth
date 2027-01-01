import type { NamedLineId } from "../geo-math"
import type { HemisphereSplit } from "../globe-geometry"
import type { LessonStep } from "./types"

export const EQUATOR_PRIME_MERIDIAN_WIZARD_STEP_COUNT = 12

export type EquatorPrimeMeridianGlobeView = {
  showEquator: boolean
  showPrimeMeridian: boolean
  showAntimeridian: boolean
  showLegend: boolean
  selectedLine: NamedLineId | null
  tintHemispheres: HemisphereSplit | null
  halfMarks: "top-bottom" | "left-right" | null
}

const BOTH_LINES: EquatorPrimeMeridianGlobeView = {
  showEquator: true,
  showPrimeMeridian: true,
  showAntimeridian: false,
  showLegend: false,
  selectedLine: null,
  tintHemispheres: null,
  halfMarks: null,
}

export const EQUATOR_PRIME_MERIDIAN_GLOBE: Record<
  number,
  EquatorPrimeMeridianGlobeView
> = {
  1: { ...BOTH_LINES, showLegend: true },
  2: {
    ...BOTH_LINES,
    showPrimeMeridian: false,
    showLegend: true,
    selectedLine: "equator",
  },
  3: BOTH_LINES,
  4: {
    ...BOTH_LINES,
    showPrimeMeridian: false,
    tintHemispheres: "north-south",
    halfMarks: "top-bottom",
  },
  5: { ...BOTH_LINES, showPrimeMeridian: false },
  6: {
    ...BOTH_LINES,
    showEquator: false,
    showLegend: true,
    selectedLine: "prime-meridian",
  },
  7: BOTH_LINES,
  8: {
    ...BOTH_LINES,
    showEquator: false,
    showAntimeridian: true,
    selectedLine: "prime-meridian",
    tintHemispheres: "east-west",
    halfMarks: "left-right",
  },
  9: {
    ...BOTH_LINES,
    showEquator: false,
    showAntimeridian: true,
    selectedLine: "prime-meridian",
  },
  10: BOTH_LINES,
  11: BOTH_LINES,
  12: {
    ...BOTH_LINES,
    showAntimeridian: true,
    selectedLine: "prime-meridian",
  },
}

export const EQUATOR_PRIME_MERIDIAN_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "Two imaginary lines",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The red line and the yellow line are imaginary lines. An ",
          },
          { kind: "keyword", word: "imaginary line" },
          {
            kind: "text",
            text: " is drawn on maps and globes. You cannot see it on real Earth.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "The equator",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The red line is the equator. It goes all the way around the middle of Earth, halfway between the top and the bottom.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 3,
    title: "Find the equator",
    paragraphs: [
      {
        pieces: [{ kind: "text", text: "Click the equator on the globe." }],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The equator goes around the middle of Earth, halfway between the top and the bottom.",
          },
        ],
      },
    ],
    hints: [
      "Look for the red line that circles Earth around the middle, halfway between the top and the bottom.",
    ],
    task: { type: "click", target: "equator" },
  },
  {
    id: 4,
    title: "Top and bottom",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The equator divides Earth into two halves. The half above the equator is the ",
          },
          { kind: "half", half: "top" },
          {
            kind: "text",
            text: ". The half below the equator is the ",
          },
          { kind: "half", half: "bottom" },
          {
            kind: "text",
            text: ".",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 5,
    title: "Which two halves?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which two halves does the equator make?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The equator divides Earth into the top half and the bottom half.",
          },
        ],
      },
    ],
    hints: [
      "The equator splits Earth into a half above the line and a half below it.",
    ],
    task: {
      type: "choice",
      answer: "Top and bottom",
      options: ["Top and bottom", "Left and right", "The top and one side"],
    },
  },
  {
    id: 6,
    title: "The prime meridian",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The yellow line is the prime meridian. It runs from the top of Earth to the bottom and passes through Greenwich, England.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 7,
    title: "Find the prime meridian",
    paragraphs: [
      {
        pieces: [
          { kind: "text", text: "Click the prime meridian on the globe." },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The prime meridian runs from the top of Earth to the bottom and passes through Greenwich, England.",
          },
        ],
      },
    ],
    hints: [
      "Spin the globe until you see Europe and Africa, then click the yellow line that runs from the top of Earth to the bottom.",
    ],
    task: { type: "click", target: "prime-meridian" },
  },
  {
    id: 8,
    title: "Left and right",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The prime meridian and the ",
          },
          { kind: "keyword", word: "180° line" },
          {
            kind: "text",
            text: " divide Earth into two more halves. When the yellow line is in front of you, the half on the left is the ",
          },
          { kind: "half", half: "left" },
          {
            kind: "text",
            text: ". The half on the right is the ",
          },
          { kind: "half", half: "right" },
          {
            kind: "text",
            text: ".",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 9,
    title: "Which two halves?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which two halves do the prime meridian and the 180° line make?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The prime meridian and the 180° line divide Earth into the left half and the right half.",
          },
        ],
      },
    ],
    hints: [
      "Look at the yellow line. These lines split Earth into a half on the left and a half on the right.",
    ],
    task: {
      type: "choice",
      answer: "Left and right",
      options: ["Top and bottom", "Left and right", "The top and one side"],
    },
  },
  {
    id: 10,
    title: "Greenwich",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Which line passes through Greenwich, England?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The prime meridian passes through Greenwich, England.",
          },
        ],
      },
    ],
    hints: [
      "The equator goes around the middle. The line through Greenwich runs from the top of Earth to the bottom.",
    ],
    task: {
      type: "choice",
      answer: "Prime meridian",
      options: ["Prime meridian", "Equator", "180° line"],
    },
  },
  {
    id: 11,
    title: "The bottom half",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click anywhere in the bottom half of Earth.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The bottom half of Earth is below the equator.",
          },
        ],
      },
    ],
    hints: ["The bottom half is below the red equator line."],
    task: { type: "click", target: "bottom" },
  },
  {
    id: 12,
    title: "The left half",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Click anywhere in the left half of Earth.",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. The left half is on the left side of the yellow prime meridian.",
          },
        ],
      },
    ],
    hints: [
      "Keep the yellow line in front of you, then click the half on the left.",
    ],
    task: { type: "click", target: "left" },
  },
]
