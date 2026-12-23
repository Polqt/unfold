import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Finish } from './finishes';

/** Tags a mesh with a finish other than its component's own. */
export type PartMesh = THREE.Mesh<THREE.BufferGeometry, THREE.Material>;

/**
 * What an exhibit's geometry module exports. `parts` maps every component id to an object in that
 * component's frame. The engine supplies materials, edges, hierarchy, explosion and picking.
 */
export interface ExhibitModel {
  parts: Record<string, THREE.Object3D>;
  motion?: {
    /** Component ids kept solid while running; the others fade to outlines. */
    show: string[];
    /** Camera frame for motion mode, in root coordinates. */
    frame: THREE.Box3;
    /** Helpers visible only in this mode: arrows, paper, ink. */
    extras: THREE.Object3D;
    /** Show the section cut while running. */
    cutaway?: boolean;
    /** Stand the object up, so +X points at the ceiling. */
    upright?: boolean;
    /** `phase` accumulates with the speed control, in seconds. Returns a one-line caption. */
    tick(phase: number, parts: Record<string, THREE.Object3D>): string;
  };
}

const raw = new THREE.MeshBasicMaterial();

export function mesh(geometry: THREE.BufferGeometry, finish?: Finish): PartMesh {
  const m = new THREE.Mesh<THREE.BufferGeometry, THREE.Material>(geometry, raw);
  if (finish) m.userData.finish = finish;
  return m;
}

export function group(...children: THREE.Object3D[]) {
  const g = new THREE.Group();
  if (children.length) g.add(...children);
  return g;
}

export function at<T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T {
  o.position.set(x, y, z);
  return o;
}

/** Extra displacement when exploded, on top of the component's own: lets paired parts separate. */
export function spread<T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T {
  o.userData.spread = new THREE.Vector3(x, y, z);
  return o;
}

export function box(x: number, y: number, z: number, finish?: Finish) {
  return mesh(new THREE.BoxGeometry(x, y, z), finish);
}

/** A closed profile of [axial, radius] points turned about the X axis. */
export function turned(profile: [number, number][], finish?: Finish, segments = 64) {
  // The lathe expects the outer surface to run towards +X; flip profiles drawn the other way.
  const area = profile.reduce((sum, [x, r], i) => {
    const [nx, nr] = profile[(i + 1) % profile.length];
    return sum + x * nr - nx * r;
  }, 0);
  const ordered = area > 0 ? [...profile].reverse() : profile;
  const points = [...ordered, ordered[0]].map(([x, r]) => new THREE.Vector2(Math.max(r, 0), x));
  // Split vertices so flat faces and hard shoulders shade crisply.
  const split = points.slice(1).flatMap((p, i) => [points[i], p]);
  const g = new THREE.LatheGeometry(split, segments);
  g.rotateZ(-Math.PI / 2);
  // Per-segment normals, computed from the profile rather than averaged across corners.
  const n = g.getAttribute('normal');
  const rows = split.length;
  for (let s = 0; s <= segments; s++) {
    const phi = (s / segments) * Math.PI * 2;
    for (let i = 0; i < rows; i += 2) {
      const dr = split[i + 1].x - split[i].x;
      const dx = split[i + 1].y - split[i].y;
      const l = Math.hypot(dr, dx) || 1;
      const nr = dx / l;
      const nx = -dr / l;
      for (const k of [i, i + 1]) {
        n.setXYZ(s * rows + k, nx, -Math.sin(phi) * nr, Math.cos(phi) * nr);
      }
    }
  }
  return mesh(g, finish);
}

/** A solid tube along X from x0 to x1. */
export function tube(x0: number, x1: number, outer: number, inner: number, finish?: Finish, segments = 64) {
  return turned(
    [
      [x0, inner],
      [x1, inner],
      [x1, outer],
      [x0, outer],
    ],
    finish,
    segments,
  );
}

/** A flat outline in the YZ plane, extruded along X from x0 to x1. */
export function extruded(shape: THREE.Shape, x0: number, x1: number, finish?: Finish, curveSegments = 24) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: x1 - x0, bevelEnabled: false, curveSegments });
  // Shape (x, y) lands at (z = -x, y); a positive rotation about X advances the shape angle.
  g.rotateY(Math.PI / 2);
  g.translate(x0, 0, 0);
  return mesh(g, finish);
}

/** An annular sector, for magnets, commutator bars and pole shoes. */
export function sector(outer: number, inner: number, from: number, to: number) {
  const s = new THREE.Shape();
  s.absarc(0, 0, outer, from, to, false);
  s.absarc(0, 0, inner, to, from, true);
  s.closePath();
  return s;
}

/** A straight squared member between two points: a timber. */
export function member(
  a: [number, number, number],
  b: [number, number, number],
  width: number,
  depth: number,
  finish?: Finish,
) {
  const from = new THREE.Vector3(...a);
  const to = new THREE.Vector3(...b);
  const dir = to.clone().sub(from);
  const m = box(dir.length(), depth, width, finish);
  m.position.copy(from).add(to).multiplyScalar(0.5);
  const x = dir.normalize();
  const up = Math.abs(x.y) > 0.99 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
  const z = x.clone().cross(up).normalize();
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, z.clone().cross(x), z));
  return m;
}

/** Bakes many same-finish meshes into one draw call. */
export function merged(meshes: THREE.Mesh[], finish?: Finish) {
  const parts = meshes.map((m) => {
    m.updateMatrix();
    const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
    return g.applyMatrix4(m.matrix);
  });
  const g = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return mesh(g, finish);
}
