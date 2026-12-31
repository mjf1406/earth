/* oxlint-disable react-refresh/only-export-components */
import * as React from "react"

import {
  defaultUnitSystem,
  isUnitSystem,
  UNITS_STORAGE_KEY,
  type UnitSystem,
} from "@/lib/units"

type UnitsProviderProps = {
  children: React.ReactNode
  storageKey?: string
}

type UnitsProviderState = {
  units: UnitSystem
  setUnits: (units: UnitSystem) => void
}

const UnitsProviderContext = React.createContext<
  UnitsProviderState | undefined
>(undefined)

function browserLocale(): string | undefined {
  if (typeof navigator === "undefined") return undefined
  return navigator.language
}

function readStoredUnits(storageKey: string): UnitSystem | null {
  try {
    const stored = localStorage.getItem(storageKey)
    if (isUnitSystem(stored)) return stored
  } catch {
    return null
  }
  return null
}

export function UnitsProvider({
  children,
  storageKey = UNITS_STORAGE_KEY,
  ...props
}: UnitsProviderProps) {
  const [units, setUnitsState] = React.useState<UnitSystem>(() => {
    return readStoredUnits(storageKey) ?? defaultUnitSystem(browserLocale())
  })

  const setUnits = React.useCallback(
    (nextUnits: UnitSystem) => {
      try {
        localStorage.setItem(storageKey, nextUnits)
      } catch {
        // Keep the in-memory choice even if storage is blocked.
      }
      setUnitsState(nextUnits)
    },
    [storageKey]
  )

  React.useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.storageArea !== localStorage) {
        return
      }

      if (event.key !== storageKey) {
        return
      }

      if (isUnitSystem(event.newValue)) {
        setUnitsState(event.newValue)
        return
      }

      setUnitsState(defaultUnitSystem(browserLocale()))
    }

    window.addEventListener("storage", handleStorageChange)

    return () => {
      window.removeEventListener("storage", handleStorageChange)
    }
  }, [storageKey])

  const value = React.useMemo(
    () => ({
      units,
      setUnits,
    }),
    [units, setUnits]
  )

  return (
    <UnitsProviderContext.Provider {...props} value={value}>
      {children}
    </UnitsProviderContext.Provider>
  )
}

export const useUnits = () => {
  const context = React.useContext(UnitsProviderContext)

  if (context === undefined) {
    throw new Error("useUnits must be used within a UnitsProvider")
  }

  return context
}
