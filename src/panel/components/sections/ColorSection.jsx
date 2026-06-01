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

/* ── Beam-color morph (tuned in tools/color-morph-tuner.html) ──────────────
   Width-driven reflow: each pill's flexGrow animates 0↔1, so CSS redistributes
   sibling widths every frame and nothing overlaps. Duration scales with the
   active-color count so perceived speed stays consistent (bigger size change
   when few colors → longer; smaller change when many → shorter). */
const LAYOUT_SPRING_DUR = 0.514; // seconds, at full scale
const LAYOUT_SPRING_BOUNCE = 0.216;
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
  // objects mid-animation, which would stutter the spring.
  const { enterTransition, exitTransition } = useMemo(() => {
    const grow = { type: "spring", duration: LAYOUT_SPRING_DUR * f, bounce: LAYOUT_SPRING_BOUNCE };
    return {
      enterTransition: {
        flexGrow: grow,
        marginLeft: grow,
        opacity: { duration: 0.32 * f, ease: EASE_OUT },
        scale: { duration: 0.32 * f, ease: EASE_OUT },
      },
      exitTransition: {
        flexGrow: grow,
        marginLeft: grow,
        opacity: { duration: 0.2 * f, ease: EASE_IN },
        scale: { duration: 0.2 * f, ease: EASE_IN },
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
          {/* Gap handled per-item via marginLeft (not flex `gap`) so the
              collapsing pill closes its own gap — no end-of-exit snap. */}
          <div className="flex w-full">
            <AnimatePresence initial={false}>
              {Array.from({ length: count }, (_, i) => (
                <motion.div
                  key={i}
                  className="min-w-0 overflow-hidden"
                  style={{ flexBasis: 0, transformOrigin: "right center" }}
                  initial={{ flexGrow: 0, marginLeft: 0, opacity: 0.6, scale: 0.7 }}
                  animate={{ flexGrow: 1, marginLeft: i === 0 ? 0 : 8, opacity: 1, scale: 1 }}
                  exit={{ flexGrow: 0, marginLeft: 0, opacity: 0, scale: 0.8, transition: exitTransition }}
                  transition={enterTransition}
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
