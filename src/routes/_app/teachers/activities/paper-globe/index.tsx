import { createFileRoute } from "@tanstack/react-router"

import { PaperGlobeActivity } from "@/components/teachers/paper-globe-activity"

export const Route = createFileRoute("/_app/teachers/activities/paper-globe/")({
  component: PaperGlobeActivity,
})
