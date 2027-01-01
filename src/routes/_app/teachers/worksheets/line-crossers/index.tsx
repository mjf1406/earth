import { createFileRoute } from "@tanstack/react-router"

import { LineCrossersActivity } from "@/components/teachers/line-crossers-activity"

export const Route = createFileRoute(
  "/_app/teachers/worksheets/line-crossers/"
)({
  component: LineCrossersActivity,
})
