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
  | "/lessons/equator-prime-meridian"
  | "/lessons/hemispheres"
  | "/lessons/oceans"
  | "/lessons/continents"

export type MainNavChildLink = {
  to:
    | "/concepts/imaginary-lines"
    | "/concepts/hemispheres"
    | "/concepts/oceans"
    | "/concepts/continents"
    | "/concepts/projections"
    | "/lessons/equator-prime-meridian"
    | "/lessons/hemispheres"
    | "/lessons/oceans"
    | "/lessons/continents"
  label: string
  search?: LessonRouteSearch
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

export type MainNavGroup = {
  kind: "group"
  label: string
  items: MainNavChildLink[]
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
    disabled: true,
    badge: "Soon",
  },
]

export const LESSON_LINKS: MainNavChildLink[] = [
  {
    to: "/lessons/equator-prime-meridian",
    label: "Equator and prime meridian",
    search: LESSON_DEFAULT_LINK_SEARCH,
  },
  {
    to: "/lessons/hemispheres",
    label: "Four hemispheres",
    search: LESSON_DEFAULT_LINK_SEARCH,
  },
  {
    to: "/lessons/oceans",
    label: "Oceans",
    search: LESSON_DEFAULT_LINK_SEARCH,
  },
  {
    to: "/lessons/continents",
    label: "Seven continents",
    search: LESSON_DEFAULT_LINK_SEARCH,
  },
]

export const mainNav: MainNavEntry[] = [
  { kind: "link", to: "/", label: "Home" },
  { kind: "group", label: "Concepts", items: CONCEPT_LINKS },
  { kind: "group", label: "Lessons", items: LESSON_LINKS },
  { kind: "link", to: "/about", label: "About" },
]
