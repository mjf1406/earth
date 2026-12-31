import { Link } from "@tanstack/react-router"
import { useState } from "react"

import { GlobeCanvas } from "@/components/earth/globe-canvas"
import {
  ConceptExplorerLayout,
  ConceptKeyword,
} from "@/components/lesson/concept-explorer-layout"
import { ReadingKeyword } from "@/components/reading/reading-keyword"
import { MeasurementReading } from "@/components/units/measurement-reading"
import { useUnits } from "@/components/units/units-provider"
import { Button } from "@/components/ui/button"
import { useCountries } from "@/hooks/use-countries"
import {
  continentCountryHighlights,
  continentFacts,
  continentForModel,
  continentSizeOrder,
  CONTINENT_MODEL_LABELS,
  CONTINENT_MODEL_ORDER,
  COUNTRY_RECORD_FILL,
  COUNTRY_RECORD_ROLE_LABELS,
  COUNTRY_RECORD_ROLE_ORDER,
  countryRecordFill,
  DEFAULT_CONTINENT_MODEL,
  DISPLAYED_CONTINENT_LABELS,
  formatContinentArea,
  formatContinentElevation,
  formatContinentPopulation,
  formatCountryArea,
  readContinentArea,
  readContinentElevation,
  readContinentPopulation,
  readCountryArea,
  type ContinentCountryFact,
  type ContinentModelId,
  type CountryRecordRole,
  type DisplayedContinentId,
} from "@/lib/earth/continents"
import { regionAt } from "@/lib/earth/countries"
import { DISPLAYED_CONTINENT_FILL } from "@/lib/earth/earth-style"
import type { LatLon } from "@/lib/earth/geo-math"
import { LESSON_DEFAULT_LINK_SEARCH } from "@/lib/earth/lessons/url-search"
import type { UnitSystem } from "@/lib/units"

const BODY_TEXT =
  "text-base leading-relaxed text-sidebar-foreground/85 lg:text-lg"

const FACT_POPOVER_CLASS =
  "border border-sidebar-border bg-sidebar/95 text-sidebar-foreground backdrop-blur-sm"

function FactReading({ reading, detail }: { reading: string; detail: string }) {
  return (
    <ReadingKeyword
      variant="inline"
      popoverContent={<p className="max-w-xs text-sm leading-snug">{detail}</p>}
      popoverContentProps={{
        side: "bottom",
        align: "start",
        className: FACT_POPOVER_CLASS,
      }}
    >
      {reading}
    </ReadingKeyword>
  )
}

function RoleSwatch({ color }: { color: string }) {
  return (
    <span
      className="inline-block size-2.5 shrink-0 rounded-full align-middle"
      style={{ background: color }}
      aria-hidden
    />
  )
}

function rolesForCountry(
  facts: {
    mostPopulous: ContinentCountryFact | null
    leastPopulous: ContinentCountryFact | null
    largestCountry: ContinentCountryFact | null
    smallestCountry: ContinentCountryFact | null
  },
  role: CountryRecordRole
): CountryRecordRole[] {
  const fact = facts[role]
  if (!fact) return [role]
  return COUNTRY_RECORD_ROLE_ORDER.filter(
    (candidate) => facts[candidate]?.mapName === fact.mapName
  )
}

const CONTINENTS_SIDEBAR_STORAGE_KEY = "earthy.sidebar.left.continents"

function ContinentSizeRow({
  continent,
  model,
  selected,
  units,
  onSelect,
}: {
  continent: DisplayedContinentId
  model: ContinentModelId
  selected: boolean
  units: UnitSystem
  onSelect: (continent: DisplayedContinentId) => void
}) {
  const facts = continentFacts(model, continent)
  if (!facts) return null
  const largest = continentFacts(model, continentSizeOrder(model)[0]!)
  const width = `${(facts.areaMillionKm2 / (largest?.areaMillionKm2 ?? facts.areaMillionKm2)) * 100}%`

  return (
    <button
      type="button"
      className={`flex w-full cursor-pointer flex-col gap-1 rounded-xl border px-2.5 py-2 text-left ${
        selected
          ? "border-sidebar-foreground bg-sidebar-accent"
          : "border-sidebar-border bg-sidebar-accent/40 hover:bg-sidebar-accent"
      }`}
      aria-pressed={selected}
      onClick={() => onSelect(continent)}
    >
      <span className="flex items-center justify-between gap-2 text-sm text-sidebar-foreground">
        <span className="inline-flex items-center gap-2 font-medium">
          <span
            className="size-3 shrink-0 rounded-full"
            style={{ background: DISPLAYED_CONTINENT_FILL[continent] }}
            aria-hidden
          />
          {DISPLAYED_CONTINENT_LABELS[continent]}
        </span>
        <span className="shrink-0 whitespace-nowrap text-sidebar-foreground/80">
          {formatContinentArea(facts.areaMillionKm2, units)}
        </span>
      </span>
      <span className="h-2 overflow-hidden rounded-full bg-sidebar-border/70">
        <span
          className="block h-full rounded-full"
          style={{ width, background: DISPLAYED_CONTINENT_FILL[continent] }}
        />
      </span>
    </button>
  )
}

export function ContinentsExplorer() {
  const { countries, error } = useCountries()
  const { units } = useUnits()
  const [model, setModel] = useState<ContinentModelId>(DEFAULT_CONTINENT_MODEL)
  const [selected, setSelected] = useState<DisplayedContinentId | null>(null)
  const [antarcticaNote, setAntarcticaNote] = useState(false)
  const [focusPoint, setFocusPoint] = useState<LatLon | null>(null)
  const [focusNonce, setFocusNonce] = useState(0)

  const facts = selected ? continentFacts(model, selected) : null
  const sizeOrder = continentSizeOrder(model)
  const countryHighlights =
    facts && countries
      ? continentCountryHighlights(facts, countries, model)
      : []
  const showCombinedLegend = countryHighlights.some(
    (highlight) => highlight.roles.length > 1
  )

  const focusOn = (point: LatLon) => {
    setFocusPoint(point)
    setFocusNonce((nonce) => nonce + 1)
  }

  const selectContinent = (continent: DisplayedContinentId) => {
    setAntarcticaNote(false)
    if (selected === continent) {
      setSelected(null)
      setFocusPoint(null)
      return
    }
    const nextFacts = continentFacts(model, continent)
    setSelected(continent)
    if (nextFacts) focusOn(nextFacts.focus)
  }

  const changeModel = (next: ContinentModelId) => {
    setModel(next)
    setAntarcticaNote(false)
    if (selected && !continentFacts(next, selected)) {
      setSelected(null)
      setFocusPoint(null)
    }
  }

  return (
    <ConceptExplorerLayout
      title="The Continents"
      sidebarStorageKey={CONTINENTS_SIDEBAR_STORAGE_KEY}
      visual={
        error ? (
          <p className="p-6 text-white">{error}</p>
        ) : !countries ? (
          <p className="p-6 text-white">Loading Earth...</p>
        ) : (
          <GlobeCanvas
            canvasCursor="pointer"
            hoverPick
            mode="continents"
            countries={countries}
            continentModel={model}
            showContinentLabels
            highlightContinent={selected}
            highlightCountries={countryHighlights.flatMap((highlight) =>
              highlight.continents.map((continent) => ({
                name: highlight.mapName,
                fill: highlight.fill,
                continent,
              }))
            )}
            markers={
              facts
                ? [
                    {
                      id: `${facts.id}-highest`,
                      label: facts.highestName,
                      lat: facts.highestPoint.lat,
                      lon: facts.highestPoint.lon,
                      pin: true,
                    },
                    {
                      id: `${facts.id}-lowest`,
                      label: facts.lowestName,
                      lat: facts.lowestPoint.lat,
                      lon: facts.lowestPoint.lon,
                      pin: true,
                    },
                    ...countryHighlights.map((highlight) => ({
                      id: `${facts.id}-${highlight.mapName}`,
                      label: highlight.label,
                      lat: highlight.point.lat,
                      lon: highlight.point.lon,
                      pin: true,
                      color: highlight.fill,
                    })),
                  ]
                : []
            }
            focusPoint={focusPoint}
            focusNonce={focusNonce}
            onPick={(point) => {
              const region = regionAt(countries, point)
              if (region.kind !== "continent") return
              const displayed = continentForModel(region.id, model)
              if (!displayed) {
                setSelected(null)
                setFocusPoint(null)
                setAntarcticaNote(true)
                return
              }
              selectContinent(displayed)
            }}
          />
        )
      }
      sidebar={
        <>
          <h2 className="font-heading text-xl text-sidebar-foreground lg:text-2xl">
            The Continents
          </h2>
          <div className="space-y-2">
            <p className={BODY_TEXT}>
              A <ConceptKeyword word="continent" /> is a huge area of land.
              Continents are the largest pieces of land on Earth.
            </p>
            <p className={BODY_TEXT}>
              People group that land in different ways. Some maps name seven
              continents. Other maps join some of those pieces and name six,
              five, or four.
            </p>
            <p className={BODY_TEXT}>
              This page starts with the seven-continent model: Africa,
              Antarctica, Asia, Australia, Europe, North America, and South
              America.
            </p>
          </div>
          <p className={BODY_TEXT}>
            Click land or a name to learn about a continent.
          </p>
          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Continent model"
          >
            {CONTINENT_MODEL_ORDER.map((id) => {
              const pressed = model === id
              return (
                <button
                  key={id}
                  type="button"
                  className={`inline-flex cursor-pointer items-center rounded-full border px-2.5 py-1 text-sm text-sidebar-foreground hover:bg-sidebar-accent ${
                    pressed
                      ? "border-sidebar-foreground bg-sidebar-accent"
                      : "border-sidebar-border bg-sidebar-accent/40"
                  }`}
                  aria-pressed={pressed}
                  onClick={() => changeModel(id)}
                >
                  {CONTINENT_MODEL_LABELS[id]}
                </button>
              )
            })}
          </div>
          <div className="flex flex-col gap-2">
            {sizeOrder.map((continent) => (
              <ContinentSizeRow
                key={continent}
                continent={continent}
                model={model}
                selected={selected === continent}
                units={units}
                onSelect={selectContinent}
              />
            ))}
          </div>
          {facts ? (
            <div className="space-y-2 rounded-xl border border-sidebar-border bg-sidebar-accent/40 px-2.5 py-2">
              <p className="text-base leading-relaxed text-sidebar-foreground lg:text-lg">
                <span className="font-semibold">
                  {DISPLAYED_CONTINENT_LABELS[facts.id]}.{" "}
                </span>
                {facts.description}
              </p>
              <p className={BODY_TEXT}>
                Area:{" "}
                <MeasurementReading
                  reading={formatContinentArea(facts.areaMillionKm2, units)}
                  detail={readContinentArea(facts.areaMillionKm2, units)}
                />
                . Highest point: {facts.highestName},{" "}
                <MeasurementReading
                  reading={formatContinentElevation(
                    facts.highestElevationM,
                    units
                  )}
                  detail={readContinentElevation(
                    facts.highestElevationM,
                    units
                  )}
                />
                . Lowest point: {facts.lowestName},{" "}
                <MeasurementReading
                  reading={formatContinentElevation(
                    facts.lowestElevationM,
                    units
                  )}
                  detail={readContinentElevation(facts.lowestElevationM, units)}
                />
                .
              </p>
              {facts.mostPopulous &&
              facts.leastPopulous &&
              facts.largestCountry &&
              facts.smallestCountry ? (
                <>
                  <p className={BODY_TEXT}>
                    Most populous country:{" "}
                    <RoleSwatch
                      color={countryRecordFill(
                        rolesForCountry(facts, "mostPopulous")
                      )}
                    />{" "}
                    {facts.mostPopulous.name},{" "}
                    <FactReading
                      reading={formatContinentPopulation(
                        facts.mostPopulous.population
                      )}
                      detail={readContinentPopulation(
                        facts.mostPopulous.population
                      )}
                    />
                    . Least populous country:{" "}
                    <RoleSwatch
                      color={countryRecordFill(
                        rolesForCountry(facts, "leastPopulous")
                      )}
                    />{" "}
                    {facts.leastPopulous.name},{" "}
                    <FactReading
                      reading={formatContinentPopulation(
                        facts.leastPopulous.population
                      )}
                      detail={readContinentPopulation(
                        facts.leastPopulous.population
                      )}
                    />
                    . Largest country:{" "}
                    <RoleSwatch
                      color={countryRecordFill(
                        rolesForCountry(facts, "largestCountry")
                      )}
                    />{" "}
                    {facts.largestCountry.name},{" "}
                    <MeasurementReading
                      reading={formatCountryArea(
                        facts.largestCountry.areaKm2,
                        units
                      )}
                      detail={readCountryArea(
                        facts.largestCountry.areaKm2,
                        units
                      )}
                    />
                    . Smallest country:{" "}
                    <RoleSwatch
                      color={countryRecordFill(
                        rolesForCountry(facts, "smallestCountry")
                      )}
                    />{" "}
                    {facts.smallestCountry.name},{" "}
                    <MeasurementReading
                      reading={formatCountryArea(
                        facts.smallestCountry.areaKm2,
                        units
                      )}
                      detail={readCountryArea(
                        facts.smallestCountry.areaKm2,
                        units
                      )}
                    />
                    .
                  </p>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-sidebar-foreground/85">
                    {COUNTRY_RECORD_ROLE_ORDER.map((role) => (
                      <span
                        key={role}
                        className="inline-flex items-center gap-1.5"
                      >
                        <RoleSwatch color={COUNTRY_RECORD_FILL[role]} />
                        {COUNTRY_RECORD_ROLE_LABELS[role]}
                      </span>
                    ))}
                    {showCombinedLegend ? (
                      <span className="inline-flex items-center gap-1.5">
                        <RoleSwatch color={COUNTRY_RECORD_FILL.combined} />
                        two roles
                      </span>
                    ) : null}
                  </div>
                </>
              ) : (
                <p className={BODY_TEXT}>
                  Antarctica has no countries. People visit to study the ice,
                  the weather, and the animals that live nearby.
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="cursor-pointer"
                  onClick={() => focusOn(facts.highestPoint)}
                >
                  Show highest point
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="cursor-pointer"
                  onClick={() => focusOn(facts.lowestPoint)}
                >
                  Show lowest point
                </Button>
              </div>
            </div>
          ) : null}
          {antarcticaNote && model === "five" ? (
            <p className="text-base leading-relaxed text-sidebar-foreground lg:text-lg">
              Antarctica is a continent, but the five-continent model leaves it
              out.
            </p>
          ) : null}
          <Button asChild className="cursor-pointer self-start">
            <Link to="/lessons/continents" search={LESSON_DEFAULT_LINK_SEARCH}>
              Open the lesson
            </Link>
          </Button>
        </>
      }
    />
  )
}
