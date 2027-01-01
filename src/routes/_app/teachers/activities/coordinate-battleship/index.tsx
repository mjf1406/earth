import { createFileRoute } from "@tanstack/react-router"

import { BattleshipActivity } from "@/components/teachers/battleship-activity"

export const Route = createFileRoute(
  "/_app/teachers/activities/coordinate-battleship/"
)({
  component: BattleshipActivity,
})
