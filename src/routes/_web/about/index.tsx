import { createFileRoute } from "@tanstack/react-router"
import { ExternalLink } from "lucide-react"

import { FooterSection } from "../-home-components/footer"
import { APP_NAME } from "@/lib/constants"

export const Route = createFileRoute("/_web/about/")({
  component: AboutPage,
})

function AboutPage() {
  return (
    <div className="mx-auto flex w-full flex-col items-stretch">
      <article className="w-full max-w-3xl self-center px-6 pt-6 pb-14 lg:px-8">
        <header className="mb-10 space-y-2">
          <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
            About
          </h1>
          <p className="leading-relaxed text-muted-foreground">
            Why {APP_NAME} exists, and where the Earth drawings and country
            shapes come from
          </p>
        </header>

        <div className="space-y-10">
          <section className="space-y-3">
            <h2 className="font-heading text-2xl font-semibold tracking-tight">
              Objective
            </h2>
            <p className="leading-relaxed text-muted-foreground">
              {APP_NAME} helps elementary and middle school students learn how
              maps describe Earth: the equator, the prime meridian, latitude,
              longitude, hemispheres, oceans, and continents.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-heading text-2xl font-semibold tracking-tight">
              Sources
            </h2>
            <h3 className="font-heading text-lg font-semibold tracking-tight">
              The Art
            </h3>
            <div className="space-y-3 leading-relaxed text-muted-foreground">
              <p>
                The favicon, header mark, footer mark, and loading image use
                Earthy, the site&apos;s globe mascot. Earthy faces the part of
                the world that matches your country.
              </p>
              <p>The below is a list of art and data used on the website.</p>
              <ul className="list-inside list-disc space-y-1 pl-1">
                <li>
                  Globe land, home map coastlines, and country shapes come from{" "}
                  <a
                    href="https://www.naturalearthdata.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline"
                  >
                    Natural Earth
                    <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                  , which is public domain. The lesson globe and home maps are
                  drawn from that coastline data in the same blue-and-green
                  style as the Earth icon.
                </li>
                <li>
                  Earthy guesses your country from this device&apos;s time zone
                  (via the{" "}
                  <a
                    href="https://www.iana.org/time-zones"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline"
                  >
                    IANA time zone database
                    <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                  ). That guess does not use your IP address or GPS. The
                  homepage spinning globe places a pin using country label
                  coordinates from Natural Earth. Navbar, favicon, footer, and
                  loading marks use the same regional view without the pin.
                </li>
                <li>
                  The Real Earth lesson uses NASA imagery, which is not subject
                  to copyright. The daytime Earth is{" "}
                  <a
                    href="https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline"
                  >
                    Blue Marble: Next Generation
                    <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                  , July 2004, by Reto Stöckli and NASA Earth Observatory. The
                  city lights are the{" "}
                  <a
                    href="https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline"
                  >
                    Black Marble 2016
                    <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>{" "}
                  grayscale map from NASA Earth Observatory, using Suomi NPP
                  VIIRS data from the NASA Black Marble team led by Miguel
                  Román. The clouds are{" "}
                  <a
                    href="https://science.nasa.gov/earth/earth-observatory/the-blue-marble-true-color-global-imagery-at-1km-resolution/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline"
                  >
                    Blue Marble: Clouds
                    <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                  , by Reto Stöckli at NASA Goddard Space Flight Center. The
                  closing photo is{" "}
                  <a
                    href="https://science.nasa.gov/earth/earth-observatory/the-blue-marble-from-apollo-17-1133/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline"
                  >
                    The Blue Marble
                    <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                  , astronaut photograph AS17-148-22727, taken by the Apollo 17
                  crew on December 7, 1972, courtesy of NASA Johnson Space
                  Center. NASA does not endorse this site.
                </li>
                <li>
                  Icons on the site by{" "}
                  <a
                    href="https://lucide.dev/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 underline"
                  >
                    Lucide
                    <ExternalLink aria-hidden className="size-3.5 shrink-0" />
                    <span className="sr-only">(opens in new tab)</span>
                  </a>
                </li>
              </ul>
            </div>
          </section>
        </div>
      </article>
      <FooterSection className="max-w-3xl" />
    </div>
  )
}
