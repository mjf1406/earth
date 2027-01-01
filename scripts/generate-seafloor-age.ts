/**
 * Builds a compact ocean-floor age grid for the classroom globe.
 * Run: bun scripts/generate-seafloor-age.ts
 *
 * Source: Müller, Sdrolias, Gaina, and Roest, 2008, age of the world's
 * ocean crust, version 3, 6-minute ASCII grid.
 * https://www.earthbyte.org/Resources/Agegrid/2008/grids/
 */
import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { decode } from "seek-bzip"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const outDir = path.join(root, "public/data")
const SOURCE_URL =
  "https://www.earthbyte.org/Resources/Agegrid/2008/grids/age.3.6.xyz.bz2"

export const SEAFLOOR_AGE_WIDTH = 720
export const SEAFLOOR_AGE_HEIGHT = 360
const NO_DATA = 255
const SOURCE_STEP = 0.1
const SOURCE_COLS = 3601
const SOURCE_ROWS = 1801

function wrapLon360(lon: number): number {
  let next = lon
  while (next < 0) next += 360
  while (next >= 360) next -= 360
  return next
}

async function downloadSource(): Promise<Buffer> {
  const response = await fetch(SOURCE_URL)
  if (!response.ok) {
    throw new Error(`Could not download ${SOURCE_URL}: ${response.status}`)
  }
  return Buffer.from(await response.arrayBuffer())
}

function parseXyz(text: string): Float32Array {
  const ages = new Float32Array(SOURCE_COLS * SOURCE_ROWS)
  ages.fill(Number.NaN)
  for (const line of text.split(/\r?\n/)) {
    if (!line) continue
    const parts = line.trim().split(/\s+/)
    const lon = Number(parts[0])
    const lat = Number(parts[1])
    const age = Number(parts[2])
    if (![lon, lat, age].every((value) => Number.isFinite(value))) continue
    const col = Math.round(wrapLon360(lon) / SOURCE_STEP)
    const row = Math.round((90 - lat) / SOURCE_STEP)
    if (col < 0 || col >= SOURCE_COLS || row < 0 || row >= SOURCE_ROWS) {
      continue
    }
    ages[row * SOURCE_COLS + col] = age
  }
  return ages
}

function sampleAge(ages: Float32Array, lon: number, lat: number): number {
  const col = Math.round(wrapLon360(lon) / SOURCE_STEP)
  const row = Math.round((90 - lat) / SOURCE_STEP)
  if (col < 0 || col >= SOURCE_COLS || row < 0 || row >= SOURCE_ROWS) {
    return Number.NaN
  }
  return ages[row * SOURCE_COLS + col]!
}

function packGrid(ages: Float32Array): Uint8Array {
  const packed = new Uint8Array(SEAFLOOR_AGE_WIDTH * SEAFLOOR_AGE_HEIGHT)
  packed.fill(NO_DATA)
  for (let row = 0; row < SEAFLOOR_AGE_HEIGHT; row += 1) {
    const lat = 90 - (row + 0.5) * (180 / SEAFLOOR_AGE_HEIGHT)
    for (let col = 0; col < SEAFLOOR_AGE_WIDTH; col += 1) {
      const lon = -180 + (col + 0.5) * (360 / SEAFLOOR_AGE_WIDTH)
      const age = sampleAge(ages, lon, lat)
      if (!Number.isFinite(age) || age < 0) continue
      packed[row * SEAFLOOR_AGE_WIDTH + col] = Math.min(254, Math.round(age))
    }
  }
  return packed
}

async function main() {
  await mkdir(outDir, { recursive: true })
  const compressed = await downloadSource()
  const text = Buffer.from(decode(compressed)).toString("utf8")
  const packed = packGrid(parseXyz(text))
  const known = packed.reduce(
    (count, value) => count + (value === NO_DATA ? 0 : 1),
    0
  )
  await writeFile(path.join(outDir, "seafloor-age.bin"), packed)
  console.log(`Wrote ${packed.length} cells, ${known} with ocean-floor ages`)
}

await main()
