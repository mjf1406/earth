import { useEarthyPlacement } from "@/hooks/use-earthy-placement"
import { earthyLogoSrc } from "@/lib/earth/earthy-country"
import { cn } from "@/lib/utils"

export function EarthyLogo({ className }: { className?: string }) {
  const placement = useEarthyPlacement()

  return (
    <img
      src={earthyLogoSrc(placement)}
      alt=""
      aria-hidden
      draggable={false}
      className={cn("select-none", className)}
    />
  )
}
