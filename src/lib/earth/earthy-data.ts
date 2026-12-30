import earthyData from "./earthy-data.json"
import type { EarthyView } from "./earthy-pin"

export type EarthyCountryRecord = {
  name: string
  lon: number
  lat: number
  view: EarthyView
}

export type EarthyDataFile = {
  zones: Record<string, string>
  countries: Record<string, EarthyCountryRecord>
}

const data = earthyData as EarthyDataFile

export const earthyZones = data.zones
export const earthyCountries = data.countries

export const earthyCountryList = Object.entries(earthyCountries)
  .map(([code, country]) => ({ code, ...country }))
  .sort((a, b) => a.name.localeCompare(b.name))
