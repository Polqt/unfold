import * as THREE from 'three';
import type { Vec3 } from '../engine/geometry';
import type { Shown } from '../exhibits/schema';
import { groups } from '.';
import { model, slugOf, type Thing } from './kit';

/** Backgrounds, chosen per object so that it stands out from its own colours. */
const TINTS = {
  sun: '#ffcf3a',
  tomato: '#f4553b',
  cobalt: '#3d62ee',
  mint: '#93dfc4',
  sky: '#a4d6fa',
  pink: '#ffb6cd',
  lilac: '#cdbcff',
  leaf: '#3fa86c',
  orange: '#ff9447',
  cream: '#f3e5c8',
};
export type Tint = keyof typeof TINTS;

const round = (v: THREE.Vector3) => v.toArray().map((n) => Math.round(n * 1000) / 1000) as Vec3;

/** The point of a part's surface that faces the camera most, so its label lands on something visible. */
function nearest(o: THREE.Object3D, towards: THREE.Vector3) {
  const best = new THREE.Vector3();
  const v = new THREE.Vector3();
  let reach = -Infinity;
  o.traverse((m) => {
    if (!(m instanceof THREE.Mesh)) return;
    const points = m.geometry.getAttribute('position');
    for (let i = 0; i < points.count; i++) {
      v.fromBufferAttribute(points, i).applyMatrix4(m.matrixWorld);
      if (v.dot(towards) > reach) {
        reach = v.dot(towards);
        best.copy(v);
      }
    }
  });
  return best;
}

/** A cut through the middle that faces the camera, and never runs along flat layers. */
function cut(whole: THREE.Box3, axis: 'x' | 'y' | 'z', azimuth: number): Shown['cutaway'] {
  const normal: Vec3 = axis === 'z' ? [Math.sign(azimuth) || 1, 0, 0] : [0, 0, 1];
  const n = new THREE.Vector3(...normal);
  const middle = n.dot(whole.getCenter(new THREE.Vector3()));
  const half = Math.abs(n.dot(whole.getSize(new THREE.Vector3()))) / 2;
  const at = (share: number) => Math.round((middle + half * share) * 1000) / 1000;
  // Just off centre, so that the plane does not lie in a face.
  return { normal, from: at(1), to: at(-0.9), initial: at(0.013) };
}

/** Fills in what a full exhibit states by hand: how far parts travel, when, and where labels point. */
export function expand(thing: Thing, group: string): Shown {
  const axis = thing.axis ?? 'y';
  const [azimuth, elevation] = thing.view ?? { x: [32, 14], y: [26, 16], z: [-42, 18] }[axis];
  const parts = Object.values(model(thing).parts);
  const boxes = parts.map((o) => new THREE.Box3().setFromObject(o));
  const whole = boxes.reduce((all, b) => all.union(b), new THREE.Box3());
  const size = whole.getSize(new THREE.Vector3());
  const gap = Math.max(size.x, size.y, size.z) * 0.09;

  // Laid end to end in the order listed, never moving a part backwards.
  let edge = -Infinity;
  let last = 0;
  const shifts = boxes.map((b, i) => {
    if (thing.parts[i].to) return new THREE.Vector3(...(thing.parts[i].to as Vec3));
    if (edge > -Infinity) last = Math.max(last, edge + gap - b.min[axis]);
    edge = b.max[axis] + last;
    return new THREE.Vector3().setComponent('xyz'.indexOf(axis), last);
  });
  // Upright stacks grow from the ground. The others open both ways from the middle.
  if (axis !== 'y') {
    for (const [i, s] of shifts.entries()) if (!thing.parts[i].to) s[axis] -= last / 2;
  }

  const [a, e] = [azimuth, elevation].map((d) => (d * Math.PI) / 180);
  const towards = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
  const n = parts.length;
  return {
    slug: thing.slug,
    light: group,
    tint: TINTS[thing.tint],
    title: thing.title,
    category: thing.category,
    summary: thing.summary,
    fidelity:
      'A light model, drawn to show what the parts are and the order they go together in. Shapes and proportions are approximate, and real examples vary.',
    modes: thing.motion ? ['unfold', 'cutaway', 'motion'] : ['unfold', 'cutaway'],
    motion: thing.motion && {
      title: thing.motion.title,
      control: 'Speed',
      text: thing.motion.text,
    },
    cutaway: cut(whole, axis, azimuth),
    view: { azimuth, elevation, portrait: axis === 'x' ? 'upright' : 'same', ground: round(whole.min)[1] },
    steps: [],
    overview: { what: `${thing.what}[^article]` },
    components: thing.parts.map((p, i) => {
      // The last part laid down is the first to leave.
      const start = ((n - 1 - i) / Math.max(n - 1, 1)) * 0.4;
      return {
        id: slugOf(p.name),
        name: p.name,
        count: p.count ?? 1,
        finish: p.finish,
        explode: round(shifts[i]),
        stage: [start, start + 0.6],
        anchor: round(nearest(parts[i], towards)),
        uncut: false,
        enclosed: false,
        summary: p.role,
      };
    }),
    sources: {
      article: {
        title: thing.article,
        publisher: 'Wikipedia',
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(thing.article.replaceAll(' ', '_'))}`,
        licence: 'CC BY-SA 4.0',
      },
    },
  };
}

export const expandAll = () =>
  Object.entries(groups).flatMap(([group, list]) => list.map((thing) => expand(thing, group)));
