import { createFileRoute, Link } from "@tanstack/react-router"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const Route = createFileRoute("/_app/teachers/activities/")({
  component: ActivitiesPage,
})

function ActivitiesPage() {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-6">
      <p className="font-heading text-sm font-medium tracking-wide text-muted-foreground">
        Teachers
      </p>
      <h1 className="mt-1 font-heading text-3xl font-semibold tracking-tight">
        Activities
      </h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Printable classroom activities. Start with a fold-up globe.
      </p>
      <Link
        to="/teachers/activities/paper-globe"
        className="mt-6 block max-w-md"
      >
        <Card className="transition-colors hover:bg-muted/40">
          <CardHeader>
            <CardTitle>Paper Globe</CardTitle>
            <CardDescription>
              Fold an icosahedron or dodecahedron and label the imaginary lines.
            </CardDescription>
          </CardHeader>
        </Card>
      </Link>
    </div>
  )
}
