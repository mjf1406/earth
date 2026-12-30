import { cn } from "@/lib/utils"

export function MapPlaceholder({
  className,
  label,
}: {
  className?: string
  label?: string
}) {
  return (
    <div
      className={cn("bg-[#07141f]", className)}
      aria-hidden={label ? undefined : true}
      aria-label={label}
      role={label ? "img" : undefined}
    />
  )
}
