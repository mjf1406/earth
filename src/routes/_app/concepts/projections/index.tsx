import { createFileRoute } from "@tanstack/react-router"

import { ProjectionsExplorer } from "@/components/lesson/projections-explorer"

export const Route = createFileRoute("/_app/concepts/projections/")({
  component: ProjectionsExplorer,
})
