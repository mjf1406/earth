import { Button } from "@/components/ui/button"
import {
  CONTINENT_MODEL_LABELS,
  CONTINENT_MODEL_ORDER,
  continentsInModel,
  DISPLAYED_CONTINENT_LABELS,
} from "@/lib/earth/continents"
import { OCEAN_IDS, OCEAN_LABELS } from "@/lib/earth/geo-math"
import { CLASSROOM_PROJECTIONS } from "@/lib/earth/projections"
import type { SceneState } from "@/lib/export/scene-state"
import type { ExportCatalogItem } from "@/lib/export/types"

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm">
      <span>{label}</span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  )
}

export function EditorControls({
  item,
  state,
  onChange,
}: {
  item: ExportCatalogItem
  state: SceneState
  onChange: (state: SceneState) => void
}) {
  const patch = (next: Partial<SceneState>) => onChange({ ...state, ...next })
  const showView = item.scene === "globe" || item.scene === "map"
  const showProjection = state.view === "map" && item.topic === "maps"
  const showLines =
    item.topic === "lines" ||
    item.topic === "hemispheres" ||
    item.topic === "latitude-longitude"
  const showContinents = item.topic === "continents"
  const showOceans = item.topic === "oceans"
  const showSplit = item.topic === "hemispheres"

  return (
    <div className="space-y-4">
      {showView ? (
        <fieldset className="space-y-2">
          <p className="text-sm font-medium">View</p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant={state.view === "globe" ? "default" : "outline"}
              onClick={() => patch({ view: "globe" })}
            >
              Globe
            </Button>
            <Button
              type="button"
              size="sm"
              variant={state.view === "map" ? "default" : "outline"}
              onClick={() => patch({ view: "map" })}
            >
              Flat map
            </Button>
          </div>
        </fieldset>
      ) : null}

      {state.view === "globe" ? (
        <div className="grid gap-3">
          <label className="grid gap-1 text-sm">
            Center latitude
            <input
              type="range"
              min={-80}
              max={80}
              value={state.lat}
              onChange={(event) => patch({ lat: Number(event.target.value) })}
            />
          </label>
          <label className="grid gap-1 text-sm">
            Center longitude
            <input
              type="range"
              min={-180}
              max={180}
              value={state.lon}
              onChange={(event) => patch({ lon: Number(event.target.value) })}
            />
          </label>
        </div>
      ) : null}

      {showProjection ? (
        <label className="grid gap-1 text-sm">
          Projection
          <select
            className="h-9 rounded-xl border bg-background px-2"
            value={state.projection}
            onChange={(event) =>
              patch({
                projection: event.target.value as SceneState["projection"],
              })
            }
          >
            <option value="equirectangular">Equirectangular</option>
            {CLASSROOM_PROJECTIONS.map((projection) => (
              <option key={projection.id} value={projection.id}>
                {projection.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      <Toggle
        label="Labels"
        checked={state.labels}
        onChange={(labels) => patch({ labels })}
      />
      <Toggle
        label="Grid"
        checked={state.grid}
        onChange={(grid) => patch({ grid })}
      />

      {showLines ? (
        <div className="space-y-2">
          <Toggle
            label="Equator"
            checked={state.equator}
            onChange={(equator) => patch({ equator })}
          />
          <Toggle
            label="Prime meridian"
            checked={state.primeMeridian}
            onChange={(primeMeridian) => patch({ primeMeridian })}
          />
          <Toggle
            label="Tropics"
            checked={state.tropics}
            onChange={(tropics) => patch({ tropics })}
          />
          <Toggle
            label="Polar circles"
            checked={state.polarCircles}
            onChange={(polarCircles) => patch({ polarCircles })}
          />
          <Toggle
            label="International Date Line"
            checked={state.dateLine}
            onChange={(dateLine) => patch({ dateLine })}
          />
          <Toggle
            label="Latitude lines"
            checked={state.latitudeLines}
            onChange={(latitudeLines) => patch({ latitudeLines })}
          />
          <Toggle
            label="Longitude lines"
            checked={state.longitudeLines}
            onChange={(longitudeLines) => patch({ longitudeLines })}
          />
        </div>
      ) : null}

      {showContinents ? (
        <div className="space-y-3">
          <label className="grid gap-1 text-sm">
            Continent model
            <select
              className="h-9 rounded-xl border bg-background px-2"
              value={state.continentModel}
              onChange={(event) =>
                patch({
                  continentModel: event.target
                    .value as SceneState["continentModel"],
                  highlightContinent: null,
                })
              }
            >
              {CONTINENT_MODEL_ORDER.map((model) => (
                <option key={model} value={model}>
                  {CONTINENT_MODEL_LABELS[model]}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Highlighted continent
            <select
              className="h-9 rounded-xl border bg-background px-2"
              value={state.highlightContinent ?? ""}
              onChange={(event) =>
                patch({
                  highlightContinent:
                    event.target.value === ""
                      ? null
                      : (event.target
                          .value as SceneState["highlightContinent"]),
                  continentFills: true,
                })
              }
            >
              <option value="">All continents</option>
              {continentsInModel(state.continentModel).map((id) => (
                <option key={id} value={id}>
                  {DISPLAYED_CONTINENT_LABELS[id]}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      {showOceans ? (
        <label className="grid gap-1 text-sm">
          Highlighted ocean
          <select
            className="h-9 rounded-xl border bg-background px-2"
            value={state.highlightOcean ?? ""}
            onChange={(event) =>
              patch({
                highlightOcean:
                  event.target.value === ""
                    ? null
                    : (event.target.value as SceneState["highlightOcean"]),
                oceanFills: true,
              })
            }
          >
            <option value="">All oceans</option>
            <option value="world">World Ocean</option>
            {OCEAN_IDS.map((id) => (
              <option key={id} value={id}>
                {OCEAN_LABELS[id]}
              </option>
            ))}
          </select>
        </label>
      ) : null}

      {showSplit ? (
        <label className="grid gap-1 text-sm">
          Split distance
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={state.splitAmount}
            onChange={(event) =>
              patch({
                splitAmount: Number(event.target.value),
                split: state.split ?? "north-south",
              })
            }
          />
        </label>
      ) : null}
    </div>
  )
}
