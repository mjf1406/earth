import { createFileRoute } from "@tanstack/react-router"

import { CoordinateHuntActivity } from "@/components/teachers/coordinate-hunt-activity"
import { parseCoordinateHuntSeed } from "@/lib/teachers/coordinate-hunt"

export const Route = createFileRoute(
  "/_app/teachers/worksheets/coordinate-hunt/"
)({
  validateSearch: (search: Record<string, unknown>) => {
    const seed = parseCoordinateHuntSeed(search.seed)
    return seed == null ? {} : { seed }
  },
  component: CoordinateHuntActivity,
})
