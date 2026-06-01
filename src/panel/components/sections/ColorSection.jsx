import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { usePanel } from "@/panel/PanelContext";
import { FieldGroup } from "@/panel/components/fields/FieldGroup";
import { ScrubField } from "@/panel/components/fields/ScrubField";
import { ColorPopoverField } from "@/panel/components/fields/ColorPopoverField";
import { FieldLabel } from "@/panel/components/fields/FieldLabel";
import { MAX_BEAM_COLORS, clamp, normalizeHex } from "@/panel/lib/color";
import { SETTING_HINTS } from "@/panel/lib/settingHints";
import { PANEL_SETTING_ROW } from "@/panel/lib/settingLayout";
import { cn } from "@/panel/lib/utils";

const SPRING = { type: "spring", stiffness: 500, damping: 38, mass: 0.8 };

export function ColorSection({ sectionId = "color" }) {
  const { params, notifyChange } = usePanel();

  const count = clamp(
    Math.round(params.beamColorCount ?? 4),
    1,
    MAX_BEAM_COLORS
  );

  const setBeamColor = (index, hex) => {
    if (!params.beamColors) params.beamColors = [];
    params.beamColors[index] = hex;
    notifyChange();
  };

  return (
    <>
      <FieldGroup
        sectionId={sectionId}
        title="Palette"
        hint="Which colors beams draw from."
      >
        <ScrubField
          label="Active colors"
          hint={SETTING_HINTS.activeColors}
          min={1} max={MAX_BEAM_COLORS} step={1}
          value={count}
          onChange={(v) => { params.beamColorCount = v; notifyChange(); }}
        />
        <div className={PANEL_SETTING_ROW}>
          <LayoutGroup id={`beam-colors-${sectionId}`}>
            <motion.div layout transition={SPRING} className="flex w-full gap-2">
              <AnimatePresence initial={false} mode="popLayout">
                {Array.from({ length: count }, (_, i) => (
                  <motion.div
                    key={i}
                    layout
                    className="min-w-0 flex-1"
                    initial={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.5, filter: "blur(4px)" }}
                    transition={SPRING}
                  >
                    <ColorPopoverField
                      pill
                      color={
                        normalizeHex(params.beamColors?.[i] ?? "#ffffff") ??
                        "#ffffff"
                      }
                      onColorChange={(hex) => setBeamColor(i, hex)}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          </LayoutGroup>
        </div>
      </FieldGroup>

      <FieldGroup title="Grade" hint="Overall intensity and glow after compositing.">
        <ScrubField
          label="Brightness"
          hint={SETTING_HINTS.brightness}
          min={0.2} max={2.5} step={0.01}
          value={params.brightness}
          onChange={(v) => { params.brightness = v; }}
        />
        <ScrubField
          label="Core white"
          hint={SETTING_HINTS.coreWhite}
          min={0} max={1} step={0.01}
          value={params.coreWhite}
          onChange={(v) => { params.coreWhite = v; }}
        />
        <ScrubField
          label="Bloom"
          hint={SETTING_HINTS.bloom}
          min={0} max={2} step={0.01}
          value={params.bloomStrength}
          onChange={(v) => { params.bloomStrength = v; }}
        />
        <ScrubField
          label="Exposure"
          hint={SETTING_HINTS.exposure}
          min={0.3} max={2.5} step={0.01}
          value={params.exposure}
          onChange={(v) => { params.exposure = v; }}
        />
        <ScrubField
          label="Vignette"
          hint={SETTING_HINTS.vignette}
          min={0} max={1} step={0.01}
          value={params.vignette}
          onChange={(v) => { params.vignette = v; }}
        />
      </FieldGroup>
    </>
  );
}
