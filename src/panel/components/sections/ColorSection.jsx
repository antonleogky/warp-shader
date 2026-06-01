import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePanel } from "@/panel/PanelContext";
import { FieldGroup } from "@/panel/components/fields/FieldGroup";
import { ScrubField } from "@/panel/components/fields/ScrubField";
import { StepperField } from "@/panel/components/fields/StepperField";
import { ColorPopoverField } from "@/panel/components/fields/ColorPopoverField";
import { FieldLabel } from "@/panel/components/fields/FieldLabel";
import { MAX_BEAM_COLORS, clamp, normalizeHex } from "@/panel/lib/color";
import { SETTING_HINTS } from "@/panel/lib/settingHints";
import { PANEL_SETTING_ROW } from "@/panel/lib/settingLayout";
import { cn } from "@/panel/lib/utils";

/* ── Beam-color morph — exact config from tools/color-morph-tuner.html.
   mode="popLayout": a leaving pill is frozen at full size and shrinks in place
   (scale + blur + fade) while the remaining pills grow into the freed space at
   the SAME time via the `layout` spring. Uniform scale keeps the leaving pill's
   shape. Durations scale with the active-color count (morphScale). */
const LAYOUT_SPRING_DUR = 0.514;
const LAYOUT_SPRING_BOUNCE = 0.216;
const VIS_DUR = 0.32;       // enter opacity/scale/filter
const VIS_EXIT_DUR = 0.20;  // exit opacity/scale/filter
const DUR_MIN = 0.7;
const EASE_OUT = [0.2, 0, 0, 1];
const EASE_IN = [0.4, 0, 1, 1];

function morphScale(count) {
  const n = Math.max(1, Math.min(count, MAX_BEAM_COLORS));
  const m = 1 / n;
  const mMin = 1 / (MAX_BEAM_COLORS - 1);
  const norm = Math.max(0, Math.min(1, (m - mMin) / (1 - mMin)));
  return DUR_MIN + (1 - DUR_MIN) * norm;
}

export function ColorSection({ sectionId = "color" }) {
  const { params, notifyChange } = usePanel();

  const count = clamp(
    Math.round(params.beamColorCount ?? 4),
    1,
    MAX_BEAM_COLORS
  );

  const f = morphScale(count);
  // Memoised so the panel's re-renders don't hand Framer new transition
  // objects mid-animation.
  const { transition, exitTransition } = useMemo(() => {
    const layout = {
      type: "spring",
      duration: LAYOUT_SPRING_DUR * f,
      bounce: LAYOUT_SPRING_BOUNCE,
    };
    const vis = (dur, ease) => ({ duration: dur * f, ease });
    return {
      transition: {
        layout,
        opacity: vis(VIS_DUR, EASE_OUT),
        scale: vis(VIS_DUR, EASE_OUT),
        filter: vis(VIS_DUR, EASE_OUT),
      },
      // Exit keeps its own (faster) easing; the layout spring still drives the
      // simultaneous growth of the remaining pills.
      exitTransition: {
        opacity: vis(VIS_EXIT_DUR, EASE_IN),
        scale: vis(VIS_EXIT_DUR, EASE_IN),
        filter: vis(VIS_EXIT_DUR, EASE_IN),
      },
    };
  }, [f]);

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
        <StepperField
          label="Active colors"
          hint={SETTING_HINTS.activeColors}
          min={1} max={MAX_BEAM_COLORS} step={1}
          value={count}
          onChange={(v) => { params.beamColorCount = v; }}
        />
        <div className={PANEL_SETTING_ROW}>
          <div className="flex w-full gap-2">
            <AnimatePresence initial={false} mode="popLayout">
              {Array.from({ length: count }, (_, i) => (
                <motion.div
                  key={i}
                  layout
                  className="min-w-0 flex-1"
                  style={{ transformOrigin: "right center" }}
                  initial={{ opacity: 0.8, scale: 0.7, filter: "blur(10px)" }}
                  animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ opacity: 0, scale: 0.8, filter: "blur(6px)", transition: exitTransition }}
                  transition={transition}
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
          </div>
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
