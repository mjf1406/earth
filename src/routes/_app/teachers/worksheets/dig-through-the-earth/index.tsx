import { createFileRoute } from "@tanstack/react-router"

import {
  DigThroughTheEarthActivity,
  parseDigThroughSeed,
} from "@/components/teachers/dig-through-the-earth-activity"

export const Route = createFileRoute(
  "/_app/teachers/worksheets/dig-through-the-earth/"
)({
  validateSearch: (search: Record<string, unknown>) => {
    const seed = parseDigThroughSeed(search.seed)
    return seed == null ? {} : { seed }
  },
  component: DigThroughTheEarthActivity,
})
