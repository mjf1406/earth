import { describe, expect, it } from "vite-plus/test"

import {
  continentsInModel,
  type ContinentModelId,
  type DisplayedContinentId,
} from "./continents"
import { DISPLAYED_CONTINENT_FILL, OCEAN_PAINT } from "./earth-style"
import { OCEAN_IDS, type OceanId } from "./geo-math"

const MODELS: ContinentModelId[] = [
  "seven",
  "six-eurasia",
  "six-americas",
  "five",
  "four",
]

const MIN_DELTA_E = 15

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "")
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ]
}

function srgbToLinear(channel: number): number {
  const value = channel / 255
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
}

function linearToSrgb(channel: number): number {
  const value = Math.min(1, Math.max(0, channel))
  const encoded =
    value <= 0.0031308 ? 12.92 * value : 1.055 * value ** (1 / 2.4) - 0.055
  return Math.round(encoded * 255)
}

function rgbToLab([r, g, b]: [number, number, number]): [
  number,
  number,
  number,
] {
  const red = srgbToLinear(r)
  const green = srgbToLinear(g)
  const blue = srgbToLinear(b)
  let x = red * 0.4124564 + green * 0.3575761 + blue * 0.1804375
  let y = red * 0.2126729 + green * 0.7151522 + blue * 0.072175
  let z = red * 0.0193339 + green * 0.119192 + blue * 0.9503041
  x /= 0.95047
  z /= 1.08883
  const pivot = (value: number) =>
    value > 0.008856 ? Math.cbrt(value) : 7.787 * value + 16 / 116
  const fx = pivot(x)
  const fy = pivot(y)
  const fz = pivot(z)
  return [116 * fy - 16, 500 * (fx - fy), 200 * (fy - fz)]
}

function deltaE(
  left: [number, number, number],
  right: [number, number, number]
): number {
  const a = rgbToLab(left)
  const b = rgbToLab(right)
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])
}

function applyMatrix(
  matrix: [
    [number, number, number],
    [number, number, number],
    [number, number, number],
  ],
  rgb: [number, number, number]
): [number, number, number] {
  const [red, green, blue] = rgb.map(srgbToLinear) as [number, number, number]
  return [
    linearToSrgb(
      matrix[0][0] * red + matrix[0][1] * green + matrix[0][2] * blue
    ),
    linearToSrgb(
      matrix[1][0] * red + matrix[1][1] * green + matrix[1][2] * blue
    ),
    linearToSrgb(
      matrix[2][0] * red + matrix[2][1] * green + matrix[2][2] * blue
    ),
  ]
}

const CVD_SIMULATIONS = {
  normal: (rgb: [number, number, number]) => rgb,
  deuteranopia: (rgb: [number, number, number]) =>
    applyMatrix(
      [
        [0.367322, 0.860646, -0.227968],
        [0.280085, 0.672501, 0.047413],
        [-0.01182, 0.04294, 0.968881],
      ],
      rgb
    ),
  protanopia: (rgb: [number, number, number]) =>
    applyMatrix(
      [
        [0.152286, 1.052583, -0.204868],
        [0.114503, 0.786281, 0.099216],
        [-0.003882, -0.048116, 1.051998],
      ],
      rgb
    ),
  tritanopia: (rgb: [number, number, number]) =>
    applyMatrix(
      [
        [1.255528, -0.076749, -0.178779],
        [-0.078411, 0.930809, 0.147602],
        [0.004733, 0.691367, 0.3039],
      ],
      rgb
    ),
} as const

describe("continent fill colors", () => {
  it("gives every displayed continent its own color", () => {
    const colors = Object.values(DISPLAYED_CONTINENT_FILL).map((color) =>
      color.toLowerCase()
    )
    expect(new Set(colors).size).toBe(colors.length)
  })

  it("keeps continent colors distinct in every model, including color-vision deficiency", () => {
    for (const model of MODELS) {
      const ids = continentsInModel(model)
      for (const simulate of Object.values(CVD_SIMULATIONS)) {
        for (let i = 0; i < ids.length; i += 1) {
          for (let j = i + 1; j < ids.length; j += 1) {
            const left = ids[i] as DisplayedContinentId
            const right = ids[j] as DisplayedContinentId
            const distance = deltaE(
              simulate(hexToRgb(DISPLAYED_CONTINENT_FILL[left])),
              simulate(hexToRgb(DISPLAYED_CONTINENT_FILL[right]))
            )
            expect(distance).toBeGreaterThanOrEqual(MIN_DELTA_E)
          }
        }
      }
    }
  })
})

describe("ocean paint colors", () => {
  it("gives every ocean its own color", () => {
    const colors = OCEAN_IDS.map((id) => OCEAN_PAINT[id].toLowerCase())
    expect(new Set(colors).size).toBe(colors.length)
  })

  it("keeps ocean paint colors distinct, including color-vision deficiency", () => {
    for (const simulate of Object.values(CVD_SIMULATIONS)) {
      for (let i = 0; i < OCEAN_IDS.length; i += 1) {
        for (let j = i + 1; j < OCEAN_IDS.length; j += 1) {
          const left = OCEAN_IDS[i] as OceanId
          const right = OCEAN_IDS[j] as OceanId
          const distance = deltaE(
            simulate(hexToRgb(OCEAN_PAINT[left])),
            simulate(hexToRgb(OCEAN_PAINT[right]))
          )
          expect(distance).toBeGreaterThanOrEqual(MIN_DELTA_E)
        }
      }
    }
  })
})
