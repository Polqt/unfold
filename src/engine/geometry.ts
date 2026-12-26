import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Finish } from './finishes';

export type Vec3 = [number, number, number];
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
    /**
     * `phase` accumulates with the speed control, in seconds. Returns a one-line caption.
     * `amount` runs from 0 to 1 as the exhibit starts and back as it stops. Scale anything that must
     * return to rest by it; things that may stop anywhere, such as a wheel, can ignore it.
     */
    tick(phase: number, parts: Record<string, THREE.Object3D>, amount: number): string;
  };
}

const raw = new THREE.MeshBasicMaterial();

/** `finish` tags a mesh with a finish other than its component's own. */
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

/** Angles about the X axis, from +Y towards +Z. */
export type Arc = [from: number, to: number];

/** A closed profile of [axial, radius] points turned about the X axis, or part of the way round it. */
export function turned(profile: [number, number][], finish?: Finish, segments = 64, arc?: Arc) {
  const start = arc ? arc[0] - Math.PI / 2 : 0;
  const sweep = arc ? arc[1] - arc[0] : Math.PI * 2;
  // The lathe expects the outer surface to run towards +X; flip profiles drawn the other way.
  const area = profile.reduce((sum, [x, r], i) => {
    const [nx, nr] = profile[(i + 1) % profile.length];
    return sum + x * nr - nx * r;
  }, 0);
  const ordered = area > 0 ? [...profile].reverse() : profile;
  const points = [...ordered, ordered[0]].map(([x, r]) => new THREE.Vector2(Math.max(r, 0), x));
  // Split vertices so flat faces and hard shoulders shade crisply.
  const split = points.slice(1).flatMap((p, i) => [points[i], p]);
  const g = new THREE.LatheGeometry(split, segments, start, sweep);
  g.rotateZ(-Math.PI / 2);
  // Per-segment normals, computed from the profile. Shallow bends are averaged, so curves drawn as
  // short segments shade as curves while real corners stay crisp.
  const sides = points.slice(1).map((p, i) => {
    const l = p.distanceTo(points[i]) || 1;
    return { r: (p.y - points[i].y) / l, x: -(p.x - points[i].x) / l };
  });
  const shade = (at: number, beside: number) => {
    const a = sides[at];
    const b = sides[(beside + sides.length) % sides.length];
    if (a.r * b.r + a.x * b.x < 0.9) return a;
    const l = Math.hypot(a.r + b.r, a.x + b.x);
    return { r: (a.r + b.r) / l, x: (a.x + b.x) / l };
  };
  const n = g.getAttribute('normal');
  const rows = split.length;
  for (let s = 0; s <= segments; s++) {
    const phi = start + (s / segments) * sweep;
    for (let i = 0; i < rows; i += 2) {
      const side = i / 2;
      for (const k of [0, 1]) {
        const { r, x } = shade(side, side + (k ? 1 : -1));
        n.setXYZ(s * rows + i + k, x, -Math.sin(phi) * r, Math.cos(phi) * r);
      }
    }
  }
  if (!arc) return mesh(g, finish);
  const outline = new THREE.Shape(profile.map(([x, r]) => new THREE.Vector2(x, r)));
  const cap = (phi: number, end: boolean) => {
    const c = new THREE.ShapeGeometry(outline);
    const [sin, cos] = [Math.sin(phi), Math.cos(phi)];
    const face = c.getAttribute('position');
    const facing = end ? 1 : -1;
    for (let i = 0; i < face.count; i++) {
      const r = face.getY(i);
      face.setXYZ(i, face.getX(i), -r * sin, r * cos);
      c.getAttribute('normal').setXYZ(i, 0, -cos * facing, -sin * facing);
    }
    if (!end) c.setIndex([...(c.index?.array ?? [])].reverse());
    return c;
  };
  return mesh(mergeGeometries([g, cap(start, false), cap(start + sweep, true)]), finish);
}

export interface Section {
  chord: number;
  /** Angle from the axis, positive when the trailing edge leads in the direction of positive rotation. */
  stagger: number;
  /** Thickness and bow at mid chord, as fractions of the chord. */
  thickness: number;
  camber: number;
}

/**
 * A row of closed aerofoil blades about the X axis. `section` gives the blade at a fraction of its
 * span. With an arc, blades sit in the middle of their pitch, so none crosses the ends.
 */
export function blades(
  count: number,
  x: number,
  hub: number,
  tip: number,
  section: (span: number) => Section,
  {
    spans = 2,
    across = 4,
    arc = [0, Math.PI * 2] as Arc,
    finish,
  }: {
    spans?: number;
    across?: number;
    arc?: Arc;
    finish?: Finish;
  } = {},
) {
  const position: number[] = [];
  const index: number[] = [];
  const row = across + 1;
  for (let k = 0; k < count; k++) {
    const middle = arc[0] + ((k + 0.5) / count) * (arc[1] - arc[0]);
    // Each side, and each end, has its own vertices, so the edges stay crisp.
    const grid = (side: 1 | -1, from: number, to: number) => {
      const first = position.length / 3;
      for (let j = from; j <= to; j++) {
        const r = hub + ((tip - hub) * j) / spans;
        const { chord, stagger, thickness, camber } = section(j / spans);
        const [sin, cos] = [Math.sin(stagger), Math.cos(stagger)];
        for (let i = 0; i <= across; i++) {
          const s = i / across;
          const a = (s - 0.5) * chord;
          const b = 4 * s * (1 - s) * chord * (camber + (side * thickness) / 2);
          const angle = middle + (a * sin + b * cos) / r;
          position.push(x + a * cos - b * sin, r * Math.cos(angle), r * Math.sin(angle));
        }
      }
      return first;
    };
    const join = (a: number, b: number, flip: boolean) => {
      for (let i = 0; i < across; i++) {
        const quad = [a + i, a + i + 1, b + i, a + i + 1, b + i + 1, b + i];
        index.push(...(flip ? quad.reverse() : quad));
      }
    };
    for (const side of [1, -1] as const) {
      const first = grid(side, 0, spans);
      for (let j = 0; j < spans; j++) join(first + j * row, first + (j + 1) * row, side < 0);
    }
    join(grid(1, 0, 0), grid(-1, 0, 0), true);
    join(grid(1, spans, spans), grid(-1, spans, spans), false);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  // Matches three's own shapes, so rows can be merged with them.
  g.setAttribute('uv', new THREE.Float32BufferAttribute((position.length / 3) * 2, 2));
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
/**
 * Records where each point sits in its own piece of timber, so a wooden finish can draw rings and
 * fibres that run along the board and turn into end grain where it is cut across.
 * `piece` picks a different figure for each board. Call it before moving the geometry.
 */
export function grained(g: THREE.BufferGeometry, along: 'x' | 'y' | 'z', piece = 0) {
  const p = g.getAttribute('position');
  const [u, v, w] = { x: [0, 1, 2], y: [1, 2, 0], z: [2, 0, 1] }[along];
  // The heart of the tree lies off to one side, as it does in most sawn boards.
  const turn = piece * 2.4;
  const heart = [Math.cos(turn) * 0.9, Math.sin(turn) * 0.9];
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    out[i * 3] = p.getComponent(i, u) + 20 + piece * 13.7;
    out[i * 3 + 1] = p.getComponent(i, v) + heart[0];
    out[i * 3 + 2] = p.getComponent(i, w) + heart[1];
  }
  g.setAttribute('grain', new THREE.BufferAttribute(out, 3));
  return g;
}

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
  grained(m.geometry, 'x', a[0] * 3.1 + a[1] * 5.3 + a[2] * 7.7);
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
  if (!parts.every((p) => p.hasAttribute('grain'))) for (const p of parts) p.deleteAttribute('grain');
  const g = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  return mesh(g, finish);
}

/** Beads that drift along a line to show something flowing. Call `run` with how far they have gone. */
export class Flow extends THREE.InstancedMesh {
  private curve: THREE.CatmullRomCurve3;

  constructor(points: Vec3[], count: number, size: number, finish: Finish) {
    // Longer than wide, so each bead points the way it is going.
    const bead = new THREE.SphereGeometry(size, 8, 6);
    bead.scale(1, 1, 2.4);
    super(bead, undefined, count);
    this.userData.finish = finish;
    this.frustumCulled = false;
    this.curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    this.run(0);
  }

  /** Changes the path under the beads. They keep their place along it. */
  bend(points: THREE.Vector3[]) {
    this.curve.points = points;
    this.curve.updateArcLengths();
  }

  run(travelled: number) {
    const o = new THREE.Object3D();
    for (let i = 0; i < this.count; i++) {
      const t = (((travelled + i / this.count) % 1) + 1) % 1;
      this.curve.getPointAt(t, o.position);
      o.lookAt(this.curve.getTangentAt(t).add(o.position));
      // Beads grow in and shrink away at the ends instead of popping.
      o.scale.setScalar(Math.max(Math.min(1, t * 8, (1 - t) * 8), 1e-3));
      o.updateMatrix();
      this.setMatrixAt(i, o.matrix);
    }
    this.instanceMatrix.needsUpdate = true;
  }
}
