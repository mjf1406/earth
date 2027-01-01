import { createFileRoute } from "@tanstack/react-router"

import { HemisphereSortActivity } from "@/components/teachers/hemisphere-sort-activity"

export const Route = createFileRoute(
  "/_app/teachers/worksheets/hemisphere-sort/"
)({
  component: HemisphereSortActivity,
})
