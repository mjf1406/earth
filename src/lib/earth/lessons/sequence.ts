export type LessonPath =
  | "/lessons/equator-prime-meridian"
  | "/lessons/hemispheres"
  | "/lessons/continents"
  | "/lessons/oceans"
  | "/lessons/latitude-longitude"
  | "/lessons/maps"
  | "/lessons/real-earth"
  | "/lessons/earth-layers"
  | "/lessons/drifting-continents"
  | "/lessons/seafloor-spreading"
  | "/lessons/tectonic-plates"
  | "/lessons/earthquakes"
  | "/lessons/volcanoes"
  | "/lessons/mountains-ocean-floor"

export type ConceptPath =
  | "/concepts/imaginary-lines"
  | "/concepts/hemispheres"
  | "/concepts/oceans"
  | "/concepts/continents"
  | "/concepts/projections"
  | "/concepts/drifting-continents"
  | "/concepts/tectonic-plates"

export type PlatesSandboxView =
  | "layers"
  | "seafloor"
  | "plates"
  | "earthquakes"
  | "volcanoes"
  | "mountains"

export type ConceptSearch = {
  view?: PlatesSandboxView
}

export type LessonTopic =
  | "lines"
  | "hemispheres"
  | "continents"
  | "oceans"
  | "latitude and longitude"
  | "maps"
  | "the real Earth"
  | "Earth's layers"
  | "drifting continents"
  | "seafloor spreading"
  | "tectonic plates"
  | "earthquakes"
  | "volcanoes"
  | "mountains and the ocean floor"

export type LessonCatalogEntry = {
  to: LessonPath
  label: string
  sandboxTo: ConceptPath | null
  sandboxSearch?: ConceptSearch
  topic: LessonTopic
  sandboxComingSoon?: boolean
  sandboxSoonLabel?: string
}

export type LessonSequence = {
  id: string
  label: string
  lessons: LessonCatalogEntry[]
}

export const READING_THE_GLOBE_LESSONS: LessonCatalogEntry[] = [
  {
    to: "/lessons/equator-prime-meridian",
    label: "The Equator and the Prime Meridian",
    sandboxTo: "/concepts/imaginary-lines",
    topic: "lines",
  },
  {
    to: "/lessons/hemispheres",
    label: "The Four Hemispheres",
    sandboxTo: "/concepts/hemispheres",
    topic: "hemispheres",
  },
  {
    to: "/lessons/continents",
    label: "The Seven Continents",
    sandboxTo: "/concepts/continents",
    topic: "continents",
  },
  {
    to: "/lessons/oceans",
    label: "The Five Oceans",
    sandboxTo: "/concepts/oceans",
    topic: "oceans",
  },
  {
    to: "/lessons/latitude-longitude",
    label: "Latitude and Longitude",
    sandboxTo: "/concepts/imaginary-lines",
    topic: "latitude and longitude",
  },
  {
    to: "/lessons/maps",
    label: "Maps",
    sandboxTo: "/concepts/projections",
    topic: "maps",
  },
  {
    to: "/lessons/real-earth",
    label: "The Real Earth",
    sandboxTo: null,
    topic: "the real Earth",
  },
]

export const TECTONIC_PLATES_LESSONS: LessonCatalogEntry[] = [
  {
    to: "/lessons/earth-layers",
    label: "Earth's Layers",
    sandboxTo: "/concepts/tectonic-plates",
    sandboxSearch: { view: "layers" },
    topic: "Earth's layers",
  },
  {
    to: "/lessons/drifting-continents",
    label: "Drifting Continents",
    sandboxTo: "/concepts/drifting-continents",
    topic: "drifting continents",
  },
  {
    to: "/lessons/seafloor-spreading",
    label: "Seafloor Spreading",
    sandboxTo: "/concepts/tectonic-plates",
    sandboxSearch: { view: "seafloor" },
    topic: "seafloor spreading",
  },
  {
    to: "/lessons/tectonic-plates",
    label: "Tectonic Plates",
    sandboxTo: "/concepts/tectonic-plates",
    sandboxSearch: { view: "plates" },
    topic: "tectonic plates",
  },
  {
    to: "/lessons/earthquakes",
    label: "Earthquakes",
    sandboxTo: "/concepts/tectonic-plates",
    sandboxSearch: { view: "earthquakes" },
    topic: "earthquakes",
  },
  {
    to: "/lessons/volcanoes",
    label: "Volcanoes",
    sandboxTo: "/concepts/tectonic-plates",
    sandboxSearch: { view: "volcanoes" },
    topic: "volcanoes",
  },
  {
    to: "/lessons/mountains-ocean-floor",
    label: "Mountains and the Ocean Floor",
    sandboxTo: "/concepts/tectonic-plates",
    sandboxSearch: { view: "mountains" },
    topic: "mountains and the ocean floor",
  },
]

export const LESSON_SEQUENCES: LessonSequence[] = [
  {
    id: "reading-the-globe",
    label: "Reading the Globe",
    lessons: READING_THE_GLOBE_LESSONS,
  },
  {
    id: "tectonic-plates",
    label: "Tectonic Plates",
    lessons: TECTONIC_PLATES_LESSONS,
  },
]

export const ALL_LESSONS: LessonCatalogEntry[] = LESSON_SEQUENCES.flatMap(
  (sequence) => sequence.lessons
)

export type LessonFinishLinks = {
  sandboxTo: ConceptPath | null
  sandboxSearch: ConceptSearch | undefined
  nextLessonTo: LessonPath | null
  homeTo: "/" | null
  topic: LessonTopic
  nextTopic: LessonTopic | null
  sandboxComingSoon: boolean
  sandboxSoonLabel: string | null
}

export function lessonFinishLinks(to: LessonPath): LessonFinishLinks {
  for (const sequence of LESSON_SEQUENCES) {
    const index = sequence.lessons.findIndex((lesson) => lesson.to === to)
    const lesson = sequence.lessons[index]
    if (!lesson) continue
    const nextLesson = sequence.lessons[index + 1]
    return {
      sandboxTo: lesson.sandboxTo,
      sandboxSearch: lesson.sandboxSearch,
      nextLessonTo: nextLesson?.to ?? null,
      homeTo: nextLesson ? null : "/",
      topic: lesson.topic,
      nextTopic: nextLesson?.topic ?? null,
      sandboxComingSoon: Boolean(lesson.sandboxComingSoon),
      sandboxSoonLabel: lesson.sandboxSoonLabel ?? null,
    }
  }
  throw new Error(`Unknown lesson path: ${to}`)
}

export function sandboxButtonLabel(topic: LessonTopic): string {
  return `${topic[0]!.toUpperCase()}${topic.slice(1)} sandbox`
}

export function nextLessonButtonLabel(topic: LessonTopic): string {
  return `Learn about ${topic}`
}

export function homeButtonLabel(): string {
  return "Go home"
}

export function sequenceForPath(pathname: string): LessonSequence | null {
  return (
    LESSON_SEQUENCES.find((sequence) =>
      sequence.lessons.some((lesson) => pathname.startsWith(lesson.to))
    ) ?? null
  )
}
