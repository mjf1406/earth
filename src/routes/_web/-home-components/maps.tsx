import { DeferredProjectionMap } from "@/components/earth/deferred-home-maps"

export function MapsSection() {
  return (
    <section id="maps" className="container px-4 py-20 sm:py-28 lg:px-8">
      <h2 className="mb-2 text-center text-lg tracking-wider text-link">
        Maps
      </h2>
      <h2 className="mb-4 text-center font-heading text-3xl font-bold md:text-4xl">
        Maps of the world
      </h2>
      <h3 className="mx-auto mb-8 text-center text-xl text-muted-foreground md:w-1/2">
        The same Earth can look different depending on the map projection.
      </h3>
      <div className="relative mx-auto w-full max-w-[920px] overflow-hidden rounded-xl border bg-card pb-1 shadow-lg">
        <DeferredProjectionMap />
      </div>
    </section>
  )
}
