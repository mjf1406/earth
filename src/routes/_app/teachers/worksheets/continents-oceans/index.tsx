import { createFileRoute } from "@tanstack/react-router"

import { ContinentsOceansActivity } from "@/components/teachers/continents-oceans-activity"

export const Route = createFileRoute(
  "/_app/teachers/worksheets/continents-oceans/"
)({
  component: ContinentsOceansActivity,
})
