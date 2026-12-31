import { createFileRoute, redirect } from "@tanstack/react-router"

import { EQUATOR_PRIME_MERIDIAN_WIZARD_STEP_COUNT } from "@/lib/earth/lessons/equator-prime-meridian-wizard"
import {
  parseLessonRouteSearch,
  type LessonRouteSearch,
} from "@/lib/earth/lessons/url-search"

export const Route = createFileRoute("/_app/lessons/grid/")({
  validateSearch: (search: Record<string, unknown>): LessonRouteSearch =>
    parseLessonRouteSearch(search, EQUATOR_PRIME_MERIDIAN_WIZARD_STEP_COUNT),
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/lessons/equator-prime-meridian",
      search,
    })
  },
})
