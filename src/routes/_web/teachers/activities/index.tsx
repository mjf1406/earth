import { createFileRoute, Link } from "@tanstack/react-router"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const Route = createFileRoute("/_web/teachers/activities/")({
  component: ActivitiesPage,
})

function ActivitiesPage() {
  return (
    <div className="mx-auto flex w-full flex-col items-stretch">
      <article className="w-full max-w-3xl self-center px-6 pt-6 pb-14 lg:px-8">
        <header className="mb-10 space-y-2">
          <p className="font-heading text-sm font-medium tracking-wide text-muted-foreground">
            Teachers
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Activities
          </h1>
          <p className="leading-relaxed text-muted-foreground">
            Printable classroom activities. Fold a globe, play a coordinate
            game, assemble a floor map, or rebuild Pangaea.
          </p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link to="/teachers/activities/paper-globe" className="block h-full">
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Paper Globe</CardTitle>
                <CardDescription>
                  Fold an icosahedron, dodecahedron, or octahedron and label the
                  imaginary lines.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link
            to="/teachers/activities/coordinate-battleship"
            className="block h-full"
          >
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Coordinate Battleship</CardTitle>
                <CardDescription>
                  Fold a screen, hide ships on latitude and longitude crossings,
                  and call shots with a partner.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link to="/teachers/activities/floor-map" className="block h-full">
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Giant Floor Map</CardTitle>
                <CardDescription>
                  Color coordinate tiles and assemble a world map on the
                  classroom floor.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link to="/teachers/activities/pangaea" className="block h-full">
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Pangaea Jigsaw</CardTitle>
                <CardDescription>
                  Cut out the landmasses and fit them back together with fossil
                  clues.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link to="/teachers/activities/true-size" className="block h-full">
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>True-Size Cutouts</CardTitle>
                <CardDescription>
                  Cut out land shapes at the true equatorial scale and lay them
                  on a Mercator map.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </article>
    </div>
  )
}
