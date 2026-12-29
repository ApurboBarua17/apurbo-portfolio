// GLSL shared by the sky, the bricks and the clouds.

/** Looks up the painted sky in a direction. The clouds creep outwards from the glow, so the view seems to drift forward. */
export const SKY = /* glsl */ `
uniform sampler2D uSky;
uniform sampler2D uSkyLight;
uniform vec4 uSkyFit;
uniform vec3 uBolt;
uniform float uTime;
const vec2 VANISH = vec2(.63, .575);

vec2 skyUv(vec3 r) {
  float y = uSkyFit.w;
  r = vec3(cos(y) * r.x - sin(y) * r.z, r.y, cos(y) * r.z + sin(y) * r.x);
  float c = cos(uSkyFit.z), s = sin(uSkyFit.z);
  vec3 d = vec3(r.x, r.y * c - r.z * s, r.y * s + r.z * c);
  return .5 + .5 * d.xy / (-d.z * uSkyFit.xy);
}

vec3 skyAt(vec2 uv, float blur) {
  vec2 flow = (uv - VANISH) * vec2(.03, .045);
  float a = fract(uTime * .03), b = fract(a + .5), m = abs(2. * a - 1.);
  vec2 p = uv - flow * a, q = uv - flow * b;
  vec3 c = mix(texture2D(uSky, p, blur).rgb, texture2D(uSky, q, blur).rgb, m);
  vec3 l = mix(texture2D(uSkyLight, p, blur).rgb, texture2D(uSkyLight, q, blur).rgb, m);
  return c + vec3(.80, .72, 1.) * dot(l, uBolt);
}

/** The same sky out of focus, for haze. */
vec3 skySoft(vec2 uv) {
  return texture2D(uSky, uv, 4.5).rgb + vec3(.80, .72, 1.) * dot(texture2D(uSkyLight, uv, 3.).rgb, uBolt);
}
`;

export const HASH = /* glsl */ `
float hash(float n) { return fract(sin(n * 91.3458) * 47453.5453); }
`;
