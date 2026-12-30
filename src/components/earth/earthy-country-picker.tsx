import { useId } from "react"

import { useEarthyPlacement } from "@/hooks/use-earthy-placement"
import { earthyCountryList } from "@/lib/earth/earthy-data"
import { saveEarthyCountry } from "@/lib/earth/earthy-country"
import { earthyPlacementNote } from "@/lib/earth/earthy-greeting"
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { cn } from "@/lib/utils"

export function EarthyCountryPicker({ className }: { className?: string }) {
  const labelId = useId()
  const placement = useEarthyPlacement()
  const selectedCountry =
    placement.kind === "country"
      ? (earthyCountryList.find((row) => row.code === placement.code) ?? null)
      : null

  return (
    <div className={cn("w-full space-y-1.5 text-center", className)}>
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
      <p className="text-xs leading-relaxed text-foreground/80">
        {earthyPlacementNote(placement)}
      </p>
    </div>
  )
}
