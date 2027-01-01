import type { ExportLicense } from "./types"

export const BY_NC_URL = "https://creativecommons.org/licenses/by-nc/4.0/"

export const BY_NC_ATTRIBUTION = "Earthy, CC BY-NC 4.0"
export const NASA_ATTRIBUTION =
  "NASA Earth Observatory / NASA Johnson Space Center. NASA does not endorse this site."
export const NATURAL_EARTH_NOTE =
  "Land, lake, and country shapes come from Natural Earth, which is public domain."

export function licenseFileText(): string {
  return [
    "Earthy classroom diagrams",
    "",
    "Original Earthy diagrams:",
    "Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0)",
    BY_NC_URL,
    `Attribution: ${BY_NC_ATTRIBUTION}`,
    "You may share and adapt these files for non-commercial classroom use if you give credit.",
    "",
    NATURAL_EARTH_NOTE,
    "",
    "NASA photographs:",
    "NASA imagery is not subject to copyright in the United States.",
    NASA_ATTRIBUTION,
    "Credit NASA when you use those photographs. The CC BY-NC license does not apply to NASA images.",
    "",
  ].join("\n")
}

export function licenseLabel(license: ExportLicense): string {
  return license === "nasa" ? "NASA" : "CC BY-NC 4.0"
}
