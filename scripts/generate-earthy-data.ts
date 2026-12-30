/**
 * Builds src/lib/earth/earthy-data.json from IANA tz data + Natural Earth labels.
 * Run: bun scripts/generate-earthy-data.ts
 */
import { mkdir, readFile, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

import {
  type EarthyView,
  EARTHY_VIEW_CENTERS,
  pinFaceHits,
  pinPos,
  pickEarthyView,
} from "../src/lib/earth/earthy-pin"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const ne110Path = path.join(root, "public/data/countries.geojson")
const outJson = path.join(root, "src/lib/earth/earthy-data.json")
const contactSheetPath = path.join(root, "public/earthy/contact-sheet.html")

const IANA_BASE = "https://data.iana.org/time-zones/tzdb"
const NE_50M_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson"
const NE_10M_URL =
  "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson"

/** Label points when Natural Earth admin polygons omit tiny territories. */
const MANUAL_COORDS: Record<
  string,
  { name: string; lon: number; lat: number; continent?: string }
> = {
  BV: { name: "Bouvet Island", lon: 3.35, lat: -54.42 },
  HM: {
    name: "Heard Island & McDonald Islands",
    lon: 73.51,
    lat: -53.1,
  },
  BQ: {
    name: "Caribbean NL",
    lon: -68.25,
    lat: 12.18,
    continent: "North America",
  },
  CC: {
    name: "Cocos (Keeling) Islands",
    lon: 96.87,
    lat: -12.16,
    continent: "Asia",
  },
  CX: { name: "Christmas Island", lon: 105.62, lat: -10.45, continent: "Asia" },
  GP: {
    name: "Guadeloupe",
    lon: -61.43,
    lat: 16.27,
    continent: "North America",
  },
  RE: { name: "Réunion", lon: 55.54, lat: -21.11, continent: "Africa" },
  YT: { name: "Mayotte", lon: 45.17, lat: -12.83, continent: "Africa" },
  SJ: {
    name: "Svalbard & Jan Mayen",
    lon: 16,
    lat: 78,
    continent: "Europe",
  },
}

type NeFeature = {
  properties: {
    NAME?: string
    ISO_A2?: string
    ISO_A2_EH?: string
    CONTINENT?: string
    LABEL_X?: number
    LABEL_Y?: number
  }
}

type NeCollection = { features: NeFeature[] }

function parseIso6709(iso6709: string): { lat: number; lon: number } {
  const m = iso6709.match(
    /^([+-])(\d{2})(\d{2})(\d{2})?([+-])(\d{3})(\d{2})(\d{2})?$/
  )
  if (!m) throw new Error(`Bad ISO6709: ${iso6709}`)
  const latSign = m[1] === "-" ? -1 : 1
  const lonSign = m[5] === "-" ? -1 : 1
  const lat =
    latSign * (Number(m[2]) + Number(m[3]) / 60 + Number(m[4] ?? 0) / 3600)
  const lon =
    lonSign * (Number(m[6]) + Number(m[7]) / 60 + Number(m[8] ?? 0) / 3600)
  return { lat, lon }
}

function isoFromNe(props: NeFeature["properties"]): string | null {
  const raw = props.ISO_A2_EH ?? props.ISO_A2
  if (!raw || raw === "-99") return null
  return raw
}

async function fetchText(url: string): Promise<string> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Fetch failed ${url}: ${res.status}`)
  return res.text()
}

function parseTabNames(text: string): Record<string, string> {
  const names: Record<string, string> = {}
  for (const line of text.split("\n")) {
    if (!line || line.startsWith("#")) continue
    const [cc, name] = line.split("\t")
    if (cc && name) names[cc] = name
  }
  return names
}

function zonePrimaryCoords(
  zoneTab: string,
  cc: string
): { lon: number; lat: number } | null {
  for (const line of zoneTab.split("\n")) {
    if (!line || line.startsWith("#")) continue
    const [ccs, coord] = line.split("\t")
    if (!ccs || !coord) continue
    const codes = ccs.split(",")
    if (codes[0] === cc) {
      return parseIso6709(coord)
    }
  }
  return null
}

function buildZoneMap(
  zoneTab: string,
  backward: string
): Record<string, string> {
  const zones: Record<string, string> = {}
  for (const line of zoneTab.split("\n")) {
    if (!line || line.startsWith("#")) continue
    const [ccs, , tz] = line.split("\t")
    if (!ccs || !tz) continue
    const primary = ccs.split(",")[0]
    zones[tz] = primary
  }
  for (const line of backward.split("\n")) {
    const trimmed = line.trim()
    if (!trimmed.startsWith("Link")) continue
    const cols = trimmed
      .slice(4)
      .split("\t")
      .map((part) => part.split("#")[0]?.trim())
      .filter((part): part is string => Boolean(part))
    if (cols.length < 2) continue
    const target = cols[0]
    const alias = cols[cols.length - 1]
    if (zones[target]) {
      zones[alias] = zones[target]
    }
  }

  let updated = true
  while (updated) {
    updated = false
    for (const line of backward.split("\n")) {
      const trimmed = line.trim()
      if (!trimmed.startsWith("Link")) continue
      const cols = trimmed
        .slice(4)
        .split("\t")
        .map((part) => part.split("#")[0]?.trim())
        .filter((part): part is string => Boolean(part))
      if (cols.length < 2) continue
      const target = cols[0]
      const alias = cols[cols.length - 1]
      const resolved = zones[target]
      if (resolved && zones[alias] !== resolved) {
        zones[alias] = resolved
        updated = true
      }
    }
  }

  return zones
}

type CountrySource = {
  name: string
  lon: number
  lat: number
  continent: string | null
}

function collectNeLabels(collection: NeCollection): Map<string, CountrySource> {
  const map = new Map<string, CountrySource>()
  for (const feature of collection.features) {
    const iso = isoFromNe(feature.properties)
    if (!iso) continue
    const lon = feature.properties.LABEL_X
    const lat = feature.properties.LABEL_Y
    if (lon == null || lat == null) continue
    map.set(iso, {
      name: feature.properties.NAME ?? iso,
      lon,
      lat,
      continent: feature.properties.CONTINENT ?? null,
    })
  }
  return map
}

async function main() {
  const [zoneTab, backward, isoTab, ne110Text, ne50Text, ne10Text] =
    await Promise.all([
      fetchText(`${IANA_BASE}/zone1970.tab`),
      fetchText(`${IANA_BASE}/backward`),
      fetchText(`${IANA_BASE}/iso3166.tab`),
      readFile(ne110Path, "utf8"),
      fetchText(NE_50M_URL),
      fetchText(NE_10M_URL),
    ])

  const ianaNames = parseTabNames(isoTab)
  const zones = buildZoneMap(zoneTab, backward)
  const ne110 = collectNeLabels(JSON.parse(ne110Text) as NeCollection)
  const ne50 = collectNeLabels(JSON.parse(ne50Text) as NeCollection)
  const ne10 = collectNeLabels(JSON.parse(ne10Text) as NeCollection)

  const countries: Record<
    string,
    { name: string; lon: number; lat: number; view: EarthyView }
  > = {}
  const issues: string[] = []

  for (const cc of Object.keys(ianaNames)) {
    const manual = MANUAL_COORDS[cc]
    let source: CountrySource | undefined
    if (manual) {
      source = {
        name: manual.name,
        lon: manual.lon,
        lat: manual.lat,
        continent:
          manual.continent ??
          (cc === "BV" || cc === "HM" ? "Seven seas (open ocean)" : null),
      }
    } else if (ne110.has(cc)) {
      source = ne110.get(cc)
    } else if (ne50.has(cc)) {
      source = ne50.get(cc)
    } else if (ne10.has(cc)) {
      source = ne10.get(cc)
    } else {
      const zonePt = zonePrimaryCoords(zoneTab, cc)
      if (zonePt) {
        source = {
          name: ianaNames[cc] ?? cc,
          lon: zonePt.lon,
          lat: zonePt.lat,
          continent: null,
        }
      }
    }

    if (!source) {
      issues.push(`${cc}: no coordinates`)
      continue
    }

    const view = pickEarthyView(source.lon, source.lat, source.continent)
    const pin = pinPos(source.lon, source.lat, EARTHY_VIEW_CENTERS[view])
    if (!pin.visible) {
      issues.push(`${cc}: pin not visible in ${view}`)
    }

    countries[cc] = {
      name: ianaNames[cc] ?? source.name,
      lon: source.lon,
      lat: source.lat,
      view,
    }
  }

  if (issues.length > 0) {
    console.warn("Country issues:\n", issues.join("\n"))
  }

  const payload = { zones, countries }
  await writeFile(outJson, `${JSON.stringify(payload, null, 2)}\n`, "utf8")
  console.log(
    `Wrote ${Object.keys(zones).length} zones, ${Object.keys(countries).length} countries → ${outJson}`
  )

  await writeContactSheet(countries, contactSheetPath)
}

async function writeContactSheet(
  countries: Record<
    string,
    { name: string; lon: number; lat: number; view: EarthyView }
  >,
  outPath: string
) {
  const faceOverlaps: Array<{
    code: string
    name: string
    view: EarthyView
    x: number
    y: number
    hits: string[]
  }> = []

  for (const [code, country] of Object.entries(countries)) {
    const center = EARTHY_VIEW_CENTERS[country.view]
    const pin = pinPos(country.lon, country.lat, center)
    const hits = pinFaceHits(pin)
    if (hits.length > 0) {
      faceOverlaps.push({
        code,
        name: country.name,
        view: country.view,
        x: pin.x,
        y: pin.y,
        hits,
      })
    }
  }

  faceOverlaps.sort((a, b) => a.name.localeCompare(b.name))

  const pinMarkup = (x: number, y: number) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 0L-10.4-18A12 12 0 1 1 10.4-18Z" fill="#f2644b"/><circle cy="-24" r="4.5" fill="#fff"/></g>`

  const cells = faceOverlaps
    .map((row) => {
      const center = EARTHY_VIEW_CENTERS[row.view]
      const pin = pinPos(
        countries[row.code].lon,
        countries[row.code].lat,
        center
      )
      return `<figure class="cell">
  <svg viewBox="-152 -152 304 304" width="200" height="200" overflow="visible">
    <image href="/earthy/earthy-${row.view}.svg" width="304" height="304" x="-152" y="-152"/>
    ${pinMarkup(pin.x, pin.y)}
  </svg>
  <figcaption><strong>${row.code}</strong> ${row.name}<br/><span>${row.hits.join(", ")}</span></figcaption>
</figure>`
    })
    .join("\n")

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <title>Earthy pin face overlaps</title>
  <style>
    body { font-family: system-ui, sans-serif; margin: 1.5rem; background: #f5f5f5; }
    h1 { font-size: 1.25rem; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem; }
    .cell { margin: 0; padding: 0.75rem; background: #fff; border-radius: 8px; box-shadow: 0 1px 3px rgba(0,0,0,.08); }
    .cell figcaption { font-size: 0.8rem; margin-top: 0.5rem; color: #333; }
    .cell span { color: #c44; }
  </style>
</head>
<body>
  <h1>Earthy pins overlapping compass glint or mouth (${faceOverlaps.length})</h1>
  <p>Generated by <code>bun scripts/generate-earthy-data.ts</code>. Review only.</p>
  <div class="grid">
${cells}
  </div>
</body>
</html>
`

  await mkdir(path.dirname(outPath), { recursive: true })
  await writeFile(outPath, html, "utf8")
  console.log(
    `Wrote contact sheet (${faceOverlaps.length} overlaps) → ${outPath}`
  )
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
