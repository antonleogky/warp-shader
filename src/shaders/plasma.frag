#version 300 es
precision highp float;

// ── PLASMA ─────────────────────────────────────────────────────────────────
// A second demo shader to exercise the shader selector. Domain-warped plasma
// field, three-color gradient, seamless loop (period = 1 / u_plasmaSpeed).
// Uniforms uploaded in src/gl/plasmaUniforms.js.
// ─────────────────────────────────────────────────────────────────────────────

uniform vec2  u_resolution;
uniform float u_time;

uniform float u_plasmaScale;
uniform float u_plasmaSpeed;
uniform float u_plasmaWarp;
uniform float u_plasmaBrightness;
uniform vec3  u_plasmaColorA;
uniform vec3  u_plasmaColorB;
uniform vec3  u_plasmaColorC;

// Frame (shared with warp) — see FRAME_SHAPES in src/params.js
uniform int   u_frameShape;
uniform float u_frameSoftness;

out vec4 outColor;

#define TAU 6.28318530718

// ── FRAME SDFs (kept in sync with warp.frag) ────────────────────────────────
float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float sdHexagon(vec2 p, float r) {
  const vec3 k = vec3(-0.866025404, 0.5, 0.577350269);
  p = abs(p);
  p -= 2.0 * min(dot(k.xy, p), 0.0) * k.xy;
  p -= vec2(clamp(p.x, -k.z * r, k.z * r), r);
  return length(p) * sign(p.y);
}
float sdEquilateralTriangle(vec2 p, float r) {
  const float k = 1.732050808;
  p.x = abs(p.x) - r;
  p.y = p.y + r / k;
  if (p.x + k * p.y > 0.0) p = vec2(p.x - k * p.y, -k * p.x - p.y) / 2.0;
  p.x -= clamp(p.x, -2.0 * r, 0.0);
  return -length(p) * sign(p.y);
}
float sdStar5(vec2 p, float r, float rf) {
  const vec2 k1 = vec2(0.809016994, -0.587785252);
  const vec2 k2 = vec2(-k1.x, k1.y);
  p.x = abs(p.x);
  p -= 2.0 * max(dot(k1, p), 0.0) * k1;
  p -= 2.0 * max(dot(k2, p), 0.0) * k2;
  p.x = abs(p.x);
  p.y -= r;
  vec2 ba = rf * vec2(-k1.y, k1.x) - vec2(0.0, 1.0);
  float h = clamp(dot(p, ba) / dot(ba, ba), 0.0, r);
  return length(p - ba * h) * sign(p.y * ba.x - p.x * ba.y);
}
float frameMaskValue(vec2 uv) {
  if (u_frameShape == 0) return 1.0;
  float d;
  if (u_frameShape == 1)      d = length(uv) - 0.5;
  else if (u_frameShape == 2) d = sdRoundBox(uv, vec2(0.5), 0.18);
  else if (u_frameShape == 3) d = sdHexagon(uv.yx, 0.5);
  else if (u_frameShape == 4) d = sdStar5(vec2(uv.x, -uv.y) * 1.9, 0.95, 0.42);
  else                        d = sdEquilateralTriangle(vec2(uv.x, -uv.y) * 1.7, 0.9);
  float edge = mix(0.0015, 0.12, clamp(u_frameSoftness, 0.0, 1.0));
  return smoothstep(edge, -edge, d);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.x;

  // Seamless loop: phase wraps every 1 / u_plasmaSpeed seconds.
  float phase = u_time * u_plasmaSpeed * TAU;
  vec2 cs = vec2(cos(phase), sin(phase));

  vec2 p = uv * u_plasmaScale;

  // Domain warp driven by the looping phase.
  vec2 w = vec2(
    sin(p.y * 1.7 + cs.x * 1.3),
    cos(p.x * 1.9 + cs.y * 1.1)
  );
  p += u_plasmaWarp * w;

  float v = 0.0;
  v += sin(p.x + cs.x);
  v += sin(p.y + cs.y);
  v += sin((p.x + p.y) * 0.7 + cs.x * 0.6);
  v += sin(length(p) * 1.2 - cs.y);
  v = v * 0.25 + 0.5; // → ~[0,1]

  // Three-color gradient across the field.
  vec3 col = mix(u_plasmaColorA, u_plasmaColorB, smoothstep(0.0, 0.6, v));
  col = mix(col, u_plasmaColorC, smoothstep(0.5, 1.0, v));
  col *= u_plasmaBrightness;

  float mask = frameMaskValue(uv);
  col *= mask;
  outColor = vec4(col, mask);
}
