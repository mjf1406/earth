import { createFileRoute, redirect } from "@tanstack/react-router"

import { parseCoordinateHuntSeed } from "@/lib/teachers/coordinate-hunt"

export const Route = createFileRoute(
  "/_app/teachers/activities/coordinate-hunt/"
)({
  validateSearch: (search: Record<string, unknown>) => {
    const seed = parseCoordinateHuntSeed(search.seed)
    return seed == null ? {} : { seed }
  },
  beforeLoad: ({ search }) => {
    throw redirect({
      to: "/teachers/worksheets/coordinate-hunt",
      search,
    })
  },
})
