export type LessonPath =
  | "/lessons/equator-prime-meridian"
  | "/lessons/hemispheres"
  | "/lessons/continents"
  | "/lessons/oceans"
  | "/lessons/latitude-longitude"
  | "/lessons/maps"
  | "/lessons/real-earth"
  | "/discoveries/drifting-continents"
  | "/discoveries/tectonic-plates"

export type ConceptPath =
  | "/concepts/imaginary-lines"
  | "/concepts/hemispheres"
  | "/concepts/oceans"
  | "/concepts/continents"
  | "/concepts/projections"
  | "/concepts/drifting-continents"

export type LessonTopic =
  | "lines"
  | "hemispheres"
  | "continents"
  | "oceans"
  | "latitude and longitude"
  | "maps"
  | "the real Earth"
  | "drifting continents"
  | "tectonic plates"

export type LessonCatalogEntry = {
  to: LessonPath
  label: string
  sandboxTo: ConceptPath | null
  topic: LessonTopic
  sandboxComingSoon?: boolean
  sandboxSoonLabel?: string
}

export const LESSON_SEQUENCE: LessonCatalogEntry[] = [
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

export const DISCOVERY_LESSONS: LessonCatalogEntry[] = [
  {
    to: "/discoveries/drifting-continents",
    label: "Drifting Continents",
    sandboxTo: "/concepts/drifting-continents",
    topic: "drifting continents",
  },
  {
    to: "/discoveries/tectonic-plates",
    label: "Tectonic Plates",
    sandboxTo: null,
    topic: "tectonic plates",
  },
]

export type LessonFinishLinks = {
  sandboxTo: ConceptPath | null
  nextLessonTo: LessonPath | null
  homeTo: "/" | null
  topic: LessonTopic
  nextTopic: LessonTopic | null
  sandboxComingSoon: boolean
  sandboxSoonLabel: string | null
}

export function lessonFinishLinks(to: LessonPath): LessonFinishLinks {
  const discovery = DISCOVERY_LESSONS.find((lesson) => lesson.to === to)
  if (discovery) {
    return {
      sandboxTo: discovery.sandboxTo,
      nextLessonTo: null,
      homeTo: "/",
      topic: discovery.topic,
      nextTopic: null,
      sandboxComingSoon: Boolean(discovery.sandboxComingSoon),
      sandboxSoonLabel: discovery.sandboxSoonLabel ?? null,
    }
  }
  const index = LESSON_SEQUENCE.findIndex((lesson) => lesson.to === to)
  const lesson = LESSON_SEQUENCE[index]
  if (!lesson) {
    throw new Error(`Unknown lesson path: ${to}`)
  }
  const nextLesson = LESSON_SEQUENCE[index + 1]
  return {
    sandboxTo: lesson.sandboxTo,
    nextLessonTo: nextLesson?.to ?? null,
    homeTo: nextLesson ? null : "/",
    topic: lesson.topic,
    nextTopic: nextLesson?.topic ?? null,
    sandboxComingSoon: Boolean(lesson.sandboxComingSoon),
    sandboxSoonLabel: lesson.sandboxSoonLabel ?? null,
  }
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
