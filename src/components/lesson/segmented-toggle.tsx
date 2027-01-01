export function SegmentedToggle<T extends string>({
  value,
  onChange,
  label,
  options,
  size = "default",
  disabled = false,
}: {
  value: T
  onChange: (value: T) => void
  label: string
  options: Array<{ value: T; label: string; ariaLabel?: string }>
  size?: "default" | "sm"
  disabled?: boolean
}) {
  const compact = size === "sm"

  return (
    <div
      role="group"
      aria-label={label}
      aria-disabled={disabled}
      className="inline-flex rounded-full border border-sidebar-border bg-sidebar-accent/40 p-0.5"
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            disabled={disabled}
            className={`rounded-full font-medium transition-colors ${
              compact ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm"
            } ${
              selected
                ? "bg-primary text-primary-foreground"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
            } disabled:pointer-events-none disabled:opacity-50`}
            aria-label={option.ariaLabel}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
