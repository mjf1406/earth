import { createFileRoute, redirect } from "@tanstack/react-router"

import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/discoveries/drifting-continents/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, 12),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/lessons/drifting-continents",
      search,
    })
  },
})
