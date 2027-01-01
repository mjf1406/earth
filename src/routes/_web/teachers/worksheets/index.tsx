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
            Printable labeling, hemisphere, map, and coordinate sheets. Label
            continents and oceans, sort hemispheres, trace a named line, compare
            maps, hunt latitude and longitude, follow a voyage, or dig through
            the Earth.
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
          <Link
            to="/teachers/worksheets/hemisphere-sort"
            className="block h-full"
          >
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Hemisphere Sort</CardTitle>
                <CardDescription>
                  Shade north and south, then east and west. Mark which
                  hemispheres each continent belongs to.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link
            to="/teachers/worksheets/line-crossers"
            className="block h-full"
          >
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Line Crossers</CardTitle>
                <CardDescription>
                  Trace the equator, a tropic, or the prime meridian and list
                  the continents and oceans it crosses, in order.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link
            to="/teachers/worksheets/map-detective"
            className="block h-full"
          >
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Map Detective</CardTitle>
                <CardDescription>
                  Compare Greenland and Africa on Mercator and on Equal Earth or
                  Gall–Peters. Write what each map keeps and changes.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link to="/teachers/worksheets/voyage-log" className="block h-full">
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Voyage Log</CardTitle>
                <CardDescription>
                  Follow two voyages on a 10° grid. Shuffle for a new sheet and
                  print the answer key.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
          <Link
            to="/teachers/worksheets/dig-through-the-earth"
            className="block h-full"
          >
            <Card className="h-full transition-colors hover:bg-muted/40">
              <CardHeader>
                <CardTitle>Dig Through the Earth</CardTitle>
                <CardDescription>
                  Find the point on the opposite side of the globe. Shuffle for
                  a new sheet and print the answer key.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </div>
      </article>
    </div>
  )
}
