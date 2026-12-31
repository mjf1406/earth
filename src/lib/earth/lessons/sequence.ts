export type LessonPath =
  | "/lessons/equator-prime-meridian"
  | "/lessons/hemispheres"
  | "/lessons/continents"
  | "/lessons/oceans"

export type ConceptPath =
  | "/concepts/imaginary-lines"
  | "/concepts/hemispheres"
  | "/concepts/oceans"
  | "/concepts/continents"

export type LessonTopic = "lines" | "hemispheres" | "continents" | "oceans"

export type LessonCatalogEntry = {
  to: LessonPath
  label: string
  sandboxTo: ConceptPath
  topic: LessonTopic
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
]

export type LessonFinishLinks = {
  sandboxTo: ConceptPath
  nextLessonTo: LessonPath | null
  topic: LessonTopic
  nextTopic: LessonTopic | null
}

export function lessonFinishLinks(to: LessonPath): LessonFinishLinks {
  const index = LESSON_SEQUENCE.findIndex((lesson) => lesson.to === to)
  const lesson = LESSON_SEQUENCE[index]
  if (!lesson) {
    throw new Error(`Unknown lesson path: ${to}`)
  }
  const nextLesson = LESSON_SEQUENCE[index + 1]
  return {
    sandboxTo: lesson.sandboxTo,
    nextLessonTo: nextLesson?.to ?? null,
    topic: lesson.topic,
    nextTopic: nextLesson?.topic ?? null,
  }
}

export function sandboxButtonLabel(topic: LessonTopic): string {
  return `${topic[0]!.toUpperCase()}${topic.slice(1)} sandbox`
}

export function nextLessonButtonLabel(topic: LessonTopic): string {
  return `Learn about ${topic}`
}
