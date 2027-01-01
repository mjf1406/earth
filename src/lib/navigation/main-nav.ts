import { LESSON_SEQUENCES } from "@/lib/earth/lessons/sequence"
import {
  LESSON_DEFAULT_LINK_SEARCH,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export type MainNavPath =
  | "/"
  | "/about"
  | "/concepts/imaginary-lines"
  | "/concepts/hemispheres"
  | "/concepts/oceans"
  | "/concepts/continents"
  | "/concepts/projections"
  | "/concepts/drifting-continents"
  | "/concepts/tectonic-plates"
  | "/lessons/equator-prime-meridian"
  | "/lessons/hemispheres"
  | "/lessons/oceans"
  | "/lessons/continents"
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
  | "/teachers/diagrams"
  | "/teachers/worksheets"
  | "/teachers/activities"

export type MainNavChildLink = {
  to:
    | "/concepts/imaginary-lines"
    | "/concepts/hemispheres"
    | "/concepts/oceans"
    | "/concepts/continents"
    | "/concepts/projections"
    | "/concepts/drifting-continents"
    | "/concepts/tectonic-plates"
    | "/lessons/equator-prime-meridian"
    | "/lessons/hemispheres"
    | "/lessons/oceans"
    | "/lessons/continents"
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
    | "/teachers/diagrams"
    | "/teachers/worksheets"
    | "/teachers/activities"
  label: string
  search?: LessonRouteSearch
  /** 1-based position within a lesson sequence. */
  number?: number
  /** Shown in the menu, but not a link. */
  disabled?: boolean
  /** Short label on the right of the row, such as "Soon". */
  badge?: string
}

export type MainNavLink = {
  kind: "link"
  to: MainNavPath
  label: string
  search?: LessonRouteSearch
}

export type MainNavSection = {
  id: string
  label: string
  items: MainNavChildLink[]
}

export type MainNavGroup = {
  kind: "group"
  label: string
  items: MainNavChildLink[]
  sections?: MainNavSection[]
}

export type MainNavEntry = MainNavLink | MainNavGroup

export const CONCEPT_LINKS: MainNavChildLink[] = [
  {
    to: "/concepts/imaginary-lines",
    label: "Imaginary Lines",
  },
  {
    to: "/concepts/hemispheres",
    label: "The Hemispheres",
  },
  {
    to: "/concepts/oceans",
    label: "The Oceans",
  },
  {
    to: "/concepts/continents",
    label: "The Continents",
  },
  {
    to: "/concepts/projections",
    label: "Map Projections",
  },
  {
    to: "/concepts/drifting-continents",
    label: "Drifting Continents",
  },
  {
    to: "/concepts/tectonic-plates",
    label: "Tectonic Plates",
  },
]

export const LESSON_SECTIONS: MainNavSection[] = LESSON_SEQUENCES.map(
  (sequence) => ({
    id: sequence.id,
    label: sequence.label,
    items: sequence.lessons.map((lesson, index) => ({
      to: lesson.to,
      label: lesson.label,
      number: index + 1,
      search: LESSON_DEFAULT_LINK_SEARCH,
    })),
  })
)

export const LESSON_LINKS: MainNavChildLink[] = LESSON_SECTIONS.flatMap(
  (section) => section.items
)

export const TEACHER_LINKS: MainNavChildLink[] = [
  {
    to: "/teachers/diagrams",
    label: "Diagrams",
  },
  {
    to: "/teachers/worksheets",
    label: "Worksheets",
  },
  {
    to: "/teachers/activities",
    label: "Activities",
  },
]

export const mainNav: MainNavEntry[] = [
  { kind: "link", to: "/", label: "Home" },
  { kind: "group", label: "Concepts", items: CONCEPT_LINKS },
  {
    kind: "group",
    label: "Lessons",
    items: LESSON_LINKS,
    sections: LESSON_SECTIONS,
  },
  { kind: "link", to: "/about", label: "About" },
  { kind: "group", label: "Teachers", items: TEACHER_LINKS },
]
