export type DeepTimeEra =
  | "Cenozoic"
  | "Mesozoic"
  | "Paleozoic"
  | "Neoproterozoic"
  | "Mesoproterozoic"
  | "Paleoproterozoic"

export type DeepTimeSource = {
  label: string
  href: string
}

export type DeepTimePeriod = {
  id: string
  name: string
  era: DeepTimeEra
  /** Older boundary, millions of years ago. */
  startMa: number
  /** Younger boundary, millions of years ago. */
  endMa: number
  /** Age shown when this period is selected. */
  displayMa: number
  summary: string
  sources: DeepTimeSource[]
  /** Shown on the globe when this age has no land, sea, or ice map. */
  mapNote?: string
}

export const ICS_CHART: DeepTimeSource = {
  label: "International Chronostratigraphic Chart, version 2026/06",
  href: "https://stratigraphy.org/chart",
}

const CAO_2024: DeepTimeSource = {
  label: "Cao and colleagues, 2024, plate motions back to 1.8 billion years",
  href: "https://doi.org/10.1016/j.gsf.2024.101922",
}

const MERDITH_2021: DeepTimeSource = {
  label: "Merdith and colleagues, 2021, plate motions from 1 billion years ago",
  href: "https://doi.org/10.1016/j.earscirev.2020.103477",
}

const CRUST_ONLY_SEAS =
  "Crust only. Shallow seas covered large parts of this crust, but they are not drawn here."

export const DEEP_TIME_PERIODS: DeepTimePeriod[] = [
  {
    id: "quaternary",
    name: "Quaternary",
    era: "Cenozoic",
    startMa: 2.58,
    endMa: 0,
    displayMa: 0,
    summary:
      "This is the time we live in. The continents are already close to where they are today, and ice ages come and go.",
    sources: [ICS_CHART],
  },
  {
    id: "neogene",
    name: "Neogene",
    era: "Cenozoic",
    startMa: 23.04,
    endMa: 2.58,
    displayMa: 14,
    summary:
      "Grasslands spread, and the continents keep drifting toward today's map. From 5.97 to 5.33 million years ago, the Mediterranean was cut off from the Atlantic. Its water level fell, and then the ocean filled it again.",
    sources: [
      ICS_CHART,
      {
        label: "Mediterranean salinity crisis, 2024 review",
        href: "https://www.nature.com/articles/s43017-024-00533-1",
      },
    ],
  },
  {
    id: "paleogene",
    name: "Paleogene",
    era: "Cenozoic",
    startMa: 66,
    endMa: 23.04,
    displayMa: 45,
    summary:
      "After the dinosaurs, mammals spread across the lands. India is crashing into Asia and pushing up the Himalayas.",
    sources: [ICS_CHART],
  },
  {
    id: "cretaceous",
    name: "Cretaceous",
    era: "Mesozoic",
    startMa: 143.1,
    endMa: 66,
    displayMa: 90,
    summary:
      "The Atlantic Ocean is widening. Shallow seas cover parts of the continents, and dinosaurs still rule the land.",
    sources: [ICS_CHART],
  },
  {
    id: "jurassic",
    name: "Jurassic",
    era: "Mesozoic",
    startMa: 201.4,
    endMa: 143.1,
    displayMa: 152,
    summary:
      "Pangaea is breaking apart. New oceans open as the pieces drift away from each other.",
    sources: [ICS_CHART],
  },
  {
    id: "triassic",
    name: "Triassic",
    era: "Mesozoic",
    startMa: 251.902,
    endMa: 201.4,
    displayMa: 230,
    summary:
      "Almost all land is joined in one huge continent called Pangaea. The first dinosaurs appear.",
    sources: [ICS_CHART],
  },
  {
    id: "permian",
    name: "Permian",
    era: "Paleozoic",
    startMa: 298.9,
    endMa: 251.902,
    displayMa: 297,
    summary:
      "Most land is joining into Pangaea. Early in the period, large ice sheets cover parts of the far south. Most of that ice is gone before the period ends.",
    sources: [
      ICS_CHART,
      {
        label: "Fielding and colleagues, 2023, late Paleozoic ice ages",
        href: "https://doi.org/10.1016/j.earscirev.2022.104263",
      },
    ],
  },
  {
    id: "carboniferous",
    name: "Carboniferous",
    era: "Paleozoic",
    startMa: 358.86,
    endMa: 298.9,
    displayMa: 328,
    summary:
      "Vast swamp forests grow on the land. Their buried plants later become coal.",
    sources: [ICS_CHART],
  },
  {
    id: "devonian",
    name: "Devonian",
    era: "Paleozoic",
    startMa: 419.62,
    endMa: 358.86,
    displayMa: 396,
    summary:
      "Fish thrive in the seas, and the first forests appear on land. The continents are still far from today's places.",
    sources: [ICS_CHART],
  },
  {
    id: "silurian",
    name: "Silurian",
    era: "Paleozoic",
    startMa: 443.1,
    endMa: 419.62,
    displayMa: 430,
    summary:
      "Small plants had already reached land. Now the first plants with water-carrying tissue appear.",
    sources: [
      ICS_CHART,
      {
        label: "Servais and colleagues, 2019, early land plants",
        href: "https://doi.org/10.1016/j.palaeo.2019.109280",
      },
    ],
    mapNote: CRUST_ONLY_SEAS,
  },
  {
    id: "ordovician",
    name: "Ordovician",
    era: "Paleozoic",
    startMa: 486.85,
    endMa: 443.1,
    displayMa: 460,
    summary:
      "Shallow seas cover much of the continental crust. Most life is still in the ocean.",
    sources: [ICS_CHART],
    mapNote: CRUST_ONLY_SEAS,
  },
  {
    id: "cambrian",
    name: "Cambrian",
    era: "Paleozoic",
    startMa: 538.8,
    endMa: 486.85,
    displayMa: 510,
    summary:
      "Many new kinds of ocean animals appear. Much of the southern land is joined in Gondwana, while other continents, such as early North America, are separate.",
    sources: [ICS_CHART, MERDITH_2021],
    mapNote: CRUST_ONLY_SEAS,
  },
  {
    id: "ediacaran",
    name: "Ediacaran",
    era: "Neoproterozoic",
    startMa: 635,
    endMa: 538.8,
    displayMa: 580,
    summary:
      "Soft-bodied animals live in the seas. Rodinia has broken up, and pieces of land are coming together to build Gondwana.",
    sources: [ICS_CHART, MERDITH_2021],
  },
  {
    id: "cryogenian",
    name: "Cryogenian",
    era: "Neoproterozoic",
    startMa: 720,
    endMa: 635,
    displayMa: 680,
    summary:
      "Earth goes through extreme ice ages. Ice may have covered much of the planet.",
    sources: [
      ICS_CHART,
      {
        label: "Hoffman and colleagues, 2017, Snowball Earth",
        href: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5677351/",
      },
    ],
    mapNote:
      "Ice is not drawn because we found no published map of its extent. Rocks show that ice sheets reached the sea even near the equator, about 717 to 659 million years ago and again until about 635 million years ago.",
  },
  {
    id: "tonian",
    name: "Tonian",
    era: "Neoproterozoic",
    startMa: 1000,
    endMa: 720,
    displayMa: 850,
    summary:
      "The supercontinent Rodinia is assembled. Later in the period, it starts to break apart.",
    sources: [ICS_CHART, CAO_2024],
  },
  {
    id: "stenian",
    name: "Stenian",
    era: "Mesoproterozoic",
    startMa: 1200,
    endMa: 1000,
    displayMa: 1100,
    summary:
      "Rodinia is being assembled. Continents collide and raise long mountain belts.",
    sources: [ICS_CHART],
  },
  {
    id: "ectasian",
    name: "Ectasian",
    era: "Mesoproterozoic",
    startMa: 1400,
    endMa: 1200,
    displayMa: 1300,
    summary:
      "Nuna is breaking apart. Scientists know less about the map this far back.",
    sources: [ICS_CHART, CAO_2024],
  },
  {
    id: "calymmian",
    name: "Calymmian",
    era: "Mesoproterozoic",
    startMa: 1600,
    endMa: 1400,
    displayMa: 1500,
    summary:
      "An older supercontinent, Nuna, is together. It begins to break apart later in the period.",
    sources: [ICS_CHART, CAO_2024],
  },
  {
    id: "statherian",
    name: "Statherian",
    era: "Paleoproterozoic",
    startMa: 1800,
    endMa: 1600,
    displayMa: 1700,
    summary:
      "This is as far back as this globe goes. Nuna is still coming together from older pieces of land.",
    sources: [ICS_CHART, CAO_2024],
  },
]

export const DEEP_TIME_ERAS: DeepTimeEra[] = [
  "Cenozoic",
  "Mesozoic",
  "Paleozoic",
  "Neoproterozoic",
  "Mesoproterozoic",
  "Paleoproterozoic",
]

export function periodAt(ageMa: number): DeepTimePeriod {
  const age = Math.min(1800, Math.max(0, ageMa))
  for (const period of DEEP_TIME_PERIODS) {
    if (age <= period.startMa && age >= period.endMa) return period
  }
  return DEEP_TIME_PERIODS[0]!
}

export function periodIndex(id: string): number {
  return DEEP_TIME_PERIODS.findIndex((period) => period.id === id)
}

export function formatDeepTimeAge(ageMa: number): string {
  if (ageMa < 0.05) return "Today"
  if (ageMa < 1) return `${Math.round(ageMa * 1000)} thousand years ago`
  if (ageMa < 10) return `${ageMa.toFixed(1)} million years ago`
  return `${Math.round(ageMa)} million years ago`
}
