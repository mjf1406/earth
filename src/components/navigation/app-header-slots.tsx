/* oxlint-disable react-refresh/only-export-components -- slots include hooks + context helpers */
import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"
import { createPortal } from "react-dom"

type HeaderSlotsContextValue = {
  leftMount: HTMLElement | null
  setLeftMount: (el: HTMLElement | null) => void
  leftSlotOccupied: boolean
  claimLeftSlot: () => void
  releaseLeftSlot: () => void
}

const HeaderSlotsContext = createContext<HeaderSlotsContextValue | null>(null)

export function AppHeaderSlotsProvider({ children }: { children: ReactNode }) {
  const [leftMount, setLeftMountState] = useState<HTMLElement | null>(null)
  const [leftClaims, setLeftClaims] = useState(0)

  const setLeftMount = useCallback((el: HTMLElement | null) => {
    setLeftMountState((prev) => (prev === el ? prev : el))
  }, [])

  const claimLeftSlot = useCallback(() => {
    setLeftClaims((count) => count + 1)
  }, [])

  const releaseLeftSlot = useCallback(() => {
    setLeftClaims((count) => Math.max(0, count - 1))
  }, [])

  const value = useMemo(
    () => ({
      leftMount,
      setLeftMount,
      leftSlotOccupied: leftClaims > 0,
      claimLeftSlot,
      releaseLeftSlot,
    }),
    [leftMount, setLeftMount, leftClaims, claimLeftSlot, releaseLeftSlot]
  )

  return (
    <HeaderSlotsContext.Provider value={value}>
      {children}
    </HeaderSlotsContext.Provider>
  )
}

export function useAppHeaderSlots() {
  const ctx = useContext(HeaderSlotsContext)
  if (!ctx) {
    throw new Error(
      "useAppHeaderSlots must be used within AppHeaderSlotsProvider"
    )
  }
  return ctx
}

/** Renders `children` into the app header slot while preserving React context. */
export function HeaderLeftSlotPortal({
  mount,
  children,
}: {
  mount: HTMLElement | null
  children: ReactNode
}) {
  const { claimLeftSlot, releaseLeftSlot } = useAppHeaderSlots()

  useLayoutEffect(() => {
    if (!mount) return
    claimLeftSlot()
    return () => releaseLeftSlot()
  }, [mount, claimLeftSlot, releaseLeftSlot])

  if (!mount) return null
  return createPortal(children, mount)
}
