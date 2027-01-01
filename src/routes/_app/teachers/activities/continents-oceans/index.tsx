import { createFileRoute, redirect } from "@tanstack/react-router"

export const Route = createFileRoute(
  "/_app/teachers/activities/continents-oceans/"
)({
  beforeLoad: () => {
    throw redirect({ to: "/teachers/worksheets/continents-oceans" })
  },
})
