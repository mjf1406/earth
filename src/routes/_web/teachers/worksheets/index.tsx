import { createFileRoute, Link } from "@tanstack/react-router"

import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export const Route = createFileRoute("/_web/teachers/worksheets/")({
  component: WorksheetsPage,
})

function WorksheetsPage() {
  return (
    <div className="mx-auto flex w-full flex-col items-stretch">
      <article className="w-full max-w-3xl self-center px-6 pt-6 pb-14 lg:px-8">
        <header className="mb-10 space-y-2">
          <p className="font-heading text-sm font-medium tracking-wide text-muted-foreground">
            Teachers
          </p>
          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            Worksheets
          </h1>
          <p className="leading-relaxed text-muted-foreground">
            Printable labeling and coordinate sheets. Label continents and
            oceans, color an outline map, hunt latitude and longitude, or name
            the imaginary lines.
          </p>
        </header>
        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            to="/teachers/worksheets/continents-oceans"
            className="block h-full"
          >
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Continents and Oceans</CardTitle>
                <CardDescription>
                  Label continents, oceans, or both. Print an outline map for
                  coloring, and choose the continent model your class uses.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link
            to="/teachers/worksheets/coordinate-hunt"
            className="block h-full"
          >
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Coordinate Hunt</CardTitle>
                <CardDescription>
                  Plot and read latitude and longitude on a 10° grid. Shuffle
                  for a new sheet and print the answer key.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link
            to="/teachers/worksheets/imaginary-lines"
            className="block h-full"
          >
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Imaginary Lines</CardTitle>
                <CardDescription>
                  Label the equator, prime meridian, tropics, polar circles, and
                  date line. No latitude or longitude grid.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </article>
    </div>
  )
}
