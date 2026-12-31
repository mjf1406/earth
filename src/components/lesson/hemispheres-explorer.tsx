import { Link } from "@tanstack/react-router"
import { useId, useState } from "react"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import {
  ConceptExplorerLayout,
  ConceptKeyword,
} from "@/components/lesson/concept-explorer-layout"
import { Button } from "@/components/ui/button"
import {
  HEMISPHERE_LABELS,
  hemispheresFor,
  type LatLon,
} from "@/lib/earth/geo-math"
import type { HemisphereSplit } from "@/lib/earth/globe-geometry"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"
import { cn } from "@/lib/utils"

const BODY_TEXT =
  "text-base leading-relaxed text-sidebar-foreground/85 lg:text-lg"

const HEMISPHERES_SIDEBAR_STORAGE_KEY = "earthy.sidebar.left.hemispheres"

function SplitToggle({
  split,
  onChange,
  label,
}: {
  split: boolean
  onChange: (split: boolean) => void
  label: string
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-full border border-sidebar-border bg-sidebar-accent/40 p-0.5"
    >
      <button
        type="button"
        className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
          split
            ? "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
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
            : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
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
      className="flex w-full flex-col gap-1 text-xs text-sidebar-foreground"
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
        className="h-2 w-full cursor-pointer appearance-none rounded-full bg-sidebar-accent accent-primary"
        onChange={(event) => onDistanceChange(Number(event.target.value))}
      />
    </label>
  )
}

function HemisphereSplitControls({
  label,
  split,
  distance,
  onSplitChange,
  onDistanceChange,
}: {
  label: string
  split: boolean
  distance: number
  onSplitChange: (split: boolean) => void
  onDistanceChange: (distance: number) => void
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-sidebar-border bg-sidebar-accent/40 px-2.5 py-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-sidebar-foreground">
          {label}
        </span>
        <SplitToggle
          split={split}
          onChange={onSplitChange}
          label={`${label} globe view`}
        />
      </div>
      {split ? (
        <SplitDistanceSlider
          title={label}
          distance={distance}
          onDistanceChange={onDistanceChange}
        />
      ) : null}
    </div>
  )
}

function HemisphereGlobe({
  title,
  splitKind,
  split,
  distance,
  pin,
  onPick,
  className,
}: {
  title: string
  splitKind: HemisphereSplit
  split: boolean
  distance: number
  pin: LatLon | null
  onPick: (point: LatLon) => void
  className?: string
}) {
  const northSouth = splitKind === "north-south"

  return (
    <section className={cn("relative min-h-0 min-w-0", className)}>
      <h2 className="pointer-events-none absolute top-3 left-3 z-10 max-w-[min(100%-1.5rem,16rem)] text-sm leading-snug text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] md:text-base">
        {title}
      </h2>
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
    <ConceptExplorerLayout
      title="The Hemispheres"
      sidebarStorageKey={HEMISPHERES_SIDEBAR_STORAGE_KEY}
      visual={
        <div className="@container h-full min-h-0">
          <div className="grid h-full min-h-0 grid-cols-1 grid-rows-2 @[52rem]:grid-cols-2 @[52rem]:grid-rows-1">
            <HemisphereGlobe
              title="Northern and Southern Hemispheres"
              splitKind="north-south"
              split={northSouthSplit}
              distance={northSouthDistance}
              pin={pin}
              onPick={setPin}
              className="border-b border-white/10 @[52rem]:border-r @[52rem]:border-b-0"
            />
            <HemisphereGlobe
              title="Eastern and Western Hemispheres"
              splitKind="east-west"
              split={eastWestSplit}
              distance={eastWestDistance}
              pin={pin}
              onPick={setPin}
            />
          </div>
        </div>
      }
      sidebar={
        <>
          <h2 className="font-heading text-xl text-sidebar-foreground lg:text-2xl">
            The Hemispheres
          </h2>
          <div className="space-y-2">
            <p className={BODY_TEXT}>
              A <ConceptKeyword word="hemisphere" /> is half of a sphere. Earth
              is a sphere, so a hemisphere is half of Earth.
            </p>
            <p className={BODY_TEXT}>
              The <ConceptKeyword word="equator" /> splits Earth into the
              Northern Hemisphere and the Southern Hemisphere. The{" "}
              <ConceptKeyword word="prime meridian" /> and the 180° line split
              Earth into the Eastern Hemisphere and the Western Hemisphere.
            </p>
            <p className={BODY_TEXT}>
              Every place on Earth is in two hemispheres at once: one north or
              south of the equator, and one east or west of the prime meridian.
            </p>
          </div>
          <p className={BODY_TEXT}>
            Click a place on either globe to see its two halves. Use the Whole
            and Split controls below to pull a globe into two pieces, then use
            the Distance slider to set how far apart they are.
          </p>
          <div className="flex flex-col gap-2">
            <HemisphereSplitControls
              label="North & South"
              split={northSouthSplit}
              distance={northSouthDistance}
              onSplitChange={setNorthSouthSplit}
              onDistanceChange={setNorthSouthDistance}
            />
            <HemisphereSplitControls
              label="East & West"
              split={eastWestSplit}
              distance={eastWestDistance}
              onSplitChange={setEastWestSplit}
              onDistanceChange={setEastWestDistance}
            />
          </div>
          {halves ? (
            <p className="text-base leading-relaxed text-sidebar-foreground lg:text-lg">
              This place is in the {HEMISPHERE_LABELS[halves[0]!]} and the{" "}
              {HEMISPHERE_LABELS[halves[1]!]}.
            </p>
          ) : (
            <p className="text-base leading-relaxed text-sidebar-foreground/70 lg:text-lg">
              Every place on Earth is in two hemispheres: one north or south,
              and one east or west.
            </p>
          )}
          <Button asChild className="cursor-pointer self-start">
            <Link to="/lessons/hemispheres" search={LESSON_DEFAULT_LINK_SEARCH}>
              Open the lesson
            </Link>
          </Button>
        </>
      }
    />
  )
}
