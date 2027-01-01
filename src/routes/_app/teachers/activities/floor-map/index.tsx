import { createFileRoute } from "@tanstack/react-router"

import { FloorMapActivity } from "@/components/teachers/floor-map-activity"

export const Route = createFileRoute("/_app/teachers/activities/floor-map/")({
  component: FloorMapActivity,
})
