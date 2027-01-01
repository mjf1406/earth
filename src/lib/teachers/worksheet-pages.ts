import { PAGE_PRESETS, type PageSize } from "@/lib/teachers/page-size"

export const WORKSHEET_TEST_PAGES: PageSize[] = [
  {
    widthMm: PAGE_PRESETS.letter.widthMm,
    heightMm: PAGE_PRESETS.letter.heightMm,
  },
  { widthMm: PAGE_PRESETS.a4.widthMm, heightMm: PAGE_PRESETS.a4.heightMm },
  { widthMm: PAGE_PRESETS.a3.widthMm, heightMm: PAGE_PRESETS.a3.heightMm },
  { widthMm: 210, heightMm: 148 },
  { widthMm: 210, heightMm: 297 },
]
