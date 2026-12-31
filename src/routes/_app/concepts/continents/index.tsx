import { createFileRoute } from "@tanstack/react-router"

import { ContinentsExplorer } from "@/components/lesson/continents-explorer"

export const Route = createFileRoute("/_app/concepts/continents/")({
  component: ContinentsExplorer,
})
