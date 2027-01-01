import { createFileRoute } from "@tanstack/react-router"

import {
  parseVoyageLogSeed,
  VoyageLogActivity,
} from "@/components/teachers/voyage-log-activity"

export const Route = createFileRoute("/_app/teachers/worksheets/voyage-log/")({
  validateSearch: (search: Record<string, unknown>) => {
    const seed = parseVoyageLogSeed(search.seed)
    return seed == null ? {} : { seed }
  },
  component: VoyageLogActivity,
})
