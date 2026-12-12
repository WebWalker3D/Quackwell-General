/*
 * The contents of this file are subject to the Common Public Attribution License
 * Version 1.0 (the "License"); you may not use this file except in compliance with
 * the License. You may obtain a copy of the License at
 * https://github.com/WebWalker3D/Quackwell-General/blob/main/LICENSE. The License is
 * based on the Mozilla Public License Version 1.1 but Sections 14 and 15 have been
 * added to cover use of software over a computer network and provide for limited
 * attribution for the Original Developer. In addition, Exhibit A has been modified
 * to be consistent with Exhibit B.
 *
 * Software distributed under the License is distributed on an "AS IS" basis,
 * WITHOUT WARRANTY OF ANY KIND, either express or implied. See the License for the
 * specific language governing rights and limitations under the License.
 *
 * The Original Code is Quackwell General.
 * The Initial Developer of the Original Code is Blaine Bouvier. All portions of the
 * code written by Blaine Bouvier are Copyright (c) 2026. All Rights Reserved.
 */
import * as THREE from 'three';

/** Uniforms shared by every patched material; updated once per frame by the view. */
export const fx = {
  uTime: { value: 0 },
  uWind: { value: 1 },
  uNight: { value: 0 },
  skylight: { value: new THREE.Vector2() },
};

type Shader = Parameters<NonNullable<THREE.Material['onBeforeCompile']>>[0];

function patch(mat: THREE.Material, key: string, f: (s: Shader) => void) {
  const prev = mat.onBeforeCompile;
  mat.onBeforeCompile = (s, r) => {
    prev?.call(mat, s, r);
    s.uniforms.uTime = fx.uTime;
    s.uniforms.uWind = fx.uWind;
    s.uniforms.uNight = fx.uNight;
    s.vertexShader = 'uniform float uTime;\nuniform float uWind;\nuniform float uNight;\n' + s.vertexShader;
    s.fragmentShader = 'uniform float uTime;\nuniform float uWind;\nuniform float uNight;\n' + s.fragmentShader;
    f(s);
  };
  const prevKey = mat.customProgramCacheKey?.bind(mat);
  mat.customProgramCacheKey = () => (prevKey ? prevKey() : '') + key;
}

const PROJECT_INSTANCED = /* glsl */ `
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
`;

/**
 * Wind sway for instanced vegetation. `heightAttr`: 'uv' uses uv.y as bend weight
 * (grass blades), 'local' uses local y / height (tree foliage).
 */
export function windSway(mat: THREE.Material, amp: number, mode: 'uv' | 'local', height = 1) {
  patch(mat, `wind:${mode}:${amp}:${height}`, (s) => {
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying float vBend;\nvoid main() {')
      .replace(
        '#include <project_vertex>',
        PROJECT_INSTANCED + /* glsl */ `
  float bend = ${mode === 'uv' ? 'uv.y * uv.y' : `clamp(position.y / ${height.toFixed(2)}, 0.0, 1.0)`};
  vBend = ${mode === 'uv' ? 'uv.y' : 'position.y * 0.5 + 0.5'};
  vec3 ip = mvPosition.xyz;
  float gust = sin(uTime * 0.6 + ip.x * 0.05) * 0.5 + 0.5;
  float w = sin(uTime * 1.9 + ip.x * 0.42 + ip.z * 0.31) * 0.6 + sin(uTime * 3.7 + ip.x * 1.7 + ip.z * 0.9) * 0.25;
  mvPosition.x += w * bend * ${amp.toFixed(3)} * uWind * (0.5 + gust);
  mvPosition.z += w * bend * ${(amp * 0.6).toFixed(3)} * uWind * (0.5 + gust);
  mvPosition = modelViewMatrix * mvPosition;
  gl_Position = projectionMatrix * mvPosition;
`,
      );
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', 'varying float vBend;\nvoid main() {')
      .replace('#include <color_fragment>', `#include <color_fragment>
  diffuseColor.rgb *= mix(vec3(0.36, 0.52, 0.62), vec3(1.26, 1.12, 0.93), vBend);`);
    // Blades use upward normals on both faces. Flipping them on the back
    // makes half of the meadow look like black streaks as the camera turns.
    if (mode === 'uv') s.fragmentShader = s.fragmentShader.replace(
      '#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n  normal *= faceDirection;',
    );
  });
}

/** Soft sunlight through the high glazed roof. World coordinates keep the panes
 * continuous across all floor materials, with no projected texture or extra pass. */
export function skylight(mat: THREE.MeshStandardMaterial) {
  patch(mat, 'skylight', (s) => {
    s.uniforms.uSkyWindow = fx.skylight;
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying vec2 vFloor;\nvoid main() {')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n  vFloor = position.xz;');
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', 'varying vec2 vFloor;\nuniform vec2 uSkyWindow;\nvoid main() {')
      .replace('#include <opaque_fragment>', `
  vec2 offset = vFloor - vec2(22.0, 16.0);
  vec2 bay = vec2(offset.x + offset.y * 0.39, offset.y - offset.x * 0.11);
  bay += vec2(uSkyWindow.x * 0.55, -uSkyWindow.x);
  vec2 edge = abs(fract(bay / vec2(3.35, 5.5) + 0.5) - 0.5);
  vec2 pane = 1.0 - smoothstep(vec2(0.32, 0.38), vec2(0.53), edge);
  float spot = 1.0 - smoothstep(1.0, 11.0, length(offset * vec2(0.88, 1.0)));
  float glass = pane.x * pane.y * (1.0 - smoothstep(6.0, 12.0, abs(bay.x)));
  float sun = uSkyWindow.y * (0.68 * glass + 0.43 * spot);
  // Cooler ceiling bounce in shade, honey-coloured bands in the sun.
  vec3 shade = mix(vec3(1.0), vec3(0.58, 0.69, 0.86), uSkyWindow.y);
  outgoingLight *= shade + sun * vec3(0.82, 0.58, 0.30);
  #include <opaque_fragment>`);
  });
}

/** World-space wainscot, baseboard and darker wall caps for instanced wall slabs. */
export function wallShading(mat: THREE.Material, height: number) {
  patch(mat, `wall:${height}`, (s) => {
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying vec3 vWPos;\nvarying vec3 vWNorm;\nvoid main() {')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
  vec4 wp = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
    wp = instanceMatrix * wp;
  #endif
  wp = modelMatrix * wp;
  vWPos = wp.xyz;
  vec3 wn = objectNormal;
  #ifdef USE_INSTANCING
    wn = mat3( instanceMatrix ) * wn;
  #endif
  vWNorm = normalize( mat3( modelMatrix ) * wn );`,
      );
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', 'varying vec3 vWPos;\nvarying vec3 vWNorm;\nvoid main() {')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
  float y = vWPos.y;
  float cap = step(0.6, vWNorm.y);
  float along = abs(vWNorm.x) > 0.5 ? vWPos.z : vWPos.x;
  vec3 paint = diffuseColor.rgb;
  // Deepen the room's pastel colour for the lower panels and matching trim.
  vec3 trim = paint * paint * paint;
  float panel = abs(fract(along * 2.0) - 0.5);
  vec3 lower = mix(paint, trim, 0.62) * (1.0 - smoothstep(0.40, 0.50, panel) * 0.24);
  vec3 upper = mix(paint, vec3(1.0, 0.99, 0.97), 0.52);
  float fluting = abs(fract(along) - 0.5);
  upper *= 0.82 + 0.18 * smoothstep(0.03, 0.35, 0.5 - fluting);
  upper *= 1.0 - 0.24 * smoothstep(2.05, 2.55, y);
  lower = mix(lower, trim * 0.72, smoothstep(0.26, 0.43, panel));
  upper *= 1.0 - step(0.5, fract(along * 4.0)) * 0.05;
  vec3 c = mix(lower, upper, step(0.93, y));
  // Recess under the rail, a painted band and a narrow highlight on its lip.
  c *= 1.0 - 0.26 * smoothstep(0.68, 0.85, y) * (1.0 - step(0.85, y));
  c = mix(c, trim * 0.44, step(0.82, y) - step(0.96, y));
  c = mix(c, vec3(0.92, 0.61, 0.25), step(0.88, y) - step(0.92, y));
  c = mix(c, vec3(1.0, 0.97, 0.88), step(0.94, y) - step(1.0, y));
  c = mix(c, trim * 0.36, 1.0 - step(0.14, y));
  c *= 0.58 + 0.42 * smoothstep(0.0, 0.55, y);
  c = mix(c, vec3(0.96, 0.68, 0.32), step(2.32, y) - step(2.37, y));
  c = mix(c, trim * 0.41, step(${(height - 0.12).toFixed(2)}, y));
  diffuseColor.rgb = mix(c, mix(vec3(0.14, 0.19, 0.26), trim, 0.32), cap);`,
      );
  });
}

/** Triplanar world-space UVs for a mapped material (brick, plinths). */
export function worldMapped(mat: THREE.MeshStandardMaterial, scale: number) {
  patch(mat, `wmap:${scale}`, (s) => {
    s.vertexShader = s.vertexShader
      .replace('void main() {', 'varying vec3 vWP;\nvarying vec3 vWN;\nvoid main() {')
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
  vec4 wp2 = vec4( transformed, 1.0 );
  #ifdef USE_INSTANCING
    wp2 = instanceMatrix * wp2;
  #endif
  wp2 = modelMatrix * wp2;
  vWP = wp2.xyz;
  vec3 wn2 = objectNormal;
  #ifdef USE_INSTANCING
    wn2 = mat3( instanceMatrix ) * wn2;
  #endif
  vWN = normalize( mat3( modelMatrix ) * wn2 );`,
      );
    const uvExpr = `(abs(vWN.y) > 0.5 ? vWP.xz : (abs(vWN.x) > 0.5 ? vWP.zy : vWP.xy)) / ${scale.toFixed(2)}`;
    s.fragmentShader = s.fragmentShader
      .replace('void main() {', 'varying vec3 vWP;\nvarying vec3 vWN;\nvoid main() {')
      .replace('#include <map_fragment>', `vec4 sampledDiffuseColor = texture2D( map, ${uvExpr} );\n  diffuseColor *= sampledDiffuseColor;`)
      .replace('#include <normal_fragment_maps>', '');
  });
}
