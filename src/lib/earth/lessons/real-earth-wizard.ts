import type { EarthShape } from "../real-earth"
import type { LessonStep } from "./types"

export const REAL_EARTH_WIZARD_STEP_COUNT = 11

export type RealEarthClassroomScreen = {
  visual: "classroom"
  showContinentColors: boolean
  showContinentLabels: boolean
  showLines: boolean
  hideLinesOnSuccess: boolean
}

export type RealEarthModelScreen = {
  visual: "model"
  look: "model" | "real"
  shape: EarthShape
  showOutline: boolean
  view: "equator" | "day" | "night"
  squishLabel: boolean
}

export type RealEarthPhotoScreen = {
  visual: "photo"
}

export type RealEarthScreen =
  | RealEarthClassroomScreen
  | RealEarthModelScreen
  | RealEarthPhotoScreen

const CLASSROOM: RealEarthClassroomScreen = {
  visual: "classroom",
  showContinentColors: true,
  showContinentLabels: true,
  showLines: true,
  hideLinesOnSuccess: false,
}

const MODEL: RealEarthModelScreen = {
  visual: "model",
  look: "model",
  shape: "sphere",
  showOutline: true,
  view: "equator",
  squishLabel: false,
}

export const REAL_EARTH_SCREEN: Record<number, RealEarthScreen> = {
  1: CLASSROOM,
  2: { ...CLASSROOM, hideLinesOnSuccess: true },
  3: {
    ...CLASSROOM,
    showContinentColors: false,
    showContinentLabels: false,
    showLines: false,
  },
  4: MODEL,
  5: { ...MODEL, shape: "exaggerated", squishLabel: true },
  6: { ...MODEL, shape: "exaggerated", squishLabel: true },
  7: { ...MODEL, shape: "true" },
  8: { ...MODEL, shape: "true" },
  9: {
    ...MODEL,
    look: "real",
    shape: "true",
    showOutline: false,
    view: "day",
  },
  10: {
    ...MODEL,
    look: "real",
    shape: "true",
    showOutline: false,
    view: "night",
  },
  11: { visual: "photo" },
}

export const REAL_EARTH_STEPS: LessonStep[] = [
  {
    id: 1,
    title: "A globe is a map too",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "You have used a globe in every lesson. A globe is a 3D map of Earth. It is round, but it is still a map. A mapmaker chose what to draw on it.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 2,
    title: "Lines on a map",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The equator is drawn in red on this globe. Is a red line painted around the real Earth?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "No. The equator and the prime meridian are imaginary lines. People agreed to draw them. You cannot see them on Earth.",
          },
        ],
      },
    ],
    hints: ["Think about flying over the ocean. Would you see a red line?"],
    task: {
      type: "choice",
      answer: "No",
      options: ["Yes", "No"],
    },
  },
  {
    id: 3,
    title: "Names and colors",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This globe has no names and no continent colors. The real Earth has no labels and no painted continents either. Those are added to the map so we can learn.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 4,
    title: "A perfect ball?",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The dashed circle is a perfect ball. Is Earth a perfect ball?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "No. Earth is almost a ball, but not quite.",
          },
        ],
      },
    ],
    hints: ["Earth spins. Think about what spinning can do to a soft ball."],
    task: {
      type: "choice",
      answer: "No",
      options: ["Yes", "No"],
    },
  },
  {
    id: 5,
    title: "Earth spins",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Earth spins. The spinning pushes the middle out, so Earth is a little wider around the equator and a little shorter from ",
          },
          { kind: "keyword", word: "pole" },
          {
            kind: "text",
            text: " to pole. The squish here is made bigger so you can see it.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 6,
    title: "An oblate spheroid",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "The name for this shape is an ",
          },
          { kind: "keyword", word: "oblate spheroid" },
          {
            kind: "text",
            text: ". An oblate spheroid is a ball that is slightly squished. Where is Earth wider?",
          },
        ],
      },
      {
        reveal: "on-success",
        pieces: [
          {
            kind: "text",
            text: "Yes. Earth is wider around the equator.",
          },
        ],
      },
    ],
    hints: ["Look at the middle of the shape, then at the top and bottom."],
    task: {
      type: "choice",
      answer: "Around the equator",
      options: ["From pole to pole", "Around the equator"],
    },
  },
  {
    id: 7,
    title: "The true squish",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Now the shape is back to the true squish. Earth is about 43 kilometers wider through the equator than from pole to pole. That is too little to see, so Earth still looks like a ball.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 8,
    title: "A mountain surprise",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "Because of the bulge, the top of Chimborazo in Ecuador is about 2 kilometers farther from Earth's center than the top of Mount Everest. Everest is still the highest mountain above ",
          },
          { kind: "keyword", word: "sea level" },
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
    title: "This is Earth",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This is Earth. The picture is built from many NASA ",
          },
          { kind: "keyword", word: "satellite" },
          {
            kind: "text",
            text: " images. You can see oceans, land, ice, and clouds. Spin it and zoom in.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 10,
    title: "City lights",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "On the night side, city lights shine. People light up the places where they live.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
  {
    id: 11,
    title: "One real photo",
    paragraphs: [
      {
        pieces: [
          {
            kind: "text",
            text: "This photo is called the Blue Marble. The Apollo 17 crew took it on December 7, 1972, as they flew toward the Moon. A render is still a picture someone made. This is a real photo of Earth.",
          },
        ],
      },
    ],
    task: { type: "none" },
  },
]
