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

/* ── Beam-color morph ──────────────────────────────────────────────────────
   Every pill is a plain IN-FLOW flex item (flexGrow + marginLeft), so it can
   never leave its slot → pills never overlap, on add OR remove. The slot's
   width animates from t=0, so neighbours grow/shrink at the SAME time as the
   pill enters/leaves (no waiting). The tuned visual (scale + blur + fade) rides
   on top; the opacity fade is fast so the pill is invisible before its slot is
   narrower than it is tall (the "vertical capsule" phase is never seen).
   Durations scale with the active-color count (morphScale). */
const LAYOUT_SPRING_DUR = 0.514;
const LAYOUT_SPRING_BOUNCE = 0.216;
const COLLAPSE_DUR = 0.34;   // exit space collapse (tween → settles cleanly at 0)
const VIS_DUR = 0.32;        // enter scale/blur/opacity
const VIS_EXIT_DUR = 0.20;   // exit scale/blur (tuned look)
const FADE_EXIT_DUR = 0.12;  // exit opacity — fast, so it vanishes while wide
const DUR_MIN = 0.7;
const EASE_OUT = [0.2, 0, 0, 1];
const EASE_IN = [0.4, 0, 1, 1];
const EASE_MOVE = [0.4, 0, 0.1, 1];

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
  const { enterTransition, exitTransition } = useMemo(() => {
    const layoutSpring = {
      type: "spring",
      duration: LAYOUT_SPRING_DUR * f,
      bounce: LAYOUT_SPRING_BOUNCE,
    };
    const t = (dur, ease) => ({ duration: dur * f, ease });
    return {
      // Width (flexGrow) opens with the spring; visual is the tuned look.
      enterTransition: {
        flexGrow: layoutSpring,
        marginLeft: layoutSpring,
        opacity: t(VIS_DUR, EASE_OUT),
        scale: t(VIS_DUR, EASE_OUT),
        filter: t(VIS_DUR, EASE_OUT),
      },
      // Collapse with a plain tween (not a bouncy spring) so flexGrow lands
      // exactly on 0 and the element unmounts cleanly. Opacity fades fast so
      // the pill is gone before its slot is narrower than tall (no capsule).
      // In-flow on both add and remove → pills can never overlap.
      exitTransition: {
        flexGrow: t(COLLAPSE_DUR, EASE_MOVE),
        marginLeft: t(COLLAPSE_DUR, EASE_MOVE),
        opacity: t(FADE_EXIT_DUR, EASE_IN),
        scale: t(VIS_EXIT_DUR, EASE_IN),
        filter: t(VIS_EXIT_DUR, EASE_IN),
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
          <div className="flex w-full">
            <AnimatePresence initial={false}>
              {Array.from({ length: count }, (_, i) => (
                <motion.div
                  key={i}
                  className="min-w-0 overflow-hidden"
                  style={{ flexBasis: 0, transformOrigin: "right center" }}
                  initial={{ flexGrow: 0, marginLeft: 0, opacity: 0.8, scale: 0.7, filter: "blur(10px)" }}
                  animate={{ flexGrow: 1, marginLeft: i === 0 ? 0 : 8, opacity: 1, scale: 1, filter: "blur(0px)" }}
                  exit={{ flexGrow: 0, marginLeft: 0, opacity: 0, scale: 0.8, filter: "blur(6px)", transition: exitTransition }}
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
