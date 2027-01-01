import { Button } from "@/components/ui/button"
import type {
  AnimationExportSettings,
  AnimationFps,
  AnimationSpeed,
  ExportTheme,
  ExportWidth,
  StillExportSettings,
  StillFormat,
} from "@/lib/export/types"
import { EXPORT_WIDTHS } from "@/lib/export/types"

function ChoiceButtons<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T
  options: Array<{ id: T; label: string }>
  onChange: (value: T) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Button
          key={String(option.id)}
          type="button"
          size="sm"
          variant={value === option.id ? "default" : "outline"}
          onClick={() => onChange(option.id)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  )
}

const WIDTH_OPTIONS = EXPORT_WIDTHS.map((width) => ({
  id: width,
  label:
    width === 1280
      ? "1280×720"
      : width === 1920
        ? "1920×1080"
        : width === 2560
          ? "2560×1440"
          : "3840×2160",
}))

function FieldLabel({ children }: { children: string }) {
  return <p className="text-sm font-medium">{children}</p>
}

function ResolutionField({
  width,
  onChange,
}: {
  width: ExportWidth
  onChange: (width: ExportWidth) => void
}) {
  return (
    <fieldset className="space-y-2">
      <FieldLabel>Output resolution</FieldLabel>
      <ChoiceButtons
        value={width}
        options={WIDTH_OPTIONS}
        onChange={onChange}
      />
    </fieldset>
  )
}

function BackgroundThemeFields({
  background,
  theme,
  noBackgroundNote,
  onBackgroundChange,
  onThemeChange,
}: {
  background: boolean
  theme: ExportTheme
  noBackgroundNote: string
  onBackgroundChange: (background: boolean) => void
  onThemeChange: (theme: ExportTheme) => void
}) {
  return (
    <>
      <fieldset className="space-y-2">
        <FieldLabel>Background</FieldLabel>
        <ChoiceButtons
          value={background ? "bg" : "none"}
          options={[
            { id: "bg", label: "BG" },
            { id: "none", label: "No BG" },
          ]}
          onChange={(value) => onBackgroundChange(value === "bg")}
        />
        {background ? null : (
          <p className="text-sm text-muted-foreground">{noBackgroundNote}</p>
        )}
      </fieldset>
      <fieldset className="space-y-2">
        <FieldLabel>Theme</FieldLabel>
        <ChoiceButtons
          value={theme}
          options={[
            { id: "light", label: "Light" },
            { id: "dark", label: "Dark" },
          ]}
          onChange={onThemeChange}
        />
      </fieldset>
    </>
  )
}

export function StillExportSettingsFields({
  settings,
  onChange,
  formats = ["png", "jpg", "webp"],
}: {
  settings: StillExportSettings
  onChange: (settings: StillExportSettings) => void
  formats?: StillFormat[]
}) {
  return (
    <div className="grid gap-4">
      <fieldset className="space-y-2">
        <FieldLabel>Image format</FieldLabel>
        <ChoiceButtons
          value={settings.format}
          options={formats.map((format) => ({
            id: format,
            label: format.toUpperCase(),
          }))}
          onChange={(format: StillFormat) => onChange({ ...settings, format })}
        />
      </fieldset>
      <BackgroundThemeFields
        background={settings.background}
        theme={settings.theme}
        noBackgroundNote={
          settings.format === "jpg"
            ? "JPG cannot be transparent, so it uses the theme fill"
            : "Transparent PNG or WEBP"
        }
        onBackgroundChange={(background) =>
          onChange({ ...settings, background })
        }
        onThemeChange={(theme) => onChange({ ...settings, theme })}
      />
      <ResolutionField
        width={settings.width}
        onChange={(width) => onChange({ ...settings, width })}
      />
    </div>
  )
}

export function AnimationExportSettingsFields({
  settings,
  onChange,
}: {
  settings: AnimationExportSettings
  onChange: (settings: AnimationExportSettings) => void
}) {
  return (
    <div className="grid gap-4">
      <fieldset className="space-y-2">
        <FieldLabel>Animation format</FieldLabel>
        <ChoiceButtons
          value={settings.format}
          options={[
            { id: "mp4", label: "MP4" },
            { id: "gif", label: "GIF" },
            { id: "webm", label: "WEBM" },
          ]}
          onChange={(format) => onChange({ ...settings, format })}
        />
      </fieldset>
      <BackgroundThemeFields
        background={settings.background}
        theme={settings.theme}
        noBackgroundNote="Video uses the theme fill"
        onBackgroundChange={(background) =>
          onChange({ ...settings, background })
        }
        onThemeChange={(theme) => onChange({ ...settings, theme })}
      />
      <ResolutionField
        width={settings.width}
        onChange={(width) => onChange({ ...settings, width })}
      />
      <fieldset className="space-y-2">
        <FieldLabel>Speed</FieldLabel>
        <ChoiceButtons
          value={settings.speed}
          options={[
            { id: 0.5, label: "0.5x" },
            { id: 1, label: "1x" },
            { id: 2, label: "2x" },
          ]}
          onChange={(speed: AnimationSpeed) => onChange({ ...settings, speed })}
        />
      </fieldset>
      <fieldset className="space-y-2">
        <FieldLabel>Frames per second</FieldLabel>
        <ChoiceButtons
          value={settings.fps}
          options={[
            { id: 12, label: "12" },
            { id: 24, label: "24" },
            { id: 30, label: "30" },
            { id: 60, label: "60" },
          ]}
          onChange={(fps: AnimationFps) => onChange({ ...settings, fps })}
        />
      </fieldset>
    </div>
  )
}
