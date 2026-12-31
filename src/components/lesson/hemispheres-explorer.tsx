import { Link } from "@tanstack/react-router"
import { useId, useState } from "react"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import { Button } from "@/components/ui/button"
import {
  HEMISPHERE_LABELS,
  hemispheresFor,
  type LatLon,
} from "@/lib/earth/geo-math"
import { GLOSSARY } from "@/lib/earth/glossary"
import type { HemisphereSplit } from "@/lib/earth/globe-geometry"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"

function SplitToggle({
  split,
  onChange,
}: {
  split: boolean
  onChange: (split: boolean) => void
}) {
  return (
    <div
      role="group"
      aria-label="Globe view"
      className="inline-flex rounded-full border border-white/20 bg-black/50 p-0.5"
    >
      <button
        type="button"
        className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
          split
            ? "text-white/80 hover:bg-white/10 hover:text-white"
            : "bg-primary text-primary-foreground"
        }`}
        aria-pressed={!split}
        onClick={() => onChange(false)}
      >
        Whole
      </button>
      <button
        type="button"
        className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
          split
            ? "bg-primary text-primary-foreground"
            : "text-white/80 hover:bg-white/10 hover:text-white"
        }`}
        aria-pressed={split}
        onClick={() => onChange(true)}
      >
        Split
      </button>
    </div>
  )
}

function SplitDistanceSlider({
  title,
  distance,
  onDistanceChange,
}: {
  title: string
  distance: number
  onDistanceChange: (distance: number) => void
}) {
  const sliderId = useId()

  return (
    <label
      htmlFor={sliderId}
      className="flex w-full flex-col gap-1 rounded-xl bg-black/55 px-2.5 py-1.5 text-xs text-white md:w-40"
    >
      <span>Distance</span>
      <input
        id={sliderId}
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={distance}
        aria-label={`${title} split distance`}
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/25 accent-primary"
        onChange={(event) => onDistanceChange(Number(event.target.value))}
      />
    </label>
  )
}

function HemisphereGlobe({
  title,
  splitKind,
  split,
  distance,
  onSplitChange,
  onDistanceChange,
  pin,
  onPick,
}: {
  title: string
  splitKind: HemisphereSplit
  split: boolean
  distance: number
  onSplitChange: (split: boolean) => void
  onDistanceChange: (distance: number) => void
  pin: LatLon | null
  onPick: (point: LatLon) => void
}) {
  const northSouth = splitKind === "north-south"

  return (
    <section className="relative flex min-h-[18rem] min-w-0 flex-1 flex-col">
      <div className="z-10 flex flex-col gap-1.5 px-2 pt-2 md:px-3 md:pt-3">
        <div className="flex items-start justify-between gap-2">
          <h2 className="max-w-[min(100%,14rem)] rounded-2xl bg-black/55 px-2.5 py-1 text-sm leading-snug text-white md:max-w-[16rem] md:text-base">
            {title}
          </h2>
          <SplitToggle split={split} onChange={onSplitChange} />
        </div>
        {split ? (
          <div className="self-stretch md:self-end">
            <SplitDistanceSlider
              title={title}
              distance={distance}
              onDistanceChange={onDistanceChange}
            />
          </div>
        ) : null}
      </div>
      <div className="min-h-0 flex-1">
        <GlobeCanvas
          canvasCursor="pointer"
          showEquator={northSouth}
          showPrimeMeridian={!northSouth}
          showAntimeridian={!northSouth}
          tintHemispheres={splitKind}
          splitHemispheres={splitKind}
          splitAmount={split ? distance : 0}
          userPin={pin}
          initialLat={northSouth ? 4 : 12}
          initialLon={northSouth ? 20 : 0}
          onPick={onPick}
        />
      </div>
    </section>
  )
}

export function HemispheresExplorer() {
  const [northSouthSplit, setNorthSouthSplit] = useState(false)
  const [eastWestSplit, setEastWestSplit] = useState(false)
  const [northSouthDistance, setNorthSouthDistance] = useState(1)
  const [eastWestDistance, setEastWestDistance] = useState(1)
  const [pin, setPin] = useState<LatLon | null>(null)
  const halves = pin ? hemispheresFor(pin.lat, pin.lon) : null

  return (
    <div className="relative flex min-h-0 flex-1 flex-col bg-[#07141f]">
      <h1 className="sr-only">The Hemispheres</h1>
      <div className="grid min-h-0 flex-1 grid-cols-1 pb-[min(46svh,20rem)] md:grid-cols-2 md:pb-[min(38svh,17rem)]">
        <HemisphereGlobe
          title="Northern and Southern Hemispheres"
          splitKind="north-south"
          split={northSouthSplit}
          distance={northSouthDistance}
          onSplitChange={setNorthSouthSplit}
          onDistanceChange={setNorthSouthDistance}
          pin={pin}
          onPick={setPin}
        />
        <HemisphereGlobe
          title="Eastern and Western Hemispheres"
          splitKind="east-west"
          split={eastWestSplit}
          distance={eastWestDistance}
          onSplitChange={setEastWestSplit}
          onDistanceChange={setEastWestDistance}
          pin={pin}
          onPick={setPin}
        />
      </div>
      <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 md:inset-x-6 md:bottom-3">
        <div className="pointer-events-auto mx-auto flex max-h-[min(42svh,18rem)] w-full max-w-3xl flex-col gap-2 overflow-y-auto rounded-2xl border border-white/15 bg-[#0f172a]/92 px-3 py-2.5 text-white shadow-xl backdrop-blur-md md:gap-3 md:px-4 md:py-3 lg:max-w-4xl">
          <h2 className="font-heading text-xl text-white lg:text-2xl">
            The Hemispheres
          </h2>
          <p className="text-base leading-relaxed text-white/85 lg:text-lg">
            {GLOSSARY.hemisphere} Click a place on either globe to see its two
            halves. Use Split to pull a globe into two pieces, then use the
            Distance slider to set how far apart they are.
          </p>
          {halves ? (
            <p className="text-base leading-relaxed text-white lg:text-lg">
              This place is in the {HEMISPHERE_LABELS[halves[0]!]} and the{" "}
              {HEMISPHERE_LABELS[halves[1]!]}.
            </p>
          ) : (
            <p className="text-base leading-relaxed text-white/70 lg:text-lg">
              Every place on Earth is in two hemispheres: one north or south,
              and one east or west.
            </p>
          )}
          <Button asChild className="cursor-pointer self-start">
            <Link to="/lessons/hemispheres" search={LESSON_DEFAULT_LINK_SEARCH}>
              Open the lesson
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}
