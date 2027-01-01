import { APP_NAME, APP_SITE } from "@/lib/constants"
import { earthyLogoSrc, type EarthyPlacement } from "@/lib/earth/earthy-country"

export type WorksheetBrandLockup = {
  logoSrc: string
  name: string
  site: string
}

export const WORKSHEET_BRAND_LOGO_MM = 10
export const WORKSHEET_BRAND_GAP_MM = 1.5
export const WORKSHEET_BRAND_WIDTH_MM = 52

export function worksheetBrand(
  placement: EarthyPlacement
): WorksheetBrandLockup {
  return {
    logoSrc: earthyLogoSrc(placement),
    name: APP_NAME,
    site: APP_SITE,
  }
}
