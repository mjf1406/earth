import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Link } from "@tanstack/react-router"

import {
  DeferredHomeGlobePreview,
  DeferredHomeProjectionPreview,
} from "@/components/earth/deferred-home-maps"
import { LESSON_SEQUENCE } from "@/lib/earth/lessons/sequence"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"

const conceptList = [
  {
    title: "Imaginary Lines",
    description:
      "Find the equator, prime meridian, and the grid that names every place.",
    to: "/concepts/imaginary-lines" as const,
    preview: "grid" as const,
  },
  {
    title: "The Hemispheres",
    description:
      "Split Earth into north, south, east, and west, and see that every place sits in two halves.",
    to: "/concepts/hemispheres" as const,
    preview: "hemispheres" as const,
  },
  {
    title: "The Oceans",
    description: "Meet the five oceans and spin the globe to find each one.",
    to: "/concepts/oceans" as const,
    preview: "oceans" as const,
  },
  {
    title: "The Continents",
    description:
      "Find Africa, Antarctica, Asia, Australia, Europe, North America, and South America.",
    to: "/concepts/continents" as const,
    preview: "continents" as const,
  },
  {
    title: "Map Projections",
    description:
      "See how a round Earth becomes a flat map, and why every flat map stretches something.",
    to: "/concepts/projections" as const,
    preview: "projections" as const,
    comingSoon: true,
  },
]

const lessonCards = {
  "/lessons/equator-prime-meridian": {
    title: "The Equator and the Prime Meridian",
    description:
      "Meet the equator and the prime meridian, and see how they divide Earth into halves.",
    preview: "grid" as const,
  },
  "/lessons/hemispheres": {
    title: "The Four Hemispheres",
    description:
      "Split Earth into north, south, east, and west, and see that every place sits in two halves.",
    preview: "hemispheres" as const,
  },
  "/lessons/continents": {
    title: "The Seven Continents",
    description:
      "Find Africa, Antarctica, Asia, Australia, Europe, North America, and South America.",
    preview: "continents" as const,
  },
  "/lessons/oceans": {
    title: "The Five Oceans",
    description: "Meet the five oceans and click each one on the globe.",
    preview: "oceans" as const,
  },
  "/lessons/latitude-longitude": {
    title: "Latitude and Longitude",
    description:
      "Read the globe grid and name a place with latitude and longitude.",
    preview: "grid" as const,
  },
  "/lessons/maps": {
    title: "Maps",
    description:
      "See a globe turn into a flat map, and compare Mercator with Equal Earth.",
    preview: "projections" as const,
  },
}

const lessonList = LESSON_SEQUENCE.map((lesson) => ({
  to: lesson.to,
  ...lessonCards[lesson.to],
}))

function CardPreview({
  preview,
  title,
}: {
  preview: "grid" | "hemispheres" | "oceans" | "continents" | "projections"
  title: string
}) {
  if (preview === "projections") {
    return (
      <DeferredHomeProjectionPreview
        label={`${title} preview`}
        className="rounded-md"
      />
    )
  }

  return (
    <DeferredHomeGlobePreview
      lon={preview === "oceans" ? -30 : 10}
      lat={preview === "hemispheres" ? 18 : 12}
      showGrid={preview === "grid" || preview === "hemispheres"}
      showCountries={preview === "continents"}
      highlightOcean={preview === "oceans" ? "atlantic" : null}
      label={`${title} preview`}
      className="aspect-video rounded-md"
    />
  )
}

export function PagesSection() {
  return (
    <section
      id="pages"
      className="container scroll-mt-20 px-4 py-20 sm:py-28 lg:px-8"
    >
      <h2 className="mb-2 text-center text-lg tracking-wider text-link">
        Learn
      </h2>
      <h2 className="mb-4 text-center font-heading text-3xl font-bold md:text-4xl">
        Choose what to learn
      </h2>
      <h3 className="mx-auto mb-8 text-center text-xl text-muted-foreground md:w-1/2">
        Explore a concept on the globe, or follow a lesson step by step.
      </h3>

      <div className="mx-auto grid w-full gap-4 sm:grid-cols-2 lg:w-[80%]">
        {conceptList.map(({ title, description, to, preview, comingSoon }) =>
          comingSoon ? (
            <Card
              key={title}
              aria-disabled="true"
              className="h-full bg-muted/60 dark:bg-card"
            >
              <span className="block px-4 pt-4">
                <CardPreview preview={preview} title={title} />
              </span>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="opacity-40">{title}</CardTitle>
                  <Badge variant="secondary" className="shrink-0">
                    Soon
                  </Badge>
                </div>
                <CardDescription className="opacity-40">
                  {description}
                </CardDescription>
              </CardHeader>
            </Card>
          ) : (
            <Card
              key={title}
              asChild
              className="h-full bg-muted/60 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary/25 dark:bg-card"
            >
              <Link to={to}>
                <span className="block px-4 pt-4">
                  <CardPreview preview={preview} title={title} />
                </span>
                <CardHeader>
                  <CardTitle>{title}</CardTitle>
                  <CardDescription>{description}</CardDescription>
                </CardHeader>
              </Link>
            </Card>
          )
        )}
      </div>

      <h3 className="mt-12 mb-4 text-center font-heading text-xl font-semibold tracking-tight">
        Guided lessons
      </h3>
      <div className="mx-auto grid w-full gap-4 sm:grid-cols-2 lg:w-[80%]">
        {lessonList.map(({ title, description, to, preview }) => (
          <Card
            key={title}
            asChild
            className="h-full bg-muted/60 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-primary/25 dark:bg-card"
          >
            <Link to={to} search={LESSON_DEFAULT_LINK_SEARCH}>
              <span className="block px-4 pt-4">
                <CardPreview preview={preview} title={title} />
              </span>
              <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
              </CardHeader>
            </Link>
          </Card>
        ))}
      </div>
    </section>
  )
}
