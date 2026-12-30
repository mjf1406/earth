import { ArrowRight } from "lucide-react"
import { Link } from "@tanstack/react-router"

import { DeferredGlobeCanvas } from "@/components/earth/deferred-globe-canvas"
import { EarthyCountryPicker } from "@/components/earth/earthy-country-picker"
import { buttonVariants } from "@/components/ui/button"
import { useEarthyPlacement } from "@/hooks/use-earthy-placement"
import { APP_NAME } from "@/lib/constants"
import { earthyLogoSrc } from "@/lib/earth/earthy-country"
import {
  earthyGlobeFocus,
  earthyGreeting,
  earthyUserPin,
} from "@/lib/earth/earthy-greeting"
import { cn } from "@/lib/utils"

export function HeroSection() {
  const placement = useEarthyPlacement()
  const focus = earthyGlobeFocus(placement)
  const pin = earthyUserPin(placement)

  return (
    <section className="home-hero home-atmosphere relative isolate min-h-[min(88svh,52rem)] w-full overflow-hidden">
      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,34rem)] lg:gap-8 lg:px-8 lg:py-24">
        <div className="space-y-8 text-center lg:text-left">
          <div className="mx-auto max-w-3xl text-4xl font-bold text-white md:text-6xl lg:mx-0">
            <h1 className="font-heading tracking-tight">
              {APP_NAME} is a place to explore{" "}
              <span className="bg-linear-to-r from-[#7DD3FC] to-[#86EFAC] bg-clip-text px-1 text-transparent">
                Earth&apos;s geography
              </span>
            </h1>
          </div>

          <p className="mx-auto max-w-xl text-lg text-slate-200 md:text-xl lg:mx-0">
            Elementary and middle school scholars explore interactive models and
            guided lessons; teachers get printable activities and worksheets for
            the same concepts off-screen.
          </p>

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Link
              to="/"
              hash="pages"
              className={cn(
                buttonVariants({ size: "lg" }),
                "group/arrow h-11 w-5/6 rounded-xl text-base font-bold sm:w-auto sm:min-w-44"
              )}
            >
              Start learning
              <ArrowRight className="ml-1 size-5 transition-transform group-hover/arrow:translate-x-1" />
            </Link>
            <Link
              to="/about"
              className={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "h-11 w-5/6 rounded-xl border-white/30 bg-white/5 text-base font-bold text-white hover:bg-white/10 hover:text-white sm:w-auto sm:min-w-44"
              )}
            >
              About {APP_NAME}
            </Link>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[22rem] sm:max-w-[28rem] lg:max-w-none">
          <div className="relative mx-auto aspect-square w-full">
            <div className="absolute inset-[6%] rounded-full shadow-[0_0_80px_-20px_rgba(56,189,248,0.55)]">
              <DeferredGlobeCanvas
                autoRotate
                enableZoom={false}
                transparentBackground
                initialLon={focus.lon}
                initialLat={focus.lat}
                userPin={pin}
              />
            </div>

            <div className="pointer-events-none absolute bottom-[2%] left-1 z-10 flex max-w-[96%] items-end gap-2 sm:left-0 lg:left-[-2%]">
              <img
                src={earthyLogoSrc(placement)}
                alt=""
                draggable={false}
                className="size-[88px] shrink-0 drop-shadow-[0_8px_18px_rgba(0,0,0,0.35)] select-none sm:size-[104px] lg:size-[112px]"
              />
              <p className="home-earthy-bubble relative mb-8 max-w-[16.5rem] rounded-2xl bg-white/95 px-3 py-2 text-left text-sm leading-snug font-medium text-slate-800 shadow-lg">
                {earthyGreeting(placement)}
              </p>
            </div>
          </div>

          <div className="mx-auto mt-5 w-full max-w-sm rounded-2xl bg-background/95 p-3 text-foreground shadow-md backdrop-blur">
            <EarthyCountryPicker />
          </div>
        </div>
      </div>
    </section>
  )
}
