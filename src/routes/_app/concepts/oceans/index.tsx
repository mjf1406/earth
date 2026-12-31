import { createFileRoute } from "@tanstack/react-router"

import { OceansExplorer } from "@/components/lesson/oceans-explorer"

export const Route = createFileRoute("/_app/concepts/oceans/")({
  component: OceansExplorer,
})
