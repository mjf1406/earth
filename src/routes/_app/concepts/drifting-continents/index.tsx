import { createFileRoute } from "@tanstack/react-router"

import { DriftingContinentsExplorer } from "@/components/lesson/drifting-continents-explorer"

export const Route = createFileRoute("/_app/concepts/drifting-continents/")({
  component: DriftingContinentsExplorer,
})
