import { createFileRoute, redirect } from "@tanstack/react-router"

import { GRID_WIZARD_STEP_COUNT } from "@/lib/earth/lessons/grid-wizard"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/grid/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, GRID_WIZARD_STEP_COUNT),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/lessons/equator-prime-meridian",
      search,
    })
  },
})
