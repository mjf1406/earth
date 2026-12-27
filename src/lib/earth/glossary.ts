export const GLOSSARY = {
  equator:
    "The imaginary line around the middle of Earth. It is 0° latitude and splits Earth into north and south.",
  "prime meridian":
    "The imaginary line from the North Pole to the South Pole that marks 0° longitude. It runs through Greenwich, England.",
  latitude:
    "How far north or south a place is from the equator, measured in degrees.",
  longitude:
    "How far east or west a place is from the prime meridian, measured in degrees.",
  hemisphere:
    "Half of Earth. The equator makes north and south halves. The prime meridian and the 180° line make east and west halves.",
  continent:
    "A very large area of land. Classroom lessons usually name seven continents.",
  ocean: "A huge body of salt water. Earth has five named oceans.",
} as const

export type GlossaryWord = keyof typeof GLOSSARY
