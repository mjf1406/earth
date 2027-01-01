import { createFileRoute } from "@tanstack/react-router"

import { PangaeaActivity } from "@/components/teachers/pangaea-activity"

export const Route = createFileRoute("/_app/teachers/activities/pangaea/")({
  component: PangaeaActivity,
})
