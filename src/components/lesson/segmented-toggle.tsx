export function SegmentedToggle<T extends string>({
  value,
  onChange,
  label,
  options,
}: {
  value: T
  onChange: (value: T) => void
  label: string
  options: Array<{ value: T; label: string }>
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex rounded-full border border-sidebar-border bg-sidebar-accent/40 p-0.5"
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            className={`rounded-full px-3 py-1 text-sm font-medium transition-colors ${
              selected
                ? "bg-primary text-primary-foreground"
                : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground"
            }`}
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
