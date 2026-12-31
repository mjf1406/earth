import { describe, expect, it } from "vite-plus/test"

import {
  countryAt,
  parseClassroomCountries,
  parseCountries,
  regionAt,
  type CountryFeature,
} from "./countries"
import { pointInRing } from "./geo-math"
import countriesGeoText from "../../../public/data/countries.geojson?raw"
import microstatesGeoText from "../../../public/data/countries-microstates.geojson?raw"

const BERM_POINTS: Array<[number, number]> = [
  [-12.500963, 24.770116],
  [-11.392555, 26.883424],
  [-13.89111, 23.691009],
]

const NATURAL_EARTH_MOROCCO_SAHARA = {
  features: [
    {
      properties: { NAME: "Morocco", CONTINENT: "Africa" },
      geometry: {
        type: "Polygon" as const,
        coordinates: [
          [
            [-2.169914, 35.168396],
            [-1.792986, 34.527919],
            [-1.733455, 33.919713],
            [-1.388049, 32.864015],
            [-1.124551, 32.651522],
            [-1.307899, 32.262889],
            [-2.616605, 32.094346],
            [-3.06898, 31.724498],
            [-3.647498, 31.637294],
            [-3.690441, 30.896952],
            [-4.859646, 30.501188],
            [-5.242129, 30.000443],
            [-6.060632, 29.7317],
            [-7.059228, 29.579228],
            [-8.674116, 28.841289],
            [-8.66559, 27.656426],
            [-8.817828, 27.656426],
            [-8.794884, 27.120696],
            [-9.413037, 27.088476],
            [-9.735343, 26.860945],
            [-10.189424, 26.860945],
            [-10.551263, 26.990808],
            [-11.392555, 26.883424],
            [-11.71822, 26.104092],
            [-12.030759, 26.030866],
            [-12.500963, 24.770116],
            [-13.89111, 23.691009],
            [-14.221168, 22.310163],
            [-14.630833, 21.86094],
            [-14.750955, 21.5006],
            [-17.002962, 21.420734],
            [-17.020428, 21.42231],
            [-16.973248, 21.885745],
            [-16.589137, 22.158234],
            [-16.261922, 22.67934],
            [-16.326414, 23.017768],
            [-15.982611, 23.723358],
            [-15.426004, 24.359134],
            [-15.089332, 24.520261],
            [-14.824645, 25.103533],
            [-14.800926, 25.636265],
            [-14.43994, 26.254418],
            [-13.773805, 26.618892],
            [-13.139942, 27.640148],
            [-13.121613, 27.654148],
            [-12.618837, 28.038186],
            [-11.688919, 28.148644],
            [-10.900957, 28.832142],
            [-10.399592, 29.098586],
            [-9.564811, 29.933574],
            [-9.814718, 31.177736],
            [-9.434793, 32.038096],
            [-9.300693, 32.564679],
            [-8.657476, 33.240245],
            [-7.654178, 33.697065],
            [-6.912544, 34.110476],
            [-6.244342, 35.145865],
            [-5.929994, 35.759988],
            [-5.193863, 35.755182],
            [-4.591006, 35.330712],
            [-3.640057, 35.399855],
            [-2.604306, 35.179093],
            [-2.169914, 35.168396],
          ],
        ],
      },
    },
    {
      properties: { NAME: "W. Sahara", CONTINENT: "Africa" },
      geometry: {
        type: "Polygon" as const,
        coordinates: [
          [
            [-8.66559, 27.656426],
            [-8.665124, 27.589479],
            [-8.6844, 27.395744],
            [-8.687294, 25.881056],
            [-11.969419, 25.933353],
            [-11.937224, 23.374594],
            [-12.874222, 23.284832],
            [-13.118754, 22.77122],
            [-12.929102, 21.327071],
            [-16.845194, 21.333323],
            [-17.063423, 20.999752],
            [-17.020428, 21.42231],
            [-17.002962, 21.420734],
            [-14.750955, 21.5006],
            [-14.630833, 21.86094],
            [-14.221168, 22.310163],
            [-13.89111, 23.691009],
            [-12.500963, 24.770116],
            [-12.030759, 26.030866],
            [-11.71822, 26.104092],
            [-11.392555, 26.883424],
            [-10.551263, 26.990808],
            [-10.189424, 26.860945],
            [-9.735343, 26.860945],
            [-9.413037, 27.088476],
            [-8.794884, 27.120696],
            [-8.817828, 27.656426],
            [-8.66559, 27.656426],
          ],
        ],
      },
    },
  ],
}

function countryNamed(
  countries: CountryFeature[],
  name: string
): CountryFeature {
  const country = countries.find((entry) => entry.name === name)
  if (!country) throw new Error(`Missing ${name}`)
  return country
}

function ringHasPoint(
  country: CountryFeature,
  lon: number,
  lat: number,
  epsilon = 1e-4
): boolean {
  return country.rings.some((ring) =>
    ring.some(
      (pair) =>
        Math.abs(pair[0] - lon) < epsilon && Math.abs(pair[1] - lat) < epsilon
    )
  )
}

describe("Morocco and Western Sahara borders", () => {
  const countries = parseCountries(NATURAL_EARTH_MOROCCO_SAHARA)
  const morocco = countryNamed(countries, "Morocco")
  const westernSahara = countryNamed(countries, "W. Sahara")

  it("keeps Morocco north of the straight colonial parallel", () => {
    const lats = morocco.rings.flatMap((ring) => ring.map((pair) => pair[1]))
    expect(Math.min(...lats)).toBeGreaterThan(27.65)
    expect(Math.min(...lats)).toBeLessThan(27.67)
  })

  it("puts the land west of the old sand wall inside Western Sahara", () => {
    const point = { lon: -13.5, lat: 24.0 }
    expect(countryAt(countries, point)?.name).toBe("W. Sahara")
    expect(
      morocco.rings.some((ring) => pointInRing(point.lon, point.lat, ring))
    ).toBe(false)
    expect(
      westernSahara.rings.some((ring) =>
        pointInRing(point.lon, point.lat, ring)
      )
    ).toBe(true)
  })

  it("shares a straight Morocco / Western Sahara border instead of the berm", () => {
    for (const [lon, lat] of BERM_POINTS) {
      expect(ringHasPoint(morocco, lon, lat)).toBe(false)
      expect(ringHasPoint(westernSahara, lon, lat)).toBe(false)
    }

    const shared = morocco.rings
      .flat()
      .filter((pair) => ringHasPoint(westernSahara, pair[0], pair[1], 1e-5))
    expect(shared.length).toBeGreaterThan(1)
    for (const pair of shared) {
      expect(pair[1]).toBeCloseTo(27.656426, 5)
    }
  })

  it("still treats the rewritten Western Sahara as Africa", () => {
    expect(morocco.continent).toBe("africa")
    expect(westernSahara.continent).toBe("africa")
    expect(regionAt(countries, { lon: -13.5, lat: 24.0 })).toEqual({
      kind: "continent",
      id: "africa",
    })
  })
})

describe("classroom continent borders", () => {
  const countries = parseCountries(
    JSON.parse(countriesGeoText) as Parameters<typeof parseCountries>[0]
  )

  it("puts Moscow and Paris in Europe", () => {
    expect(regionAt(countries, { lat: 55.75, lon: 37.62 })).toEqual({
      kind: "continent",
      id: "europe",
    })
    expect(regionAt(countries, { lat: 48.86, lon: 2.35 })).toEqual({
      kind: "continent",
      id: "europe",
    })
  })

  it("puts Novosibirsk and eastern Siberia in Asia", () => {
    expect(regionAt(countries, { lat: 55.03, lon: 82.92 })).toEqual({
      kind: "continent",
      id: "asia",
    })
    expect(regionAt(countries, { lat: 62.03, lon: 129.73 })).toEqual({
      kind: "continent",
      id: "asia",
    })
  })

  it("puts Cayenne in South America", () => {
    expect(regionAt(countries, { lat: 4.92, lon: -52.31 })).toEqual({
      kind: "continent",
      id: "south-america",
    })
  })
})

describe("classroom microstate countries", () => {
  const countries = parseClassroomCountries(
    JSON.parse(countriesGeoText) as Parameters<typeof parseCountries>[0],
    JSON.parse(microstatesGeoText) as Parameters<typeof parseCountries>[0]
  )

  it("adds the missing least-populous and smallest countries", () => {
    expect(countries.some((country) => country.name === "Seychelles")).toBe(
      true
    )
    expect(countries.some((country) => country.name === "Maldives")).toBe(true)
    expect(countries.some((country) => country.name === "Nauru")).toBe(true)
    expect(countries.some((country) => country.name === "Vatican")).toBe(true)
    expect(
      countries.some((country) => country.name === "St. Kitts and Nevis")
    ).toBe(true)
  })

  it("keeps those countries on their classroom continents", () => {
    expect(
      countries.find((country) => country.name === "Seychelles")?.continent
    ).toBe("africa")
    expect(
      countries.find((country) => country.name === "Maldives")?.continent
    ).toBe("asia")
    expect(
      countries.find((country) => country.name === "Nauru")?.continent
    ).toBe("australia")
    expect(
      countries.find((country) => country.name === "Vatican")?.continent
    ).toBe("europe")
    expect(
      countries.find((country) => country.name === "St. Kitts and Nevis")
        ?.continent
    ).toBe("north-america")
  })
})
