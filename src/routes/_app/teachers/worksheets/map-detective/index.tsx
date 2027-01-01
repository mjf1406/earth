import { createFileRoute } from "@tanstack/react-router"

import { MapDetectiveActivity } from "@/components/teachers/map-detective-activity"

export const Route = createFileRoute(
  "/_app/teachers/worksheets/map-detective/"
)({
  component: MapDetectiveActivity,
})
