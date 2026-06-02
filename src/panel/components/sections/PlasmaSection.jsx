import { usePanel } from "@/panel/PanelContext";
import { FieldGroup } from "@/panel/components/fields/FieldGroup";
import { ScrubField } from "@/panel/components/fields/ScrubField";
import { ColorPopoverField } from "@/panel/components/fields/ColorPopoverField";
import { normalizeHex } from "@/panel/lib/color";
import { PANEL_SETTING_ROW } from "@/panel/lib/settingLayout";

const COLOR_KEYS = ["plasmaColorA", "plasmaColorB", "plasmaColorC"];

export function PlasmaSection({ sectionId = "plasma" }) {
  const { params, notifyChange } = usePanel();

  return (
    <>
      <FieldGroup
        sectionId={sectionId}
        title="Plasma"
        hint="Domain-warped field — scale, motion, and warp amount."
      >
        <ScrubField
          label="Scale"
          min={0.5} max={8} step={0.05}
          value={params.plasmaScale}
          onChange={(v) => { params.plasmaScale = v; }}
        />
        <ScrubField
          label="Speed"
          min={0.05} max={2} step={0.01}
          value={params.plasmaSpeed}
          onChange={(v) => { params.plasmaSpeed = v; }}
        />
        <ScrubField
          label="Warp"
          min={0} max={2} step={0.01}
          value={params.plasmaWarp}
          onChange={(v) => { params.plasmaWarp = v; }}
        />
        <ScrubField
          label="Brightness"
          min={0.2} max={2} step={0.01}
          value={params.plasmaBrightness}
          onChange={(v) => { params.plasmaBrightness = v; }}
        />
      </FieldGroup>

      <FieldGroup title="Gradient" hint="Three colors blended across the field.">
        <div className={PANEL_SETTING_ROW}>
          <div className="flex w-full gap-2">
            {COLOR_KEYS.map((key) => (
              <ColorPopoverField
                key={key}
                pill
                color={normalizeHex(params[key] ?? "#ffffff") ?? "#ffffff"}
                onColorChange={(hex) => { params[key] = hex; notifyChange(); }}
              />
            ))}
          </div>
        </div>
      </FieldGroup>
    </>
  );
}
