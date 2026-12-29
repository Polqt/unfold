import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { Finish } from '../engine/finishes';
import {
  type Arc,
  at,
  type ExhibitModel,
  merged,
  mesh,
  type PartMesh,
  turned,
  type Vec3,
} from '../engine/geometry';
import type { CATEGORIES } from '../exhibits/schema';
import type { Tint } from './expand';

// Shapes for light models. Y is up, X is right and Z comes towards the viewer.
export { at, group } from '../engine/geometry';

export type Point = [number, number];

/** Everything but the front right quarter, so a round thing shows what is inside it. */
export const OPEN: Arc = [Math.PI, Math.PI * 2.5];
/** The same window for a thing that is `lying`: it opens to the front and the top. */
export const LAID: Arc = [Math.PI / 2, Math.PI * 2];

/** A closed profile of [radius, height] points, turned about the vertical. */
export function lathe(profile: Point[], finish?: Finish, arc?: Arc, segments = 56) {
  const m = turned(
    profile.map(([r, y]) => [y, r]),
    finish,
    arc ? Math.round((segments * (arc[1] - arc[0])) / (Math.PI * 2)) : segments,
    arc,
  );
  m.geometry.rotateZ(Math.PI / 2);
  return m;
}

/** A solid disc or cone between two heights. */
export const disc = (r: number, y0: number, y1: number, finish?: Finish, top = r, arc?: Arc) =>
  lathe(
    [
      [0, y0],
      [r, y0],
      [top, y1],
      [0, y1],
    ],
    finish,
    arc,
  );

/** An upright pipe. */
export const pipe = (outer: number, inner: number, y0: number, y1: number, finish?: Finish, arc?: Arc) =>
  lathe(
    [
      [inner, y0],
      [outer, y0],
      [outer, y1],
      [inner, y1],
    ],
    finish,
    arc,
  );

/** A ball inside a ball, `sy` times as tall as it is wide. Drawn cut open unless `arc` is null. */
export function shell(outer: number, inner: number, finish?: Finish, sy = 1, arc: Arc | null = OPEN) {
  const n = 28;
  const line = (r: number): Point[] =>
    Array.from({ length: n + 1 }, (_, i) => {
      const a = (i / n - 0.5) * Math.PI;
      return [r * Math.cos(a), r * Math.sin(a) * sy];
    });
  return lathe(inner ? [...line(outer), ...line(inner).reverse()] : line(outer), finish, arc ?? undefined);
}

export function ball(r: number, finish?: Finish, sx = 1, sy = 1, sz = 1) {
  // Stitches and tacks come by the hundred, and nobody sees their facets.
  const [around, up] = r < 0.12 ? [14, 10] : [36, 24];
  return mesh(new THREE.SphereGeometry(r, around, up).scale(sx, sy, sz), finish);
}

/** A ring lying flat. */
export function ring(R: number, r: number, y = 0, finish?: Finish, sy = 1) {
  return mesh(
    new THREE.TorusGeometry(R, r, 18, 64)
      .rotateX(Math.PI / 2)
      .scale(1, sy, 1)
      .translate(0, y, 0),
    finish,
  );
}

/** A box with softened edges, centred on its origin. */
export function block(w: number, h: number, d: number, round = 0.04, finish?: Finish) {
  return mesh(
    new RoundedBoxGeometry(w, h, d, round > 0.01 ? 3 : 1, Math.min(round, w / 2.01, h / 2.01, d / 2.01)),
    finish,
  );
}

export const poly = (points: Point[]) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));

export function circle(r: number, x = 0, y = 0) {
  return new THREE.Shape().absarc(x, y, r, 0, Math.PI * 2, false) as THREE.Shape;
}

/** A rounded rectangle. */
export function panel(w: number, h: number, r: number, x = 0, y = 0) {
  const s = new THREE.Shape();
  const [a, b] = [w / 2 - r, h / 2 - r];
  s.absarc(x + a, y + b, r, 0, Math.PI / 2, false);
  s.absarc(x - a, y + b, r, Math.PI / 2, Math.PI, false);
  s.absarc(x - a, y - b, r, Math.PI, Math.PI * 1.5, false);
  s.absarc(x + a, y - b, r, Math.PI * 1.5, Math.PI * 2, false);
  s.closePath();
  return s;
}

/** A gear outline. Negative depth cuts the teeth inwards, for a ring gear's bore. */
export function gear(teeth: number, r: number, depth: number) {
  const step = (Math.PI * 2) / teeth;
  return poly(
    Array.from({ length: teeth }, (_, i) =>
      (
        [
          [-0.36, 0],
          [-0.17, depth],
          [0.17, depth],
          [0.36, 0],
        ] as Point[]
      ).map(([a, d]): Point => {
        const t = (i + a) * step;
        return [(r + d) * Math.cos(t), (r + d) * Math.sin(t)];
      }),
    ).flat(),
  );
}

export function holed(shape: THREE.Shape, ...holes: THREE.Shape[]) {
  shape.holes.push(...holes);
  return shape;
}

function extrude(shape: THREE.Shape, from: number, to: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: to - from - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelOffset: -bevel,
    bevelSegments: 3,
    curveSegments: 20,
  });
  return g.translate(0, 0, from + bevel);
}

/** An outline facing the viewer, given thickness from z0 to z1. */
export const board = (shape: THREE.Shape, z0: number, z1: number, finish?: Finish, bevel = 0) =>
  mesh(extrude(shape, z0, z1, bevel), finish);

/** An outline seen from above, given thickness from y0 to y1. */
export const plate = (shape: THREE.Shape, y0: number, y1: number, finish?: Finish, bevel = 0) =>
  mesh(extrude(shape, y0, y1, bevel).rotateX(-Math.PI / 2), finish);

/** A round bar between two points, optionally tapering. */
export function rod(a: Vec3, b: Vec3, r: number, finish?: Finish, end = r) {
  const [from, to] = [new THREE.Vector3(...a), new THREE.Vector3(...b)];
  const along = to.clone().sub(from);
  const g = new THREE.CylinderGeometry(end, r, along.length(), 20);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.normalize()));
  return mesh(g.translate(...from.add(to).multiplyScalar(0.5).toArray()), finish);
}

/** A round wire bent smoothly through points. */
export function wire(points: Vec3[], r: number, finish?: Finish, closed = false) {
  const curve = new THREE.CatmullRomCurve3(
    points.map((p) => new THREE.Vector3(...p)),
    closed,
    'centripetal',
  );
  return mesh(new THREE.TubeGeometry(curve, points.length * 10, r, 12, closed), finish);
}

export function coil(R: number, y0: number, y1: number, turns: number, r: number, finish?: Finish) {
  const n = turns * 12;
  return wire(
    Array.from({ length: n + 1 }, (_, i): Vec3 => {
      const a = (i / 12) * Math.PI * 2;
      return [R * Math.cos(a), y0 + ((y1 - y0) * i) / n, R * Math.sin(a)];
    }).filter((_, i) => i % 2 === 0),
    r,
    finish,
  );
}

export function turn<T extends THREE.Object3D>(o: T, x: number, y = 0, z = 0): T {
  o.rotation.set(x, y, z);
  return o;
}

/** Several of the same thing as one mesh. */
export const many = (n: number, make: (i: number) => PartMesh, finish?: Finish) =>
  merged(
    Array.from({ length: n }, (_, i) => make(i)),
    finish,
  );

/** Copies evenly spaced round the vertical axis. */
export const around = (n: number, make: (i: number) => PartMesh, finish?: Finish) =>
  many(
    n,
    (i) => {
      const m = many(1, () => make(i));
      m.geometry.rotateY((i / n) * Math.PI * 2);
      return m;
    },
    finish,
  );

/** A repeatable scatter: the same number for the same index, from 0 to 1. */
export const chance = (i: number) => {
  const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Lays an upright thing on its side, its top pointing right. */
export function lying<T extends THREE.Object3D>(o: T) {
  o.rotation.z = -Math.PI / 2;
  return at(new THREE.Group().add(o), 0, 0, 0);
}

/** Turns an upright thing to face the viewer, its top coming forwards. */
export function facing(...o: THREE.Object3D[]) {
  const g = new THREE.Group().add(...o);
  g.rotation.x = Math.PI / 2;
  return new THREE.Group().add(g);
}

/** A block put in its place. */
export const box = (w: number, h: number, d: number, x = 0, y = 0, z = 0, finish?: Finish, round = 0.04) =>
  at(block(w, h, d, round, finish), x, y, z);

/** A regular polygon. */
export const ngon = (n: number, r: number, spin = 0) =>
  poly(
    Array.from({ length: n }, (_, i): Point => {
      const a = (i / n) * Math.PI * 2 + spin;
      return [r * Math.cos(a), r * Math.sin(a)];
    }),
  );

/** An open box standing on the ground: width, depth, height, wall and corner radius. */
export const tub = (w: number, d: number, h: number, t: number, r: number, finish?: Finish) =>
  many(
    2,
    (i) =>
      i
        ? plate(holed(panel(w, d, r), panel(w - 2 * t, d - 2 * t, Math.max(r - t, 0.01))), t, h)
        : plate(panel(w, d, r), 0, t),
    finish,
  );

export interface Piece {
  name: string;
  finish: Finish;
  /** One sentence: what this part is for. */
  role: string;
  make: () => THREE.Object3D;
  count?: number;
  /** Where it goes when opened. Left out, it is laid out in line with the others. */
  to?: Vec3;
}

export const part = (
  name: string,
  finish: Finish,
  role: string,
  make: () => THREE.Object3D,
  { count, to }: Pick<Piece, 'count' | 'to'> = {},
): Piece => ({ name, finish, role, make, count, to });

export interface Thing {
  slug: string;
  title: string;
  category: (typeof CATEGORIES)[number];
  /** The Wikipedia article read for it, by title. */
  article: string;
  tint: Tint;
  summary: string;
  /** What it is, restated from the article. */
  what: string;
  /** The direction it comes apart. Parts are listed along it: upwards, rightwards or forwards. */
  axis?: 'x' | 'y' | 'z';
  /** Azimuth and elevation of the camera, in degrees. */
  view?: [number, number];
  parts: Piece[];
}

export const slugOf = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const model = (thing: Thing): ExhibitModel => ({
  parts: Object.fromEntries(thing.parts.map((p) => [slugOf(p.name), p.make()])),
});

/** A lathe profile with its corners rounded off: the curve runs through every point given. */
export const soft = (points: Point[], steps = 40): Point[] =>
  new THREE.CatmullRomCurve3(
    points.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    false,
    'centripetal',
  )
    .getSpacedPoints(steps)
    .map((p) => [Math.max(p.x, 0), p.y]);
