import {
  CONTINENT_CENTERS,
  CONTINENT_LABELS,
  type ContinentId,
  type LatLon,
} from "./geo-math"
import { countryPinPoint, type CountryFeature } from "./countries"
import { km2ToSqMi, metersToFeet, type UnitSystem } from "../units"
import { decimalToWords, integerToWords, numberToWords } from "./number-words"

export type ContinentModelId =
  | "seven"
  | "six-eurasia"
  | "six-americas"
  | "five"
  | "four"

export type DisplayedContinentId =
  | ContinentId
  | "eurasia"
  | "americas"
  | "america"
  | "oceania"
  | "afro-eurasia"

export type ContinentCountryFact = {
  name: string
  mapName: string
  population: number
  areaKm2: number
}

export type CountryRecordRole =
  | "mostPopulous"
  | "leastPopulous"
  | "largestCountry"
  | "smallestCountry"

export type ContinentCountryHighlight = {
  name: string
  mapName: string
  roles: CountryRecordRole[]
  fill: string
  label: string
  point: LatLon
  continents: Array<ContinentId | null>
}

export const COUNTRY_RECORD_ROLE_ORDER: CountryRecordRole[] = [
  "mostPopulous",
  "leastPopulous",
  "largestCountry",
  "smallestCountry",
]

export const COUNTRY_RECORD_ROLE_LABELS: Record<CountryRecordRole, string> = {
  mostPopulous: "most populous",
  leastPopulous: "least populous",
  largestCountry: "largest",
  smallestCountry: "smallest",
}

/** Role colors for continent country records on the continents concept globe. */
export const COUNTRY_RECORD_FILL = {
  mostPopulous: "#E11D48",
  leastPopulous: "#2563EB",
  largestCountry: "#7C3AED",
  smallestCountry: "#EA580C",
  combined: "#FDE047",
} as const

export type ContinentFacts = {
  id: DisplayedContinentId
  areaMillionKm2: number
  description: string
  highestName: string
  highestElevationM: number
  highestPoint: LatLon
  lowestName: string
  lowestElevationM: number
  lowestPoint: LatLon
  mostPopulous: ContinentCountryFact | null
  leastPopulous: ContinentCountryFact | null
  largestCountry: ContinentCountryFact | null
  smallestCountry: ContinentCountryFact | null
  focus: LatLon
}

export const DEFAULT_CONTINENT_MODEL: ContinentModelId = "seven"

export const CONTINENT_MODEL_ORDER: ContinentModelId[] = [
  "seven",
  "six-eurasia",
  "six-americas",
  "five",
  "four",
]

export const CONTINENT_MODEL_LABELS: Record<ContinentModelId, string> = {
  seven: "7",
  "six-eurasia": "6 Eurasia",
  "six-americas": "6 Americas",
  five: "5",
  four: "4",
}

export const DISPLAYED_CONTINENT_LABELS: Record<DisplayedContinentId, string> =
  {
    ...CONTINENT_LABELS,
    eurasia: "Eurasia",
    americas: "Americas",
    america: "America",
    oceania: "Oceania",
    "afro-eurasia": "Afro-Eurasia",
  }

export const DISPLAYED_CONTINENT_CENTERS: Record<DisplayedContinentId, LatLon> =
  {
    ...CONTINENT_CENTERS,
    eurasia: { lat: 50, lon: 60 },
    americas: { lat: 15, lon: -80 },
    america: { lat: 15, lon: -80 },
    oceania: { lat: -25, lon: 134 },
    "afro-eurasia": { lat: 20, lon: 30 },
  }

const NIGERIA: ContinentCountryFact = {
  name: "Nigeria",
  mapName: "Nigeria",
  population: 224_000_000,
  areaKm2: 923_768,
}
const SEYCHELLES: ContinentCountryFact = {
  name: "Seychelles",
  mapName: "Seychelles",
  population: 100_000,
  areaKm2: 455,
}
const ALGERIA: ContinentCountryFact = {
  name: "Algeria",
  mapName: "Algeria",
  population: 45_000_000,
  areaKm2: 2_381_741,
}
const INDIA: ContinentCountryFact = {
  name: "India",
  mapName: "India",
  population: 1_430_000_000,
  areaKm2: 3_287_263,
}
const MALDIVES: ContinentCountryFact = {
  name: "Maldives",
  mapName: "Maldives",
  population: 520_000,
  areaKm2: 300,
}
const CHINA: ContinentCountryFact = {
  name: "China",
  mapName: "China",
  population: 1_410_000_000,
  areaKm2: 9_596_961,
}
const AUSTRALIA: ContinentCountryFact = {
  name: "Australia",
  mapName: "Australia",
  population: 26_000_000,
  areaKm2: 7_692_024,
}
const NAURU: ContinentCountryFact = {
  name: "Nauru",
  mapName: "Nauru",
  population: 12_000,
  areaKm2: 21,
}
const RUSSIA: ContinentCountryFact = {
  name: "Russia",
  mapName: "Russia",
  population: 144_000_000,
  areaKm2: 17_098_242,
}
const VATICAN: ContinentCountryFact = {
  name: "Vatican City",
  mapName: "Vatican",
  population: 800,
  areaKm2: 0.49,
}
const UNITED_STATES: ContinentCountryFact = {
  name: "United States",
  mapName: "United States of America",
  population: 335_000_000,
  areaKm2: 9_833_517,
}
const SAINT_KITTS: ContinentCountryFact = {
  name: "Saint Kitts and Nevis",
  mapName: "St. Kitts and Nevis",
  population: 48_000,
  areaKm2: 261,
}
const CANADA: ContinentCountryFact = {
  name: "Canada",
  mapName: "Canada",
  population: 40_000_000,
  areaKm2: 9_984_670,
}
const BRAZIL: ContinentCountryFact = {
  name: "Brazil",
  mapName: "Brazil",
  population: 216_000_000,
  areaKm2: 8_515_767,
}
const SURINAME: ContinentCountryFact = {
  name: "Suriname",
  mapName: "Suriname",
  population: 620_000,
  areaKm2: 163_820,
}

const COUNTRY_PIN_FALLBACK: Record<string, LatLon> = {
  Seychelles: { lat: -4.676659, lon: 55.480175 },
  Maldives: { lat: 4.174441, lon: 73.507554 },
  Nauru: { lat: -0.520261, lon: 166.932644 },
  Vatican: { lat: 41.903323, lon: 12.453418 },
  "St. Kitts and Nevis": { lat: 17.336558, lon: -62.757975 },
}

/** CIA World Factbook areas, elevations, and country records, rounded for classroom use. */
const SEVEN_CONTINENT_FACTS: Record<ContinentId, ContinentFacts> = {
  africa: {
    id: "africa",
    areaMillionKm2: 30.4,
    description:
      "Africa is the second largest continent. It lies south of Europe, with the Atlantic Ocean on the west and the Indian Ocean on the east.",
    highestName: "Kilimanjaro",
    highestElevationM: 5895,
    highestPoint: { lat: -3.07, lon: 37.35 },
    lowestName: "Lake Assal",
    lowestElevationM: -155,
    lowestPoint: { lat: 11.65, lon: 42.41 },
    mostPopulous: NIGERIA,
    leastPopulous: SEYCHELLES,
    largestCountry: ALGERIA,
    smallestCountry: SEYCHELLES,
    focus: CONTINENT_CENTERS.africa,
  },
  antarctica: {
    id: "antarctica",
    areaMillionKm2: 14.2,
    description:
      "Antarctica is the icy continent around the South Pole. It is the fifth largest continent.",
    highestName: "Vinson Massif",
    highestElevationM: 4892,
    highestPoint: { lat: -78.53, lon: -85.62 },
    lowestName: "Bentley Subglacial Trench",
    lowestElevationM: -2540,
    lowestPoint: { lat: -80.32, lon: -110 },
    mostPopulous: null,
    leastPopulous: null,
    largestCountry: null,
    smallestCountry: null,
    focus: CONTINENT_CENTERS.antarctica,
  },
  asia: {
    id: "asia",
    areaMillionKm2: 44.6,
    description:
      "Asia is the largest continent. It lies east of Europe and north of the Indian Ocean.",
    highestName: "Mount Everest",
    highestElevationM: 8849,
    highestPoint: { lat: 27.99, lon: 86.93 },
    lowestName: "Dead Sea",
    lowestElevationM: -430,
    lowestPoint: { lat: 31.5, lon: 35.5 },
    mostPopulous: INDIA,
    leastPopulous: MALDIVES,
    largestCountry: CHINA,
    smallestCountry: MALDIVES,
    focus: CONTINENT_CENTERS.asia,
  },
  australia: {
    id: "australia",
    areaMillionKm2: 8.5,
    description:
      "Australia is the smallest continent. Australia is both a country and a continent.",
    highestName: "Mount Kosciuszko",
    highestElevationM: 2228,
    highestPoint: { lat: -36.46, lon: 148.26 },
    lowestName: "Lake Eyre",
    lowestElevationM: -15,
    lowestPoint: { lat: -28.4, lon: 137.3 },
    mostPopulous: AUSTRALIA,
    leastPopulous: NAURU,
    largestCountry: AUSTRALIA,
    smallestCountry: NAURU,
    focus: CONTINENT_CENTERS.australia,
  },
  europe: {
    id: "europe",
    areaMillionKm2: 10.2,
    description:
      "Europe is the second smallest continent. It lies north of Africa and west of Asia.",
    highestName: "Mount Elbrus",
    highestElevationM: 5642,
    highestPoint: { lat: 43.35, lon: 42.44 },
    lowestName: "Caspian Depression",
    lowestElevationM: -28,
    lowestPoint: { lat: 46.3, lon: 47.8 },
    mostPopulous: RUSSIA,
    leastPopulous: VATICAN,
    largestCountry: RUSSIA,
    smallestCountry: VATICAN,
    focus: CONTINENT_CENTERS.europe,
  },
  "north-america": {
    id: "north-america",
    areaMillionKm2: 24.7,
    description:
      "North America is the third largest continent. It includes Canada, the United States, and Mexico.",
    highestName: "Denali",
    highestElevationM: 6190,
    highestPoint: { lat: 63.07, lon: -151.01 },
    lowestName: "Death Valley",
    lowestElevationM: -86,
    lowestPoint: { lat: 36.23, lon: -116.83 },
    mostPopulous: UNITED_STATES,
    leastPopulous: SAINT_KITTS,
    largestCountry: CANADA,
    smallestCountry: SAINT_KITTS,
    focus: CONTINENT_CENTERS["north-america"],
  },
  "south-america": {
    id: "south-america",
    areaMillionKm2: 17.8,
    description:
      "South America is the fourth largest continent. It lies south of North America, between the Pacific and Atlantic.",
    highestName: "Aconcagua",
    highestElevationM: 6961,
    highestPoint: { lat: -32.65, lon: -70.01 },
    lowestName: "Laguna del Carbón",
    lowestElevationM: -105,
    lowestPoint: { lat: -49.58, lon: -68.32 },
    mostPopulous: BRAZIL,
    leastPopulous: SURINAME,
    largestCountry: BRAZIL,
    smallestCountry: SURINAME,
    focus: CONTINENT_CENTERS["south-america"],
  },
}

const OCEANIA_FACTS: ContinentFacts = {
  id: "oceania",
  areaMillionKm2: 8.5,
  description:
    "Oceania is the smallest continent in the five-continent model. It includes Australia, New Zealand, and nearby Pacific islands.",
  highestName: "Mount Wilhelm",
  highestElevationM: 4509,
  highestPoint: { lat: -5.78, lon: 145.03 },
  lowestName: "Lake Eyre",
  lowestElevationM: -15,
  lowestPoint: { lat: -28.4, lon: 137.3 },
  mostPopulous: AUSTRALIA,
  leastPopulous: NAURU,
  largestCountry: AUSTRALIA,
  smallestCountry: NAURU,
  focus: DISPLAYED_CONTINENT_CENTERS.oceania,
}

const MODEL_MEMBERS: Record<
  ContinentModelId,
  Partial<Record<DisplayedContinentId, ContinentId[]>>
> = {
  seven: {
    africa: ["africa"],
    antarctica: ["antarctica"],
    asia: ["asia"],
    australia: ["australia"],
    europe: ["europe"],
    "north-america": ["north-america"],
    "south-america": ["south-america"],
  },
  "six-eurasia": {
    africa: ["africa"],
    antarctica: ["antarctica"],
    eurasia: ["europe", "asia"],
    australia: ["australia"],
    "north-america": ["north-america"],
    "south-america": ["south-america"],
  },
  "six-americas": {
    africa: ["africa"],
    antarctica: ["antarctica"],
    asia: ["asia"],
    australia: ["australia"],
    europe: ["europe"],
    americas: ["north-america", "south-america"],
  },
  five: {
    africa: ["africa"],
    america: ["north-america", "south-america"],
    asia: ["asia"],
    europe: ["europe"],
    oceania: ["australia"],
  },
  four: {
    "afro-eurasia": ["africa", "europe", "asia"],
    americas: ["north-america", "south-america"],
    antarctica: ["antarctica"],
    australia: ["australia"],
  },
}

const COMBINED_DESCRIPTIONS: Partial<Record<DisplayedContinentId, string>> = {
  eurasia:
    "Eurasia is Europe and Asia counted as one continent. It is the largest continent in the six-continent Eurasia model.",
  americas:
    "The Americas are North America and South America counted as one continent.",
  america:
    "America is North America and South America counted as one continent in the five-continent model.",
  "afro-eurasia":
    "Afro-Eurasia is Africa, Europe, and Asia counted as one continent. It is the largest continent in the four-continent model.",
}

export function continentForModel(
  continent: ContinentId,
  model: ContinentModelId
): DisplayedContinentId | null {
  if (model === "seven") return continent
  if (model === "six-eurasia") {
    if (continent === "europe" || continent === "asia") return "eurasia"
    return continent
  }
  if (model === "six-americas") {
    if (continent === "north-america" || continent === "south-america") {
      return "americas"
    }
    return continent
  }
  if (model === "five") {
    if (continent === "antarctica") return null
    if (continent === "north-america" || continent === "south-america") {
      return "america"
    }
    if (continent === "australia") return "oceania"
    return continent
  }
  if (
    continent === "africa" ||
    continent === "europe" ||
    continent === "asia"
  ) {
    return "afro-eurasia"
  }
  if (continent === "north-america" || continent === "south-america") {
    return "americas"
  }
  return continent
}

function pickCountry(
  members: ContinentFacts[],
  key: "mostPopulous" | "leastPopulous" | "largestCountry" | "smallestCountry",
  compare: (left: ContinentCountryFact, right: ContinentCountryFact) => boolean
): ContinentCountryFact | null {
  let chosen: ContinentCountryFact | null = null
  for (const facts of members) {
    const candidate = facts[key]
    if (!candidate) continue
    if (!chosen || compare(candidate, chosen)) chosen = candidate
  }
  return chosen
}

function combineContinentFacts(
  id: DisplayedContinentId,
  memberIds: ContinentId[]
): ContinentFacts {
  if (memberIds.length === 1) {
    const only = memberIds[0]!
    if (id === "oceania") return OCEANIA_FACTS
    return { ...SEVEN_CONTINENT_FACTS[only], id }
  }

  const members = memberIds.map((memberId) => SEVEN_CONTINENT_FACTS[memberId])
  const highest = members.reduce((best, facts) =>
    facts.highestElevationM > best.highestElevationM ? facts : best
  )
  const lowest = members.reduce((best, facts) =>
    facts.lowestElevationM < best.lowestElevationM ? facts : best
  )

  return {
    id,
    areaMillionKm2: Number(
      members.reduce((sum, facts) => sum + facts.areaMillionKm2, 0).toFixed(1)
    ),
    description: COMBINED_DESCRIPTIONS[id] ?? highest.description,
    highestName: highest.highestName,
    highestElevationM: highest.highestElevationM,
    highestPoint: highest.highestPoint,
    lowestName: lowest.lowestName,
    lowestElevationM: lowest.lowestElevationM,
    lowestPoint: lowest.lowestPoint,
    mostPopulous: pickCountry(
      members,
      "mostPopulous",
      (left, right) => left.population > right.population
    ),
    leastPopulous: pickCountry(
      members,
      "leastPopulous",
      (left, right) => left.population < right.population
    ),
    largestCountry: pickCountry(
      members,
      "largestCountry",
      (left, right) => left.areaKm2 > right.areaKm2
    ),
    smallestCountry: pickCountry(
      members,
      "smallestCountry",
      (left, right) => left.areaKm2 < right.areaKm2
    ),
    focus: DISPLAYED_CONTINENT_CENTERS[id],
  }
}

export function continentsInModel(
  model: ContinentModelId
): DisplayedContinentId[] {
  return Object.keys(MODEL_MEMBERS[model]) as DisplayedContinentId[]
}

export function continentFacts(
  model: ContinentModelId,
  id: DisplayedContinentId
): ContinentFacts | null {
  const members = MODEL_MEMBERS[model][id]
  if (!members) return null
  return combineContinentFacts(id, members)
}

export function countryRecordFill(roles: CountryRecordRole[]): string {
  if (roles.length > 1) return COUNTRY_RECORD_FILL.combined
  const role = roles[0]
  return role ? COUNTRY_RECORD_FILL[role] : COUNTRY_RECORD_FILL.combined
}

export function countryRecordLabel(
  name: string,
  roles: CountryRecordRole[]
): string {
  const roleText = roles
    .map((role) => COUNTRY_RECORD_ROLE_LABELS[role])
    .join(", ")
  return `${name} · ${roleText}`
}

function matchingRecordCountries(
  countries: CountryFeature[],
  mapName: string,
  displayed: DisplayedContinentId,
  model: ContinentModelId
): CountryFeature[] {
  return countries.filter((country) => {
    if (country.name !== mapName || country.continent == null) return false
    return continentForModel(country.continent, model) === displayed
  })
}

export function continentCountryHighlights(
  facts: ContinentFacts,
  countries: CountryFeature[],
  model: ContinentModelId
): ContinentCountryHighlight[] {
  const grouped = new Map<
    string,
    { fact: ContinentCountryFact; roles: CountryRecordRole[] }
  >()
  for (const role of COUNTRY_RECORD_ROLE_ORDER) {
    const fact = facts[role]
    if (!fact) continue
    const current = grouped.get(fact.mapName)
    if (current) {
      current.roles.push(role)
      continue
    }
    grouped.set(fact.mapName, { fact, roles: [role] })
  }

  const highlights: ContinentCountryHighlight[] = []
  for (const { fact, roles } of grouped.values()) {
    const matches = matchingRecordCountries(
      countries,
      fact.mapName,
      facts.id,
      model
    )
    const point =
      countryPinPoint(matches) ?? COUNTRY_PIN_FALLBACK[fact.mapName] ?? null
    if (!point) continue
    highlights.push({
      name: fact.name,
      mapName: fact.mapName,
      roles,
      fill: countryRecordFill(roles),
      label: countryRecordLabel(fact.name, roles),
      point,
      continents: matches.map((country) => country.continent),
    })
  }
  return highlights
}

export function continentSizeOrder(
  model: ContinentModelId
): DisplayedContinentId[] {
  return [...continentsInModel(model)].sort((left, right) => {
    const leftArea = continentFacts(model, left)?.areaMillionKm2 ?? 0
    const rightArea = continentFacts(model, right)?.areaMillionKm2 ?? 0
    return rightArea - leftArea
  })
}

function formatMillionArea(areaMillionKm2: number, units: UnitSystem): string {
  if (units === "imperial") {
    return `${km2ToSqMi(areaMillionKm2).toFixed(1)} million sq mi`
  }
  return `${areaMillionKm2.toFixed(1)} million km²`
}

function readMillionArea(areaMillionKm2: number, units: UnitSystem): string {
  if (units === "imperial") {
    return `${numberToWords(Number(km2ToSqMi(areaMillionKm2).toFixed(1)), true)} million square miles`
  }
  return `${numberToWords(Number(areaMillionKm2.toFixed(1)), true)} million kilometers squared`
}

function formatCountryAreaImperial(areaKm2: number): string {
  const areaSqMi = km2ToSqMi(areaKm2)
  if (areaSqMi >= 1_000_000) {
    return `${(areaSqMi / 1_000_000).toFixed(1)} million sq mi`
  }
  if (areaSqMi >= 10) {
    return `${Math.round(areaSqMi).toLocaleString("en-US")} sq mi`
  }
  return `${areaSqMi.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} sq mi`
}

function readCountryAreaImperial(areaKm2: number): string {
  const areaSqMi = km2ToSqMi(areaKm2)
  if (areaSqMi >= 1_000_000) {
    return `${numberToWords(Number((areaSqMi / 1_000_000).toFixed(1)), true)} million square miles`
  }
  if (areaSqMi >= 10) {
    return `${integerToWords(Math.round(areaSqMi))} square miles`
  }
  return `${decimalToWords(Number(areaSqMi.toFixed(2)), 2)} square miles`
}

export function formatContinentArea(
  areaMillionKm2: number,
  units: UnitSystem
): string {
  return formatMillionArea(areaMillionKm2, units)
}

export function formatContinentElevation(
  elevationM: number,
  units: UnitSystem
): string {
  if (units === "imperial") {
    const feet = Math.round(metersToFeet(elevationM))
    const abs = Math.abs(feet).toLocaleString("en-US")
    if (elevationM < 0) return `${abs} ft below sea level`
    return `${abs} ft`
  }
  const abs = Math.abs(elevationM).toLocaleString("en-US")
  if (elevationM < 0) return `${abs} m below sea level`
  return `${abs} m`
}

export function formatContinentPopulation(population: number): string {
  if (population >= 1_000_000_000) {
    return `about ${(population / 1_000_000_000).toFixed(1)} billion`
  }
  if (population >= 1_000_000) {
    return `about ${Math.round(population / 1_000_000).toLocaleString("en-US")} million`
  }
  return `about ${population.toLocaleString("en-US")}`
}

export function formatCountryArea(areaKm2: number, units: UnitSystem): string {
  if (units === "imperial") return formatCountryAreaImperial(areaKm2)
  if (areaKm2 >= 1_000_000) {
    return `${(areaKm2 / 1_000_000).toFixed(1)} million km²`
  }
  if (areaKm2 >= 1000) {
    return `${Math.round(areaKm2).toLocaleString("en-US")} km²`
  }
  return `${areaKm2.toLocaleString("en-US")} km²`
}

export function readContinentArea(
  areaMillionKm2: number,
  units: UnitSystem
): string {
  return readMillionArea(areaMillionKm2, units)
}

export function readContinentElevation(
  elevationM: number,
  units: UnitSystem
): string {
  if (units === "imperial") {
    const abs = Math.abs(Math.round(metersToFeet(elevationM)))
    const feet = `${integerToWords(abs)} ${abs === 1 ? "foot" : "feet"}`
    if (elevationM < 0) return `${feet} below sea level`
    return feet
  }
  const abs = Math.abs(Math.round(elevationM))
  const meters = `${integerToWords(abs)} ${abs === 1 ? "meter" : "meters"}`
  if (elevationM < 0) return `${meters} below sea level`
  return meters
}

export function readContinentPopulation(population: number): string {
  if (population >= 1_000_000_000) {
    const billions = Number((population / 1_000_000_000).toFixed(1))
    return `about ${numberToWords(billions, true)} billion`
  }
  if (population >= 1_000_000) {
    const millions = Math.round(population / 1_000_000)
    return `about ${integerToWords(millions)} million`
  }
  return `about ${integerToWords(population)}`
}

export function readCountryArea(areaKm2: number, units: UnitSystem): string {
  if (units === "imperial") return readCountryAreaImperial(areaKm2)
  if (areaKm2 >= 1_000_000) {
    return `${numberToWords(Number((areaKm2 / 1_000_000).toFixed(1)), true)} million kilometers squared`
  }
  if (areaKm2 >= 1000) {
    return `${integerToWords(Math.round(areaKm2))} kilometers squared`
  }
  const formatted = areaKm2.toLocaleString("en-US")
  const fractionDigits = formatted.includes(".")
    ? (formatted.split(".")[1]?.length ?? 0)
    : 0
  return `${decimalToWords(areaKm2, fractionDigits)} kilometers squared`
}
