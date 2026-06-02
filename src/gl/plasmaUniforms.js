// ── PLASMA UNIFORMS ───────────────────────────────────────────────────────────
// Uniform names + per-frame upload for the plasma demo shader.
// Mirrors the warp upload contract used by the shader registry.
// ─────────────────────────────────────────────────────────────────────────────

import { hexToRgb } from "@/panel/lib/color.js";
import { FRAME_SHAPES } from "@/params.js";

export const PLASMA_UNIFORM_NAMES = [
  "u_resolution",
  "u_time",
  "u_plasmaScale",
  "u_plasmaSpeed",
  "u_plasmaWarp",
  "u_plasmaBrightness",
  "u_plasmaColorA",
  "u_plasmaColorB",
  "u_plasmaColorC",
  "u_frameShape",
  "u_frameSoftness",
];

/**
 * @param {WebGL2RenderingContext} gl
 * @param {Record<string, WebGLUniformLocation | null>} u
 * @param {object} params
 * @param {{ canvas: HTMLCanvasElement, timeSec: number }} ctx
 */
export function uploadPlasmaUniforms(gl, u, params, { canvas, timeSec }) {
  gl.uniform2f(u.u_resolution, canvas.width, canvas.height);
  gl.uniform1f(u.u_time, timeSec);
  gl.uniform1f(u.u_plasmaScale, params.plasmaScale ?? 3.2);
  gl.uniform1f(u.u_plasmaSpeed, params.plasmaSpeed ?? 0.5);
  gl.uniform1f(u.u_plasmaWarp, params.plasmaWarp ?? 0.6);
  gl.uniform1f(u.u_plasmaBrightness, params.plasmaBrightness ?? 1.0);

  const set3 = (loc, hex) => {
    if (!loc) return;
    const [r, g, b] = hexToRgb(hex ?? "#000000");
    gl.uniform3f(loc, r, g, b);
  };
  set3(u.u_plasmaColorA, params.plasmaColorA);
  set3(u.u_plasmaColorB, params.plasmaColorB);
  set3(u.u_plasmaColorC, params.plasmaColorC);

  const frameIdx = Math.max(0, FRAME_SHAPES.indexOf(params.frameShape ?? "square"));
  gl.uniform1i(u.u_frameShape, frameIdx);
  gl.uniform1f(u.u_frameSoftness, params.frameSoftness ?? 0);
}
