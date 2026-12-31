import { describe, expect, it } from "vite-plus/test"

import {
  continentCountryHighlights,
  continentFacts,
  continentForModel,
  continentSizeOrder,
  continentsInModel,
  COUNTRY_RECORD_FILL,
  DEFAULT_CONTINENT_MODEL,
  DISPLAYED_CONTINENT_LABELS,
  formatContinentArea,
  formatContinentElevation,
  formatContinentPopulation,
  formatCountryArea,
  readContinentArea,
  readContinentElevation,
  readContinentPopulation,
  readCountryArea,
  type ContinentModelId,
} from "./continents"
import { countryAt, parseClassroomCountries, parseCountries } from "./countries"
import type { ContinentId } from "./geo-math"
import { pointInPolygons } from "./land"
import countriesGeoText from "../../../public/data/countries.geojson?raw"
import microstatesGeoText from "../../../public/data/countries-microstates.geojson?raw"

const countries = parseClassroomCountries(
  JSON.parse(countriesGeoText) as Parameters<typeof parseCountries>[0],
  JSON.parse(microstatesGeoText) as Parameters<typeof parseCountries>[0]
)

function displayedContinentNear(
  lat: number,
  lon: number,
  model: ContinentModelId
) {
  const offsets = [0, 0.2, -0.2, 0.5, -0.5, 1, -1]
  for (const dLat of offsets) {
    for (const dLon of offsets) {
      const country = countryAt(countries, { lat: lat + dLat, lon: lon + dLon })
      if (!country?.continent) continue
      return continentForModel(country.continent, model)
    }
  }
  return null
}

describe("classroom continent models", () => {
  it("defaults to the seven-continent model", () => {
    expect(DEFAULT_CONTINENT_MODEL).toBe("seven")
    expect(continentsInModel("seven")).toEqual([
      "africa",
      "antarctica",
      "asia",
      "australia",
      "europe",
      "north-america",
      "south-america",
    ])
  })

  it("maps Europe and Asia to Eurasia in the six-continent Eurasia model", () => {
    expect(continentForModel("europe", "six-eurasia")).toBe("eurasia")
    expect(continentForModel("asia", "six-eurasia")).toBe("eurasia")
    expect(continentForModel("africa", "six-eurasia")).toBe("africa")
    expect(continentsInModel("six-eurasia")).toHaveLength(6)
  })

  it("maps North and South America to the Americas in the six-continent Americas model", () => {
    expect(continentForModel("north-america", "six-americas")).toBe("americas")
    expect(continentForModel("south-america", "six-americas")).toBe("americas")
    expect(continentsInModel("six-americas")).toHaveLength(6)
  })

  it("leaves Antarctica out of the five-continent model", () => {
    expect(continentForModel("antarctica", "five")).toBeNull()
    expect(continentForModel("australia", "five")).toBe("oceania")
    expect(continentForModel("north-america", "five")).toBe("america")
    expect(continentsInModel("five")).toEqual([
      "africa",
      "america",
      "asia",
      "europe",
      "oceania",
    ])
  })

  it("maps the four-continent model", () => {
    expect(continentForModel("africa", "four")).toBe("afro-eurasia")
    expect(continentForModel("europe", "four")).toBe("afro-eurasia")
    expect(continentForModel("asia", "four")).toBe("afro-eurasia")
    expect(continentForModel("north-america", "four")).toBe("americas")
    expect(continentsInModel("four")).toHaveLength(4)
  })

  it("keeps seven-continent ids unchanged in the default model", () => {
    const ids: ContinentId[] = [
      "africa",
      "antarctica",
      "asia",
      "australia",
      "europe",
      "north-america",
      "south-america",
    ]
    for (const id of ids) {
      expect(continentForModel(id, "seven")).toBe(id)
    }
  })

  it("orders continents in each model from largest to smallest", () => {
    expect(continentSizeOrder("seven")[0]).toBe("asia")
    expect(continentSizeOrder("six-eurasia")[0]).toBe("eurasia")
    expect(continentSizeOrder("four")[0]).toBe("afro-eurasia")
  })

  it("gives Antarctica no countries", () => {
    const facts = continentFacts("seven", "antarctica")
    expect(facts?.mostPopulous).toBeNull()
    expect(facts?.leastPopulous).toBeNull()
    expect(facts?.largestCountry).toBeNull()
    expect(facts?.smallestCountry).toBeNull()
  })

  it("combines country records across member continents", () => {
    const eurasia = continentFacts("six-eurasia", "eurasia")
    expect(eurasia?.mostPopulous?.name).toBe("India")
    expect(eurasia?.leastPopulous?.name).toBe("Vatican City")
    expect(eurasia?.largestCountry?.name).toBe("Russia")
    expect(eurasia?.smallestCountry?.name).toBe("Vatican City")
    expect(eurasia?.highestName).toBe("Mount Everest")
    expect(eurasia?.lowestName).toBe("Dead Sea")

    const americas = continentFacts("six-americas", "americas")
    expect(americas?.highestName).toBe("Aconcagua")
    expect(americas?.lowestName).toBe("Laguna del Carbón")
    expect(americas?.largestCountry?.name).toBe("Canada")
    expect(americas?.smallestCountry?.name).toBe("Saint Kitts and Nevis")
  })

  it("keeps each highest and lowest point on its displayed continent", () => {
    for (const model of [
      "seven",
      "six-eurasia",
      "six-americas",
      "five",
      "four",
    ] as const) {
      for (const id of continentsInModel(model)) {
        const facts = continentFacts(model, id)
        expect(facts).not.toBeNull()
        expect(
          displayedContinentNear(
            facts!.highestPoint.lat,
            facts!.highestPoint.lon,
            model
          )
        ).toBe(id)
        expect(
          displayedContinentNear(
            facts!.lowestPoint.lat,
            facts!.lowestPoint.lon,
            model
          )
        ).toBe(id)
      }
    }
  })

  it("labels every displayed continent", () => {
    for (const model of [
      "seven",
      "six-eurasia",
      "six-americas",
      "five",
      "four",
    ] as const) {
      for (const id of continentsInModel(model)) {
        expect(DISPLAYED_CONTINENT_LABELS[id].length).toBeGreaterThan(0)
      }
    }
  })

  it("reads continent fact numbers aloud", () => {
    expect(formatContinentArea(44.6, "metric")).toBe("44.6 million km²")
    expect(readContinentArea(44.6, "metric")).toBe(
      "forty-four point six million kilometers squared"
    )
    expect(formatContinentElevation(8849, "metric")).toBe("8,849 m")
    expect(readContinentElevation(8849, "metric")).toBe(
      "eight thousand eight hundred forty-nine meters"
    )
    expect(formatContinentElevation(-430, "metric")).toBe(
      "430 m below sea level"
    )
    expect(readContinentElevation(-430, "metric")).toBe(
      "four hundred thirty meters below sea level"
    )
    expect(formatContinentPopulation(1_430_000_000)).toBe("about 1.4 billion")
    expect(readContinentPopulation(1_430_000_000)).toBe(
      "about one point four billion"
    )
    expect(formatContinentPopulation(224_000_000)).toBe("about 224 million")
    expect(readContinentPopulation(224_000_000)).toBe(
      "about two hundred twenty-four million"
    )
    expect(formatContinentPopulation(100_000)).toBe("about 100,000")
    expect(readContinentPopulation(100_000)).toBe("about one hundred thousand")
    expect(formatCountryArea(17_098_242, "metric")).toBe("17.1 million km²")
    expect(readCountryArea(17_098_242, "metric")).toBe(
      "seventeen point one million kilometers squared"
    )
    expect(formatCountryArea(163_820, "metric")).toBe("163,820 km²")
    expect(readCountryArea(163_820, "metric")).toBe(
      "one hundred sixty-three thousand eight hundred twenty kilometers squared"
    )
    expect(formatCountryArea(0.49, "metric")).toBe("0.49 km²")
    expect(readCountryArea(0.49, "metric")).toBe(
      "zero point four nine kilometers squared"
    )
  })

  it("resolves every record country on the classroom map", () => {
    for (const model of [
      "seven",
      "six-eurasia",
      "six-americas",
      "five",
      "four",
    ] as const) {
      for (const id of continentsInModel(model)) {
        const facts = continentFacts(model, id)
        expect(facts).not.toBeNull()
        if (!facts?.mostPopulous) continue
        const highlights = continentCountryHighlights(facts, countries, model)
        const mapNames = new Set(
          [
            facts.mostPopulous,
            facts.leastPopulous,
            facts.largestCountry,
            facts.smallestCountry,
          ].map((fact) => fact?.mapName)
        )
        expect(highlights).toHaveLength(mapNames.size)
        for (const highlight of highlights) {
          expect(highlight.continents.length).toBeGreaterThan(0)
          const matches = countries.filter(
            (country) =>
              country.name === highlight.mapName &&
              highlight.continents.includes(country.continent)
          )
          expect(matches.length).toBeGreaterThan(0)
          const inside = matches.some((country) =>
            pointInPolygons(
              country.polygons,
              highlight.point.lon,
              highlight.point.lat
            )
          )
          expect(inside).toBe(true)
        }
      }
    }
  })

  it("collapses overlapping country roles into one highlight", () => {
    const africa = continentFacts("seven", "africa")
    expect(africa).not.toBeNull()
    const highlights = continentCountryHighlights(africa!, countries, "seven")
    const seychelles = highlights.find(
      (highlight) => highlight.mapName === "Seychelles"
    )
    expect(seychelles?.roles).toEqual(["leastPopulous", "smallestCountry"])
    expect(seychelles?.fill).toBe(COUNTRY_RECORD_FILL.combined)
    expect(seychelles?.label).toBe("Seychelles · least populous, smallest")
    expect(highlights).toHaveLength(3)
  })

  it("highlights only the Russia piece that belongs to the selected continent", () => {
    const europe = continentFacts("seven", "europe")
    const eurasia = continentFacts("six-eurasia", "eurasia")
    expect(europe).not.toBeNull()
    expect(eurasia).not.toBeNull()
    const europeRussia = continentCountryHighlights(
      europe!,
      countries,
      "seven"
    ).find((highlight) => highlight.mapName === "Russia")
    const eurasiaRussia = continentCountryHighlights(
      eurasia!,
      countries,
      "six-eurasia"
    ).find((highlight) => highlight.mapName === "Russia")
    expect(europeRussia?.continents).toEqual(["europe"])
    expect(eurasiaRussia?.continents.sort()).toEqual(["asia", "europe"])
  })

  it("reads continent fact numbers aloud in imperial units", () => {
    expect(formatContinentArea(44.6, "imperial")).toBe("17.2 million sq mi")
    expect(readContinentArea(44.6, "imperial")).toBe(
      "seventeen point two million square miles"
    )
    expect(formatContinentElevation(8849, "imperial")).toBe("29,032 ft")
    expect(readContinentElevation(8849, "imperial")).toBe(
      "twenty-nine thousand thirty-two feet"
    )
    expect(formatContinentElevation(-430, "imperial")).toBe(
      "1,411 ft below sea level"
    )
    expect(readContinentElevation(-430, "imperial")).toBe(
      "one thousand four hundred eleven feet below sea level"
    )
    expect(formatCountryArea(17_098_242, "imperial")).toBe("6.6 million sq mi")
    expect(readCountryArea(17_098_242, "imperial")).toBe(
      "six point six million square miles"
    )
    expect(formatCountryArea(163_820, "imperial")).toBe("63,251 sq mi")
    expect(readCountryArea(163_820, "imperial")).toBe(
      "sixty-three thousand two hundred fifty-one square miles"
    )
    expect(formatCountryArea(0.49, "imperial")).toBe("0.19 sq mi")
    expect(readCountryArea(0.49, "imperial")).toBe(
      "zero point one nine square miles"
    )
  })
})
