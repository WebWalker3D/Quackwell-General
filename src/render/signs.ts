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
import { ROOMS, type RoomType } from '../sim/catalog';

// A shared sheet of enamel signs. Each design fits a 100-unit roundel.
const symbols: Record<RoomType, string> = {
  gp: 'M-9 -27H9V-9H27V9H9V27H-9V9H-27V-9H-9Z',
  pharmacy: 'M-22 22Q-33 11 -22 0L0 -22Q11 -33 22 -22Q33 -11 22 0L0 22Q-11 33 -22 22Z M-10 -10L10 10',
  scan: 'M-24 -7V-23H-8M8 -23H24V-7M24 7V23H8M-8 23H-24V7M-29 0H-12L-7 -9L1 10L8 0H29',
  ward: 'M-27 -19V21M27 21V6Q27 -8 13 -8H0V5H-27M-27 11H26M-9 -6A6 6 0 1 1 -21 -6A6 6 0 1 1 -9 -6',
  ballast: 'M0 14C-27 0 -23 -25 0 -25C23 -25 27 0 0 14ZM0 14Q8 20 0 27',
  grounding: 'M4 -29L-21 4H-3L-9 29L22 -8H4L11 -29Z',
  sauna: 'M-26 9C-25 30 25 30 26 9M-15 6C-28 -9 -8 -11 -16 -22M0 6C-13 -10 8 -11 0 -24M15 6C2 -9 22 -11 15 -22',
  staffRoom: 'M-22 -12H14V4C14 26 -22 26 -22 4ZM14 -8H21C33 -8 31 7 15 7M-25 23H19M-10 -20L-7 -27M2 -20L5 -27',
  training: 'M-30 -7L0 -23L30 -7L0 8ZM-18 0V15Q0 27 18 15V0M28 -5V15',
  research: 'M-11 -25H11M-7 -25V-6L-23 18Q-26 25 -18 25H18Q26 25 23 18L7 -6V-25M-13 5H13',
  psych: 'M0 25C-56 -10 -12 -37 0 -14C12 -37 56 -10 0 25Z',
};
const types = Object.keys(symbols) as RoomType[];
const columns = 4;
const rows = Math.ceil(types.length / columns) + 1;

// Four prints for the long stretches of wall between the windows.
function print(c: CanvasRenderingContext2D, slot: number) {
  c.save();
  c.translate(slot * 100, (rows - 1) * 100);
  c.fillStyle = '#805034'; c.fillRect(0, 0, 100, 100);
  c.fillStyle = '#e4b066'; c.fillRect(4, 4, 92, 92);
  c.fillStyle = '#fff5da'; c.fillRect(7, 7, 86, 86);
  if (slot === 0) {
    c.fillStyle = '#216177'; c.textAlign = 'center';
    ['E', 'F P', 'T O Z', 'L P E D'].forEach((line, i) => {
      c.font = `bold ${28 - i * 5}px sans-serif`;
      c.fillText(line, 50, [34, 55, 71, 85][i]);
    });
  } else if (slot === 1) {
    c.translate(50, 48);
    c.fillStyle = '#ee6751'; c.fill(new Path2D(symbols.psych));
    c.strokeStyle = '#16647b'; c.lineWidth = 4;
    c.stroke(new Path2D('M-35 0H-11L-5 -11L3 11L11 0H35'));
  } else {
    c.fillStyle = slot === 2 ? '#76c9cc' : '#26647d';
    c.fillRect(13, 13, 74, 74);
    c.fillStyle = slot === 2 ? '#ffcd55' : '#fff6d1';
    c.beginPath(); c.arc(59, 37, 14, 0, Math.PI * 2); c.fill();
    c.fillStyle = slot === 2 ? '#148183' : '#68c7ba';
    c.fill(new Path2D('M13 60L33 35L52 57L75 42L87 54V87H13Z'));
    c.fillStyle = '#15445d'; c.fill(new Path2D('M13 53Q50 83 87 55V87H13Z'));
  }
  c.restore();
}

function signSheet() {
  const canvas = document.createElement('canvas');
  canvas.width = 160 * columns; canvas.height = 160 * rows;
  const c = canvas.getContext('2d')!;
  c.lineJoin = c.lineCap = 'round';
  c.scale(1.6, 1.6);
  types.forEach((type, i) => {
    c.save();
    c.translate(50 + 100 * (i % columns), 50 + 100 * Math.floor(i / columns));
    c.fillStyle = '#123648'; c.fillRect(-50, -50, 100, 100);
    const enamel = c.createLinearGradient(0, -40, 0, 40);
    enamel.addColorStop(0, ROOMS[type].accent);
    enamel.addColorStop(1, new THREE.Color(ROOMS[type].accent).multiplyScalar(0.46).getStyle());
    for (const [r, color] of [[47, '#ffc263'], [44, '#fff5ce'], [40, enamel]] as const) {
      c.fillStyle = color; c.beginPath(); c.arc(0, 0, r, 0, 2 * Math.PI); c.fill();
    }
    const glyph = new Path2D(symbols[type]);
    const solid = ['gp', 'grounding', 'psych', 'ballast'].includes(type);
    c.strokeStyle = 'rgba(20,42,57,0.42)'; c.lineWidth = solid ? 6 : 10; c.stroke(glyph);
    c.lineWidth = solid ? 2 : 6; c.strokeStyle = c.fillStyle = '#fffbea';
    if (solid) c.fill(glyph);
    c.stroke(glyph);
    c.restore();
  });
  for (let i = 0; i < columns; i++) print(c, i);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

class Plaques extends THREE.InstancedMesh {
  private tiles: THREE.InstancedBufferAttribute;

  constructor(geo: THREE.BufferGeometry, map: THREE.Texture, capacity: number, light: number) {
    const material = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: light, roughness: 0.46 });
    material.onBeforeCompile = (s) => {
      s.vertexShader = 'attribute vec2 tile;\n' + s.vertexShader.replace('#include <uv_vertex>', `
        #include <uv_vertex>
        vMapUv = (vMapUv * 0.98 + 0.01 + tile) / vec2(${columns}.0, ${rows}.0);
        vEmissiveMapUv = vMapUv;`);
    };
    super(geo, material, capacity);
    this.tiles = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 2), 2);
    geo.setAttribute('tile', this.tiles);
    this.frustumCulled = false;
    this.count = 0;
  }

  place(i: number, matrix: THREE.Matrix4) {
    this.tiles.setXY(this.count, i % columns, rows - 1 - Math.floor(i / columns));
    this.setMatrixAt(this.count++, matrix);
  }

  finish() {
    this.visible = this.count > 0;
    this.instanceMatrix.needsUpdate = this.tiles.needsUpdate = true;
  }
}

export class RoomSigns extends THREE.Group {
  private discs: Plaques;
  private frames: Plaques;
  private facing = new THREE.Quaternion();
  private scaleDisc = new THREE.Vector3(0.85, 0.85, 0.85);
  private transform = new THREE.Matrix4();
  private center = new THREE.Vector3();

  constructor(capacity: number) {
    super();
    const map = signSheet();
    const geo = new THREE.CylinderGeometry(0.55, 0.55, 0.15, 32).rotateX(Math.PI / 2);
    const { position, normal, uv } = geo.attributes;
    for (let i = 0; i < position.count; i++) {
      // Sample a dark navy corner for the rim of each disc.
      const face = Math.abs(normal.getZ(i)) > 0.5;
      uv.setXY(i, face ? 0.5 + position.getX(i) / 1.1 : 0.05, face ? 0.5 + position.getY(i) / 1.1 : 0.05);
    }
    this.discs = new Plaques(geo, map, capacity, 0.36);
    this.frames = new Plaques(new THREE.PlaneGeometry(0.738, 0.93), map, capacity, 0.1);
    this.frames.receiveShadow = true;
    this.add(this.discs, this.frames);
  }

  begin(yaw: number, wallsMoved: boolean) {
    this.discs.count = 0;
    if (wallsMoved) this.frames.count = 0;
    this.facing.setFromEuler(new THREE.Euler(-0.48, yaw, 0, 'YXZ'));
  }

  addSign(type: RoomType, x: number, y: number, z: number) {
    this.discs.place(types.indexOf(type), this.transform.compose(this.center.set(x, y, z), this.facing, this.scaleDisc));
  }

  addPrint(slot: number, x: number, z: number, yaw: number) {
    this.frames.place((rows - 1) * columns + slot, this.transform.makeRotationY(yaw).setPosition(x, 1.65, z));
  }

  finish(wallsMoved: boolean) {
    this.discs.finish();
    if (wallsMoved) this.frames.finish();
  }
}

/** Cyan glass with a leaded fanlight, two reflected streaks and a cream sash. */
export function windowGlass() {
  const canvas = document.createElement('canvas');
  canvas.width = 128; canvas.height = 192;
  const c = canvas.getContext('2d')!;
  const sky = c.createLinearGradient(0, 10, 0, 190);
  sky.addColorStop(0, '#3686a9'); sky.addColorStop(1, '#affdf4');
  c.fillStyle = sky; c.fillRect(0, 0, 128, 192);
  c.fillStyle = '#ffffff77';
  c.fill(new Path2D('M0 129L80 54H108L0 159Z M0 176L124 55H134L0 188Z'));
  c.fillStyle = '#227a85'; c.fillRect(0, 0, 128, 56);
  c.fillStyle = '#71cad0'; c.beginPath(); c.ellipse(64, 56, 56, 49, 0, Math.PI, 2 * Math.PI); c.fill();
  c.strokeStyle = '#ffe299'; c.lineWidth = 5;
  c.stroke(new Path2D('M20 21L64 56L108 21 M64 56V6'));
  c.strokeStyle = '#fff4cf'; c.lineWidth = 9;
  c.strokeRect(3, 3, 122, 186); c.fillStyle = '#fff4cf'; c.fillRect(0, 52, 128, 9);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: '#ffffff', emissiveIntensity: 0.4, transparent: true, opacity: 0.86, roughness: 0.24, depthWrite: false, side: THREE.DoubleSide });
}
