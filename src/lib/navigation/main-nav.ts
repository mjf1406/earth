export type MainNavLink = {
  kind: "link"
  to:
    | "/"
    | "/about"
    | "/lessons/grid"
    | "/lessons/hemispheres"
    | "/lessons/oceans"
    | "/lessons/continents"
  label: string
}

export type MainNavGroup = {
  kind: "group"
  label: string
  items: Array<{
    to:
      | "/lessons/grid"
      | "/lessons/hemispheres"
      | "/lessons/oceans"
      | "/lessons/continents"
    label: string
  }>
}

export type MainNavEntry = MainNavLink | MainNavGroup

export const LESSON_LINKS: MainNavGroup["items"] = [
  { to: "/lessons/grid", label: "Equator and prime meridian" },
  { to: "/lessons/hemispheres", label: "Four hemispheres" },
  { to: "/lessons/oceans", label: "Oceans" },
  { to: "/lessons/continents", label: "Seven continents" },
]

export const mainNav: MainNavEntry[] = [
  { kind: "link", to: "/", label: "Home" },
  { kind: "group", label: "Lessons", items: LESSON_LINKS },
  { kind: "link", to: "/about", label: "About" },
]
