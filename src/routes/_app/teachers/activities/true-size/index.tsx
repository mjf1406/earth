import { createFileRoute } from "@tanstack/react-router"

import { TrueSizeActivity } from "@/components/teachers/true-size-activity"

export const Route = createFileRoute("/_app/teachers/activities/true-size/")({
  component: TrueSizeActivity,
})
