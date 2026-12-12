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
import type { BuildingRect } from '../sim/grid';
import { tex } from './textures';

type Brush = CanvasRenderingContext2D;
const ink = '#123d50', teal = '#087d83', gold = '#edb459', cream = '#fff3cf';
const turn = Math.PI * 2;

function oval(c: Brush, color: string, x: number, y: number, rx: number, ry = rx) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, turn);
  c.fillStyle = color;
  c.fill();
}

function enamel(c: Brush, d: string, color: string, width = 4) {
  const path = new Path2D(d);
  c.lineWidth = width;
  c.strokeStyle = ink;
  c.fillStyle = color;
  c.fill(path);
  c.stroke(path);
}

/** The same original mark goes on the title and the atrium mosaic. Coordinates span ±100. */
export function duckCrest(c: Brush) {
  c.save();
  c.lineJoin = 'round';
  oval(c, ink, 0, 0, 100);
  oval(c, gold, 0, 0, 96);
  oval(c, cream, 0, 0, 92);
  oval(c, teal, 0, 0, 88);
  for (let i = 0; i < 24; i++) {
    c.fillStyle = '#42ada1';
    c.fill(new Path2D('M0 0 L-5 -88 L5 -88 Z'));
    c.rotate(turn / 24);
  }
  // Downy cheeks, a folded cap, and a two-part bill.
  enamel(c, 'M-53 -2 C-53 -66 53 -66 53 -2 C95 75 -95 75 -53 -2Z', '#ffbf29');
  oval(c, '#ffde54', 0, -1, 51, 43);
  enamel(c, 'M-33 -39 L-43 -64 Q0 -88 43 -64 L33 -39 Q0 -49 -33 -39Z', '#fffdf1');
  c.fillStyle = '#ec5246';
  c.fillRect(-4, -70, 8, 21); c.fillRect(-10.5, -63.5, 21, 8);
  for (const s of [-1, 1]) {
    oval(c, ink, s * 25, -7, 6, 9);
    oval(c, '#fff', s * 25 - 1, -10, 2);
    oval(c, '#f78d47', s * 39, 7, 9, 5);
  }
  enamel(c, 'M-22 17 Q0 51 22 17Z', '#dc542e', 3);
  enamel(c, 'M-25 14 Q-15 11 -10 6 Q0 1 10 6 Q15 11 25 14 Q30 25 0 24 Q-30 25 -25 14Z', '#ff8524', 3);
  enamel(c, 'M0 53 Q-44 29 -30 70 Q-18 70 0 59 Q18 70 30 70 Q44 29 0 53Z', '#fa634c');
  oval(c, ink, 0, 55, 10); oval(c, '#ff946e', 0, 54, 6);
  c.restore();
}

function mosaic(c: Brush) {
  c.save();
  c.rotate(-Math.PI / 4);
  c.scale(0.022, 0.022);
  oval(c, teal, 0, 0, 147); oval(c, cream, 0, 0, 144);
  oval(c, gold, 0, 0, 139); oval(c, ink, 0, 0, 135);
  oval(c, '#146d79', 0, 0, 131);
  for (let i = 0; i < 32; i++) {
    c.fillStyle = i % 4 ? '#72c6b3' : gold;
    c.fill(new Path2D('M0 -129 L6 -117 L0 -105 L-6 -117 Z'));
    oval(c, cream, 11.5, -116, 1.9);
    c.rotate(turn / 32);
  }
  oval(c, cream, 0, 0, 104);
  duckCrest(c);
  c.restore();
}

/** A single colour map per site. The normal and roughness maps still tile at full detail. */
export function lobbyMap(b: BuildingRect) {
  const canvas = document.createElement('canvas');
  const px = Math.min(80, Math.floor(2048 / b.w));
  canvas.width = px * b.w;
  canvas.height = px * b.h;
  const c = canvas.getContext('2d')!;
  const tile = tex('corridor');
  const sample = tile.map.image as HTMLCanvasElement;
  const p = c.createPattern(sample, 'repeat')!;
  p.setTransform(new DOMMatrix().scale(tile.scale * px / sample.width));
  c.fillStyle = p;
  c.fillRect(0, 0, canvas.width, canvas.height);
  c.scale(px, px);
  const cx = b.entrance.x + 1 - b.x, cy = Math.floor(b.h / 2) - 1;
  const band = (x: number, y: number, w: number, h: number, r: number, color: string, thickness: number) => {
    c.beginPath(); c.roundRect(x, y, w, h, r);
    c.strokeStyle = color; c.lineWidth = thickness; c.stroke();
  };
  // Recessed brass lines turn the corners of the lobby and run down to the doors.
  for (const inset of [0.6, 4.65]) {
    if (inset > b.h / 4) continue;
    for (const [width, color] of [[0.44, teal], [0.3, '#3faba1'], [0.075, cream]] as const) {
      band(inset, inset, b.w - inset * 2, b.h - inset * 2, 1.8, color, width);
    }
    band(inset + 0.38, inset + 0.38, b.w - 2 * inset - 0.76, b.h - 2 * inset - 0.76, 1.42, gold, 0.055);
  }
  c.translate(cx, cy);
  for (const [width, color] of [[3.6, teal], [3.48, cream], [3.28, gold], [3.14, ink], [2.9, teal], [2.65, '#48b6ae']] as const) {
    c.fillStyle = color;
    c.fillRect(-width / 2, 0, width, b.h);
  }
  for (let y = 4; y < b.h - cy; y++) {
    for (const x of [-1.02, 1.02]) {
      c.save(); c.translate(x, y + 0.35); c.rotate(Math.PI / 4);
      c.fillStyle = cream; c.fillRect(-0.085, -0.085, 0.17, 0.17); c.restore();
    }
  }
  // Fan motifs on either side of the medallion.
  for (const side of [-1, 1]) {
    c.save(); c.scale(side, 1);
    for (let i = -2; i <= 2; i++) {
      c.fillStyle = i === 0 ? gold : '#5ebbb1';
      c.fillRect(2.6, i * 0.28 - 0.07, 2.7 - Math.abs(i) * 0.75, 0.14);
    }
    c.restore();
  }
  mosaic(c);
  // Continue fine joints across the inlaid pieces so they read as part of the floor.
  c.translate(-cx, -cy);
  c.fillStyle = 'rgba(36,62,69,0.12)';
  for (let x = 0; x < b.w; x++) c.fillRect(x, 0, 0.018, b.h);
  for (let y = 0; y < b.h; y++) c.fillRect(0, y, b.w, 0.018);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  map.repeat.set(tile.scale / b.w, tile.scale / b.h);
  map.offset.set(-b.x / b.w, 1 + b.z / b.h);
  return map;
}
