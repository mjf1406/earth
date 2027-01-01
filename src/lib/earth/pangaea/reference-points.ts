import type { PangaeaPieceId } from "./pieces"

/** Present-day points used to solve each piece's rigid rotation. */
export const REFERENCE_POINTS: Record<
  PangaeaPieceId,
  Array<[number, number]>
> = {
  "north-america": [
    [-100, 40],
    [-110, 55],
    [-85, 35],
  ],
  greenland: [
    [-42, 72],
    [-50, 68],
    [-32, 74],
  ],
  "south-america": [
    [-60, -10],
    [-55, -5],
    [-48, -15],
  ],
  africa: [
    [20, 5],
    [25, -20],
    [22, -5],
  ],
  eurasia: [
    [10, 50],
    [8, 49],
    [12, 51],
  ],
  india: [
    [78, 22],
    [76, 18],
    [80, 26],
  ],
  antarctica: [
    [0, -80],
    [40, -78],
    [120, -80],
  ],
  australia: [
    [134, -25],
    [145, -28],
    [122, -22],
  ],
}
