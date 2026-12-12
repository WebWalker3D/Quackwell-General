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
import { expect, it, vi } from 'vitest';
import { GreaterDepth, InstancedMesh, Matrix4, Scene, type MeshBasicMaterial } from 'three';
import { Characters } from '../src/render/characters';
import { World } from '../src/sim/world';

// Exercise the real instance buffers in Node without creating a canvas.
vi.mock('../src/render/textures', () => ({ radialTex: () => null }));

it('packs only visible character parts and keeps silhouettes in sync as people leave', () => {
  const world = new World();
  const doctor = world.state.candidates.find((c) => c.role === 'doctor')!;
  expect(world.cmd({ type: 'hire', candidateId: doctor.id }).ok).toBe(true);
  world.spawnPatient('staticCling');
  world.spawnPatient('frostbiteFever');
  const chars = new Characters(new Scene(), 3);
  const meshes = chars.group.children.filter((m) => m instanceof InstancedMesh);
  const silhouettes = meshes.filter((m) => (m.material as MeshBasicMaterial).depthFunc === GreaterDepth);
  const matrix = new Matrix4();

  function check(expected: number[]) {
    chars.sync(world, 1, 1 / 60, 0);
    expect(silhouettes.map((m) => m.count).sort()).toEqual(expected);
    for (const outline of silhouettes) {
      const source = meshes.find((m) => m !== outline && m.instanceMatrix === outline.instanceMatrix);
      expect(outline.count).toBe(source?.count);
    }
    for (const mesh of meshes) {
      expect(mesh.visible).toBe(mesh.count > 0);
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        expect(matrix.determinant()).toBeGreaterThan(0);
      }
    }
  }

  check([1, 2, 3]); // one coat, two shirts, three heads
  world.state.staff.length = 0;
  check([0, 2, 2]);
  world.state.patients.length = 0;
  check([0, 0, 0]);
});

it('fits paired accessories and painted details in the buffers at full capacity', () => {
  const world = new World();
  const capacity = 4;
  const patients = Array.from({ length: capacity }, () => world.spawnPatient('jellylegs'));
  const chars = new Characters(new Scene(), capacity);
  const meshes = chars.group.children.filter((m) => m instanceof InstancedMesh);
  // Give everyone the same look to exercise the worst case for each accessory.
  for (let look = 0; look < 32; look++) {
    for (const p of patients) p.look = look;
    chars.sync(world, 1, 1 / 60, look);
    for (const mesh of meshes) {
      expect(mesh.count).toBeLessThanOrEqual(mesh.instanceMatrix.count);
      if (mesh.instanceColor) expect(mesh.count).toBeLessThanOrEqual(mesh.instanceColor.count);
    }
  }
  const painted = meshes.filter((m) => m.visible && m.geometry.hasAttribute('color'));
  expect(painted.length).toBeGreaterThan(0);
  for (const m of painted) {
    expect(m.geometry.attributes.color.count).toBe(m.geometry.attributes.position.count);
  }
});
