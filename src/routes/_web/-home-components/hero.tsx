import { ArrowRight } from "lucide-react"
import { Link } from "@tanstack/react-router"

import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { APP_NAME } from "@/lib/constants"
import { cn } from "@/lib/utils"

export function HeroSection() {
  return (
    <section className="container w-full">
      <div className="mx-auto grid place-items-center gap-8 py-16 md:py-28 lg:max-w-7xl">
        <div className="space-y-8 text-center">
          <Badge variant="outline" className="rounded-full py-2 text-sm">
            <span className="mr-2 text-primary">
              <Badge className="rounded-full">New</Badge>
            </span>
            <span>Guided geography lessons for curious kids</span>
          </Badge>

          <div className="mx-auto max-w-3xl text-center text-4xl font-bold md:text-6xl">
            <h1 className="font-heading tracking-tight text-foreground">
              {APP_NAME} is a place to explore{" "}
              <span className="bg-linear-to-r from-primary to-[color-mix(in_oklch,var(--primary)_55%,oklch(0.7_0.12_145))] bg-clip-text px-1 text-transparent">
                Earth and maps
              </span>
            </h1>
          </div>

          <p className="mx-auto max-w-screen-sm text-lg text-muted-foreground md:text-xl">
            Elementary and middle school learners spin a globe, read latitude
            and longitude, and find the oceans and continents. Teachers can use
            the same lessons with a whole class.
          </p>

          <div className="flex flex-col items-center justify-center gap-4 md:flex-row md:gap-4">
            <Link
              to="/"
              hash="pages"
              className={cn(
                buttonVariants({ size: "lg" }),
                "group/arrow h-11 w-5/6 rounded-xl text-base font-bold md:w-auto md:min-w-44"
              )}
            >
              Start learning
              <ArrowRight className="ml-1 size-5 transition-transform group-hover/arrow:translate-x-1" />
            </Link>
            <Link
              to="/about"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 w-5/6 rounded-xl text-base font-bold md:w-auto md:min-w-44"
              )}
            >
              About EarthSim
            </Link>
          </div>
        </div>

        <div className="relative mt-6 w-full max-w-[920px] overflow-hidden rounded-xl border bg-card shadow-lg">
          <img
            src="/textures/earth-blue-marble.jpg"
            alt="Earth from space, showing oceans and continents"
            className="aspect-16/10 w-full object-cover"
          />
        </div>
      </div>
    </section>
  )
}
