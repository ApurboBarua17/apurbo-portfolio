import * as THREE from 'three';

export const GROUPS = 8;

/** Values every shader in the city can read. */
export const createUniforms = () => ({
  uTime: { value: 0 },
  /** Light of a lightning flash: at the right, above the middle and at the left of the painting. */
  uBolt: { value: new THREE.Vector3() },
  uFlash: { value: 0 },
  uSky: { value: null as THREE.Texture | null },
  uSkyLight: { value: null as THREE.Texture | null },
  /** How the storm was painted: half width and half height as tangents, pitch and yaw in radians. */
  uSkyFit: { value: new THREE.Vector4(0.7813, 0.4243, 0.0698, 0.192) },
  /** How bright the painted storm is. Phones see only the brightest part of it. */
  uSkyGain: { value: 1 },
  /** Where haze begins, and how thick it is. */
  uFar: { value: new THREE.Vector2(96, 190) },
  /** Pixels in the picture, and pixels per CSS pixel. */
  uScreen: { value: new THREE.Vector2(1, 1) },
  uRatio: { value: 1 },
  /** The pointer in pixels, and how strongly it charges the lines around it. */
  uPointer: { value: new THREE.Vector3() },
  /** Offset and brightness for each item on the page. */
  uGroup: { value: Array.from({ length: GROUPS }, () => new THREE.Vector4(0, 0, 0, 1)) },
});

export type WorldUniforms = ReturnType<typeof createUniforms> & Record<string, THREE.IUniform>;
