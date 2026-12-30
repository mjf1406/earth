import { useEffect, useId, useRef, useState } from "react"

import { earthyCountryList } from "@/lib/earth/earthy-data"
import {
  type EarthyPlacement,
  resolveEarthyPlacement,
  saveEarthyCountry,
} from "@/lib/earth/earthy-country"
import {
  EARTHY_VIEW_BOX,
  EARTHY_VIEW_CENTERS,
  pinPos,
} from "@/lib/earth/earthy-pin"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { cn } from "@/lib/utils"

const MIN_PIN_PX = 64

export function EarthyMascot({ className }: { className?: string }) {
  const labelId = useId()
  const shellRef = useRef<HTMLDivElement>(null)
  const [placement, setPlacement] = useState<EarthyPlacement>(() =>
    resolveEarthyPlacement()
  )
  const [showPin, setShowPin] = useState(true)

  useEffect(() => {
    const node = shellRef.current
    if (!node) return

    const update = () => {
      const width = node.getBoundingClientRect().width
      setShowPin(width >= MIN_PIN_PX)
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const view =
    placement.kind === "country" ? placement.country.view : placement.view
  const pin =
    placement.kind === "country"
      ? pinPos(
          placement.country.lon,
          placement.country.lat,
          EARTHY_VIEW_CENTERS[placement.country.view]
        )
      : null
  const pinVisible = Boolean(showPin && pin?.visible)
  const selectedCountry =
    placement.kind === "country"
      ? (earthyCountryList.find((row) => row.code === placement.code) ?? null)
      : null

  return (
    <div
      className={cn(
        "flex w-full max-w-md flex-col items-center gap-4 text-center",
        className
      )}
    >
      <div
        ref={shellRef}
        className="relative aspect-square w-full max-w-[220px] sm:max-w-[240px]"
      >
        <img
          src={`/earthy/earthy-${view}.svg`}
          alt=""
          draggable={false}
          className="size-full select-none"
        />
        {pinVisible && pin ? (
          <svg
            className="pointer-events-none absolute inset-0 size-full overflow-visible"
            viewBox={EARTHY_VIEW_BOX}
            aria-hidden
          >
            <g id="pin" transform={`translate(${pin.x} ${pin.y})`}>
              <path d="M0 0L-10.4-18A12 12 0 1 1 10.4-18Z" fill="#f2644b" />
              <circle cy="-24" r="4.5" fill="#fff" />
            </g>
          </svg>
        ) : null}
      </div>

      <div className="w-full max-w-sm space-y-1.5">
        <label
          id={labelId}
          htmlFor={`${labelId}-select`}
          className="text-sm font-medium text-foreground"
        >
          You are here
        </label>
        <Combobox
          items={earthyCountryList}
          itemToStringLabel={(country) => country.name}
          itemToStringValue={(country) => country.code}
          value={selectedCountry}
          onValueChange={(country) => {
            if (!country) return
            saveEarthyCountry(country.code)
            setPlacement({
              kind: "country",
              code: country.code,
              country: {
                name: country.name,
                lon: country.lon,
                lat: country.lat,
                view: country.view,
              },
            })
          }}
          autoHighlight
        >
          <ComboboxInput
            id={`${labelId}-select`}
            placeholder={
              placement.kind === "fallback"
                ? "Pick your country"
                : "Search countries..."
            }
            className="w-full"
          />
          <ComboboxContent>
            <ComboboxEmpty>No countries found.</ComboboxEmpty>
            <ComboboxList>
              {(country) => (
                <ComboboxItem key={country.code} value={country}>
                  {country.name}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
        <p className="text-xs text-muted-foreground">
          {placement.kind === "country"
            ? `Earthy says hello from ${placement.country.name}.`
            : "We could not guess your country from the clock on this device."}
        </p>
      </div>
    </div>
  )
}
