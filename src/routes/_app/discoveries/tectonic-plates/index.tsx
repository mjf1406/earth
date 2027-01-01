import { createFileRoute, redirect } from "@tanstack/react-router"

import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/discoveries/tectonic-plates/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, 9),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/lessons/tectonic-plates",
      search,
    })
  },
})
