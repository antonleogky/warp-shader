import { Square, Squircle, Circle, Hexagon, Star, Triangle } from "lucide-react";
import { usePanel } from "@/panel/PanelContext";
import { FieldGroup } from "@/panel/components/fields/FieldGroup";
import { ScrubField } from "@/panel/components/fields/ScrubField";
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/panel/components/ui/toggle-group";
import { PANEL_SETTING_ROW } from "@/panel/lib/settingLayout";

const SHAPES = [
  { value: "square", label: "Square", Icon: Square },
  { value: "rounded", label: "Rounded", Icon: Squircle },
  { value: "circle", label: "Circle", Icon: Circle },
  { value: "hexagon", label: "Hexagon", Icon: Hexagon },
  { value: "star", label: "Star", Icon: Star },
  { value: "triangle", label: "Triangle", Icon: Triangle },
];

export function FrameSection({ sectionId = "frame" }) {
  const { params, notifyChange } = usePanel();
  const shape = params.frameShape ?? "square";

  return (
    <FieldGroup
      sectionId={sectionId}
      title="Frame"
      hint="Crop the whole artboard to a shape (baked into the export)."
    >
      <div className={PANEL_SETTING_ROW}>
        <ToggleGroup
          type="single"
          value={shape}
          onValueChange={(v) => {
            if (!v) return; // ignore deselect
            params.frameShape = v;
            notifyChange();
          }}
          className="grid w-full grid-cols-3 gap-2"
        >
          {SHAPES.map(({ value, label, Icon }) => (
            <ToggleGroupItem
              key={value}
              value={value}
              aria-label={label}
              className="flex h-14 flex-col gap-1 rounded-[var(--radius-control)]"
            >
              <Icon className="size-5" />
              <span className="type-caption">{label}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>

      <ScrubField
        label="Edge softness"
        min={0} max={1} step={0.01}
        value={params.frameSoftness ?? 0}
        onChange={(v) => { params.frameSoftness = v; }}
      />
    </FieldGroup>
  );
}
