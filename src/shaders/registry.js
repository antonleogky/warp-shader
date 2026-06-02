// ── SHADER REGISTRY ───────────────────────────────────────────────────────────
// Single source of truth for the shaders the prototype can run. The GL layer
// (src/main.js) reads { frag, uniformNames, upload }; the panel reads
// { id, label, sections, art }.
//
// To add a shader:
//   1. Write src/shaders/<name>.frag and import it ?raw below.
//   2. Add its uniform names + an upload(gl, uniforms, params, ctx) fn
//      (see src/gl/plasmaUniforms.js for the contract).
//   3. Add its params to DEFAULT_PARAMS in src/params.js.
//   4. Add a panel Section component and list it in `sections` here.
// ─────────────────────────────────────────────────────────────────────────────

import warpFrag from "./warp.frag?raw";
import plasmaFrag from "./plasma.frag?raw";

import {
  UNIFORM_NAMES as WARP_UNIFORM_NAMES,
  uploadUniforms,
} from "@/gl/uniforms.js";
import {
  PLASMA_UNIFORM_NAMES,
  uploadPlasmaUniforms,
} from "@/gl/plasmaUniforms.js";

import { BackgroundSection } from "@/panel/components/sections/BackgroundSection";
import { ColorSection } from "@/panel/components/sections/ColorSection";
import { MotionSection } from "@/panel/components/sections/MotionSection";
import { ShapeSection } from "@/panel/components/sections/ShapeSection";
import { FrameSection } from "@/panel/components/sections/FrameSection";
import { PlasmaSection } from "@/panel/components/sections/PlasmaSection";
import { SECTION_ART_MAP } from "@/panel/components/SectionArt";

const A = SECTION_ART_MAP;

export const SHADERS = [
  {
    id: "warp",
    label: "Warp beams",
    frag: warpFrag,
    uniformNames: WARP_UNIFORM_NAMES,
    // Standard upload contract: (gl, uniforms, params, ctx)
    upload: (gl, uniforms, params, ctx) =>
      uploadUniforms(
        gl,
        uniforms,
        ctx.program,
        params,
        ctx.canvas,
        ctx.timeSec,
        ctx.bgTexture,
        ctx.bgImageReady
      ),
    sections: [
      { id: "background", label: "Bg", Panel: BackgroundSection, art: A.background },
      { id: "color", label: "Color", Panel: ColorSection, art: A.color },
      { id: "motion", label: "Motion", Panel: MotionSection, art: A.motion },
      { id: "shape", label: "Shape", Panel: ShapeSection, art: A.shape },
      { id: "frame", label: "Frame", Panel: FrameSection, art: A.frame },
    ],
  },
  {
    id: "plasma",
    label: "Plasma",
    frag: plasmaFrag,
    uniformNames: PLASMA_UNIFORM_NAMES,
    upload: (gl, uniforms, params, ctx) =>
      uploadPlasmaUniforms(gl, uniforms, params, ctx),
    sections: [
      { id: "plasma", label: "Plasma", Panel: PlasmaSection, art: A.plasma },
      { id: "frame", label: "Frame", Panel: FrameSection, art: A.frame },
    ],
  },
];

export const SHADER_MAP = Object.fromEntries(SHADERS.map((s) => [s.id, s]));

/** Lightweight list for the panel selector. */
export const SHADER_LIST = SHADERS.map(({ id, label }) => ({ id, label }));

export function getShader(id) {
  return SHADER_MAP[id] || SHADERS[0];
}
