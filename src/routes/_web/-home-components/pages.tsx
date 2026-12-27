import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Link } from "@tanstack/react-router"

import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"

const pageList = [
  {
    title: "Equator and prime meridian",
    description:
      "Find the middle lines of Earth, then use latitude and longitude to name a place.",
    to: "/lessons/grid" as const,
  },
  {
    title: "Four hemispheres",
    description:
      "Split Earth into north, south, east, and west, and see that every place sits in two halves.",
    to: "/lessons/hemispheres" as const,
  },
  {
    title: "Oceans",
    description: "Meet the five oceans and click each one on the globe.",
    to: "/lessons/oceans" as const,
  },
  {
    title: "Seven continents",
    description:
      "Find Africa, Antarctica, Asia, Australia, Europe, North America, and South America.",
    to: "/lessons/continents" as const,
  },
]

export function PagesSection() {
  return (
    <section id="pages" className="container scroll-mt-20 py-24 sm:py-32">
      <h2 className="mb-2 text-center text-lg tracking-wider text-primary">
        Learn
      </h2>
      <h2 className="mb-4 text-center font-heading text-3xl font-bold md:text-4xl">
        Choose what to learn
      </h2>
      <h3 className="mx-auto mb-8 text-center text-xl text-muted-foreground md:w-1/2">
        Each lesson walks you step by step, then asks you to click the globe.
      </h3>

      <div className="mx-auto grid w-full gap-4 sm:grid-cols-2 lg:w-[80%]">
        {pageList.map(({ title, description, to }) => (
          <Card
            key={title}
            asChild
            className="h-full bg-muted/60 transition-shadow hover:shadow-lg dark:bg-card"
          >
            <Link to={to} search={LESSON_DEFAULT_LINK_SEARCH}>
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
