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
   Two layers so the crafted visual is never distorted by the space collapse:
     · OUTER wrapper owns the in-flow space (flexGrow + marginLeft) so pills
       push/pull each other and never overlap. On exit its collapse is delayed
       until the visual has faded, so the pill is full width while visible.
     · INNER wrapper runs the tuned visual exactly as authored — opacity,
       scale and blur with the spring/eases from the tuner.
   Durations scale with the active-color count (morphScale). */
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
  const { spaceEnter, spaceExit, visEnter, visExit } = useMemo(() => {
    const layoutSpring = {
      type: "spring",
      duration: LAYOUT_SPRING_DUR * f,
      bounce: LAYOUT_SPRING_BOUNCE,
    };
    const vd = VIS_DUR * f;
    const xd = VIS_EXIT_DUR * f;
    return {
      spaceEnter: { flexGrow: layoutSpring, marginLeft: layoutSpring },
      // Delay the collapse until the visual has faded → pill stays full width
      // while visible, so its shape never distorts.
      spaceExit: {
        flexGrow: { ...layoutSpring, delay: xd },
        marginLeft: { ...layoutSpring, delay: xd },
      },
      visEnter: {
        opacity: { duration: vd, ease: EASE_OUT },
        scale: { duration: vd, ease: EASE_OUT },
        filter: { duration: vd, ease: EASE_OUT },
      },
      visExit: {
        opacity: { duration: xd, ease: EASE_IN },
        scale: { duration: xd, ease: EASE_IN },
        filter: { duration: xd, ease: EASE_IN },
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
                  style={{ flexBasis: 0 }}
                  initial={{ flexGrow: 0, marginLeft: 0 }}
                  animate={{ flexGrow: 1, marginLeft: i === 0 ? 0 : 8 }}
                  exit={{ flexGrow: 0, marginLeft: 0, transition: spaceExit }}
                  transition={spaceEnter}
                >
                  {/* Tuned visual — exact values from the color-morph tuner */}
                  <motion.div
                    className="w-full"
                    style={{ transformOrigin: "right center" }}
                    initial={{ opacity: 0.8, scale: 0.7, filter: "blur(10px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.8, filter: "blur(6px)", transition: visExit }}
                    transition={visEnter}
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
