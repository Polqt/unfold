import * as THREE from 'three';
import {
  at,
  box,
  type ExhibitModel,
  extruded,
  group,
  merged,
  mesh,
  sector,
  spread,
  tube,
  turned,
} from '../../engine/geometry';
import { coilCurrents, GAP, toothAngle, toothTorque } from './commutation';

// One unit is about a centimetre. The shaft lies along X, drive end at +X.
const THIRD = (2 * Math.PI) / 3;
const SHAFT = 0.11;
const TOOTH = 0.13;
const SHOE = 0.86;
const STACK: [number, number] = [-0.65, 0.75];
const NORTH = 0xc4472c;
const SOUTH = 0x2340c7;

function laminations() {
  const s = new THREE.Shape();
  const arc = (r: number, a: number, b: number) => s.absarc(0, 0, r, a, b, false);
  const edge = (r: number) => Math.asin(TOOTH / r);
  for (let k = 0; k < 3; k++) {
    const t = k * THIRD;
    arc(SHOE, t - 0.86, t + 0.86);
    s.lineTo(0.71 * Math.cos(t + 0.84), 0.71 * Math.sin(t + 0.84));
    s.lineTo(0.68 * Math.cos(t + edge(0.68)), 0.68 * Math.sin(t + edge(0.68)));
    s.lineTo(0.32 * Math.cos(t + edge(0.32)), 0.32 * Math.sin(t + edge(0.32)));
    const n = t + THIRD;
    arc(0.32, t + edge(0.32), n - edge(0.32));
    s.lineTo(0.68 * Math.cos(n - edge(0.68)), 0.68 * Math.sin(n - edge(0.68)));
    s.lineTo(0.71 * Math.cos(n - 0.84), 0.71 * Math.sin(n - 0.84));
  }
  s.closePath();
  s.holes.push(new THREE.Path().absarc(0, 0, SHAFT, 0, Math.PI * 2, true));
  const count = 14;
  const pitch = (STACK[1] - STACK[0]) / count;
  return merged(
    Array.from({ length: count }, (_, i) =>
      extruded(s, STACK[0] + i * pitch, STACK[0] + (i + 0.86) * pitch, undefined, 14),
    ),
  );
}

/** One winding: stacked layers of a rounded loop around the tooth that points along +Y. */
function coil(grow = 0) {
  const loop = (halfX: number, halfZ: number, r: number) => {
    const s = new THREE.Shape();
    s.moveTo(-halfX + r, -halfZ);
    s.absarc(halfX - r, -halfZ + r, r, -Math.PI / 2, 0, false);
    s.absarc(halfX - r, halfZ - r, r, 0, Math.PI / 2, false);
    s.absarc(-halfX + r, halfZ - r, r, Math.PI / 2, Math.PI, false);
    s.absarc(-halfX + r, -halfZ + r, r, Math.PI, 1.5 * Math.PI, false);
    return s;
  };
  const half = (STACK[1] - STACK[0]) / 2;
  const layers = 6;
  const pitch = 0.3 / layers;
  return merged(
    Array.from({ length: layers }, (_, i) => {
      const out = 0.13 + 0.09 * Math.sin(((i + 1.2) / (layers + 1.4)) * Math.PI) + grow;
      const s = loop(half + out, TOOTH + out, out);
      s.holes.push(loop(half + 0.004, TOOTH + 0.004, 0.02));
      const g = new THREE.ExtrudeGeometry(s, { depth: pitch * 0.84, bevelEnabled: false, curveSegments: 5 });
      g.rotateX(-Math.PI / 2);
      g.translate((STACK[0] + STACK[1]) / 2, 0.36 + i * pitch, 0);
      return mesh(g);
    }),
  );
}

/** Rotates something modelled on the +Y tooth to tooth k. Tooth 0 is at angle 0, which faces -Z. */
const toTooth = (k: number) => k * THIRD - Math.PI / 2;

function windings() {
  return group(
    ...[0, 1, 2].map((k) => {
      const m = coil();
      m.rotation.x = toTooth(k);
      const a = k * THIRD;
      return spread(m, 0, Math.sin(a) * 1.05, -Math.cos(a) * 1.05);
    }),
  );
}

function commutator() {
  const bars = [0, 1, 2].map((k) => {
    const a = k * THIRD - THIRD / 2;
    const half = THIRD / 2 - GAP / 2;
    const bar = merged([
      extruded(sector(0.36, 0.26, a - half, a + half), -1.4, -0.92),
      extruded(sector(0.47, 0.26, a - 0.16, a + 0.16), -0.92, -0.89),
    ]);
    return spread(bar, 0, Math.sin(a) * 0.3, -Math.cos(a) * 0.3);
  });
  return group(...bars, tube(-1.41, -0.89, 0.255, SHAFT, 'plastic-ivory'));
}

function magnets() {
  const arc = (a: number) => extruded(sector(1.115, 0.91, a - 1.05, a + 1.05), -0.85, 0.95);
  return group(spread(arc(Math.PI / 2), 0, 0.45, 0), spread(arc(-Math.PI / 2), 0, -0.45, 0));
}

function endCap() {
  const plate = new THREE.Shape();
  plate.absarc(0, 0, 1.2, 0, Math.PI * 2, false);
  plate.holes.push(new THREE.Path().absarc(0, 0, 0.24, 0, Math.PI * 2, true));
  for (const y of [0.59, -0.59]) {
    const slot = new THREE.Path();
    slot.moveTo(-0.13, y - 0.022);
    slot.lineTo(-0.13, y + 0.022);
    slot.lineTo(0.13, y + 0.022);
    slot.lineTo(0.13, y - 0.022);
    slot.closePath();
    plate.holes.push(slot);
  }
  return group(
    extruded(plate, -1.63, -1.505, undefined, 40),
    tube(-1.505, -1.15, 1.11, 0.98),
    tube(-1.505, -1.43, 0.36, 0.24),
  );
}

function brushes() {
  return group(
    ...[1, -1].flatMap((side) => [
      spread(at(box(0.3, 0.2, 0.19, 'carbon'), -1.17, side * 0.463, 0), 0, side * 0.35, 0),
      spread(at(box(0.5, 0.024, 0.22, 'copper'), -1.25, side * 0.577, 0), 0, side * 0.35, 0),
    ]),
  );
}

const terminals = () =>
  group(
    ...[1, -1].map((side) => {
      const s = new THREE.Shape();
      s.moveTo(0, -0.12);
      s.lineTo(0.5, -0.12);
      s.absarc(0.5, 0, 0.12, -Math.PI / 2, Math.PI / 2, false);
      s.lineTo(0, 0.12);
      s.holes.push(new THREE.Path().absarc(0.46, 0, 0.05, 0, Math.PI * 2, true));
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.036, bevelEnabled: false });
      g.rotateX(-Math.PI / 2);
      g.rotateY(Math.PI);
      g.translate(-1.505, side * 0.59 - 0.018, 0);
      return mesh(g);
    }),
  );

/** A solid arrow along +X, unit length, that reads the same from every side. */
function arrow(color: number) {
  const m = turned(
    [
      [0, 0],
      [0, 0.03],
      [0.64, 0.03],
      [0.64, 0.11],
      [1, 0],
    ],
    undefined,
    20,
  );
  m.material = new THREE.MeshBasicMaterial({ color });
  return m;
}

export default function build(): ExhibitModel {
  // Running helpers: coloured poles, and an arrow for the push on each tooth.
  const face = (a: number, color: number) => {
    const m = extruded(sector(0.912, 0.895, a - 1.05, a + 1.05), -0.85, 0.95);
    m.material = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
    return m;
  };
  const live = [0, 1, 2].map((k) => {
    const winding = coil(0.012);
    const tint = new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true });
    winding.material = tint;
    winding.rotation.x = toTooth(k);
    const push = arrow(0x23221f);
    // Lay the arrow along the tooth's direction of travel, just off the drive end of the stack.
    push.rotation.y = -Math.PI / 2;
    const holder = group(at(push, 1.12, 0.62, 0));
    holder.rotation.x = toTooth(k);
    return { winding, tint, push, holder };
  });
  const spinning = group(...live.flatMap((l) => [l.winding, l.holder]));
  const north = new THREE.Color(NORTH);
  const south = new THREE.Color(SOUTH);
  const slack = new THREE.Color(0xb8622f);

  return {
    parts: {
      can: turned([
        [-1.5, 1.12],
        [1.37, 1.12],
        [1.37, 0.24],
        [1.6, 0.24],
        [1.6, 0.4],
        [1.45, 0.42],
        [1.45, 1.13],
        [1.38, 1.2],
        [-1.5, 1.2],
      ]),
      magnets: magnets(),
      bushings: group(
        spread(tube(1.3, 1.64, 0.235, SHAFT), 3.1, 0, 0),
        spread(tube(-1.68, -1.42, 0.235, SHAFT), -3.1, 0, 0),
      ),
      'end-cap': endCap(),
      brushes: brushes(),
      terminals: terminals(),
      rotor: group(),
      shaft: turned([
        [-1.76, 0],
        [-1.76, SHAFT - 0.03],
        [-1.73, SHAFT],
        [2.57, SHAFT],
        [2.6, SHAFT - 0.03],
        [2.6, 0],
      ]),
      laminations: laminations(),
      windings: windings(),
      commutator: commutator(),
    },
    motion: {
      show: ['rotor', 'shaft', 'laminations', 'windings', 'commutator', 'brushes', 'terminals', 'magnets'],
      frame: new THREE.Box3(new THREE.Vector3(-1.9, -1.15, -1.15), new THREE.Vector3(1.9, 1.15, 1.15)),
      extras: group(face(Math.PI / 2, NORTH), face(-Math.PI / 2, SOUTH), spinning),
      tick(phase, parts) {
        const theta = 0.5 + phase * 0.7;
        parts.rotor.rotation.x = theta;
        spinning.rotation.x = theta;
        const currents = coilCurrents(theta);
        live.forEach(({ tint, push }, k) => {
          const i = currents[k];
          tint.color.copy(slack).lerp(i > 0 ? north : south, Math.min(1, Math.abs(i) * 1.6));
          const effort = toothTorque(i, toothAngle(theta, k));
          push.scale.setScalar(Math.max(0.001, 0.85 * effort));
          push.visible = effort > 0.04;
        });
        return currents.some((i) => i === 0)
          ? 'A brush bridges two segments. That winding is shorted, and its current is about to reverse.'
          : 'Current splits between the windings. Each tooth is pushed from one magnet towards the other.';
      },
    },
  };
}
