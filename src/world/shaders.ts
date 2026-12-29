// GLSL shared by everything in the city.

/** Electric purple, and the deeper violet its glow falls off to. Linear light. */
export const INK = /* glsl */ `
const vec3 VOLT = vec3(.44, .045, 1.);
const vec3 HALO = vec3(.22, .012, .78);
const vec3 HOT = vec3(1., .82, 1.12);
`;

/** Looks up the painted storm in a direction. Its clouds creep outwards from the glow, so the view seems to drift forward. */
export const SKY = /* glsl */ `
uniform sampler2D uSky;
uniform sampler2D uSkyLight;
uniform vec4 uSkyFit;
uniform vec3 uBolt;
uniform float uTime;
const vec2 VANISH = vec2(.63, .575);
const vec3 FLASH = vec3(.40, .14, 1.);
/** Distant towers sink into the dark, not into the glow, so they stand out as silhouettes. */
const float HAZE = .28;

/** Both pictures begin with their top row. */
vec3 storm(vec2 uv, float blur) { return texture2D(uSky, vec2(uv.x, 1. - uv.y), blur).rgb; }
float flare(vec2 uv, float blur) { return dot(texture2D(uSkyLight, vec2(uv.x, 1. - uv.y), blur).rgb, uBolt); }

vec2 skyUv(vec3 r) {
  float y = uSkyFit.w;
  r = vec3(cos(y) * r.x - sin(y) * r.z, r.y, cos(y) * r.z + sin(y) * r.x);
  float c = cos(uSkyFit.z), s = sin(uSkyFit.z);
  vec3 d = vec3(r.x, r.y * c - r.z * s, r.y * s + r.z * c);
  return .5 + .5 * d.xy / (max(-d.z, .05) * uSkyFit.xy);
}

vec3 skyAt(vec2 uv, float blur) {
  vec2 flow = (uv - VANISH) * vec2(.03, .045);
  float a = fract(uTime * .03), b = fract(a + .5), m = abs(2. * a - 1.);
  vec2 p = uv - flow * a, q = uv - flow * b;
  return mix(storm(p, blur), storm(q, blur), m) + FLASH * mix(flare(p, blur), flare(q, blur), m);
}

/** The same storm out of focus, for haze and reflections. */
vec3 skySoft(vec2 uv) {
  return storm(uv, 5.) + FLASH * flare(uv, 3.);
}
`;

/** Hairlines. Distances and widths are in pixels of the screen, so a line is equally thin near and far. */
export const RAZOR = /* glsl */ `
uniform float uRatio;
uniform vec3 uPointer;
/** Lines near the pointer carry more current. */
float charge() {
  vec2 d = (gl_FragCoord.xy - uPointer.xy) / (150. * uRatio);
  return uPointer.z * exp(-dot(d, d));
}
float razor(float d, float w) {
  float h = w * uRatio * .5;
  return 1. - smoothstep(h - .5, h + .75, d);
}
/** Light that spills from a line onto the glass beside it. */
float spill(float d, float reach) {
  return pow(max(0., 1. - d / (reach * uRatio)), 3.);
}
`;

export const HASH = /* glsl */ `
float hash(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`;
