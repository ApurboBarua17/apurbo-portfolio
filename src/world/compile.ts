import * as THREE from 'three';

type Program = { program?: WebGLProgram; isReady(): boolean };

/**
 * Hands a mesh's program to the graphics card, which compiles it in the background, several at a time.
 * Answers in the end whether it works. A program depends on where it draws to, so `target` has to be the real kind of place.
 */
export async function compile(renderer: THREE.WebGLRenderer, mesh: THREE.Mesh, camera: THREE.Camera, target: THREE.WebGLRenderTarget | null) {
  renderer.setRenderTarget(target);
  renderer.compile(mesh, camera);
  renderer.setRenderTarget(null);
  const { currentProgram: made } = renderer.properties.get(mesh.material) as { currentProgram: Program };
  // Some browsers cannot tell whether a program is ready. There the question below waits for the answer, so it comes last.
  do await new Promise((next) => setTimeout(next, 8));
  while (made.program && !made.isReady());
  const gl = renderer.getContext();
  return !!made.program && gl.getProgramParameter(made.program, gl.LINK_STATUS) === true;
}
