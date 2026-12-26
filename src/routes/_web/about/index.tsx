import { createFileRoute } from "@tanstack/react-router"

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
            Why {APP_NAME} exists, and where the maps come from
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
            <ul className="list-inside list-disc space-y-1 leading-relaxed text-muted-foreground">
              <li>
                Country shapes come from{" "}
                <a
                  href="https://www.naturalearthdata.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline"
                >
                  Natural Earth
                </a>
                , which is public domain.
              </li>
              <li>
                The globe texture is a NASA Blue Marble image of Earth, used
                from a public Three.js example asset.
              </li>
            </ul>
          </section>
        </div>
      </article>
      <FooterSection className="max-w-3xl" />
    </div>
  )
}
