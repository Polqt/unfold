import * as THREE from 'three';
import type { Finish } from '../../engine/finishes';
import {
  type ExhibitModel,
  Flow,
  group,
  merged,
  mesh,
  type PartMesh,
  spread,
  turned,
  type Vec3,
} from '../../engine/geometry';

/**
 * A right eye seen from above, looking along -X: +Y is the temple side, -Y the nose side and +Z up.
 * The horizontal section then shows the lens, the fovea and the optic disc in one plane, as in an
 * anatomy plate. Everything below is in millimetres and scaled on the way out.
 */
const UNIT = 1 / 6;
const rad = THREE.MathUtils.degToRad;
const smooth = THREE.MathUtils.smoothstep;
const mm = (profile: [number, number][]) => profile.map(([x, r]) => [x * UNIT, r * UNIT] as [number, number]);

/** Loops of points round an axis. The last loop joins the first, so the result is always closed. */
type Ring = (phi: number) => Vec3;

/** A smooth closed solid through a sequence of rings, with an optional second shape to morph to. */
function skin(rings: Ring[], around: number, finish?: Finish, shifted?: Ring[]): PartMesh {
  const positions = (from: Ring[]) =>
    new THREE.Float32BufferAttribute(
      from.flatMap((ring) =>
        Array.from({ length: around }, (_, j) =>
          ring((j / around) * Math.PI * 2).map((v) => v * UNIT),
        ).flat(),
      ),
      3,
    );
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', positions(rings));
  const index: number[] = [];
  for (let i = 0; i < rings.length; i++)
    for (let j = 0; j < around; j++) {
      const a = i * around + j;
      const b = i * around + ((j + 1) % around);
      const c = ((i + 1) % rings.length) * around + j;
      const d = ((i + 1) % rings.length) * around + ((j + 1) % around);
      index.push(a, c, b, b, c, d);
    }
  // Six times the enclosed volume: negative means the rings ran the other way and it is inside out.
  const [p, q, r] = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  let volume = 0;
  for (let i = 0; i < index.length; i += 3) {
    const at = g.getAttribute('position');
    p.fromBufferAttribute(at, index[i]);
    q.fromBufferAttribute(at, index[i + 1]);
    r.fromBufferAttribute(at, index[i + 2]);
    volume += p.dot(q.cross(r));
  }
  g.setIndex(volume < 0 ? index.reverse() : index);
  g.computeVertexNormals();
  if (shifted) {
    g.morphAttributes.position = [positions(shifted)];
    const target = new THREE.BufferGeometry();
    target.setAttribute('position', g.morphAttributes.position[0]);
    target.setIndex(g.index);
    target.computeVertexNormals();
    g.morphAttributes.normal = [target.getAttribute('normal')];
  }
  const m = mesh(g, finish);
  m.updateMorphTargets();
  return m;
}

/** The optic disc sits about 15 degrees to the nose side of the fovea. */
const DISC = rad(15);
const NERVE = new THREE.Vector3(Math.cos(DISC), -Math.sin(DISC), 0);
const NERVE_SIDE = new THREE.Vector3(Math.sin(DISC), Math.cos(DISC), 0);
const HOLE = rad(5);

/** Fractions along a wall, crowded at the back where the disc and the fovea are, and at both ends. */
const ALONG = [0, 0.004, ...Array.from({ length: 34 }, (_, i) => ((i + 1) / 35) ** 1.35), 0.996, 1];

/** A layer of the eyeball: a hollow sphere open round the optic nerve and at the front. */
function layer(outer: Ring3, inner: Ring3, rim: number, finish?: Finish) {
  const direction = (t: number, phi: number) => {
    const c = Math.cos(phi);
    const s = Math.sin(phi);
    const from = NERVE.clone()
      .multiplyScalar(Math.cos(HOLE))
      .addScaledVector(NERVE_SIDE, Math.sin(HOLE) * c);
    from.z += Math.sin(HOLE) * s;
    const to = new THREE.Vector3(Math.cos(rim), Math.sin(rim) * c, Math.sin(rim) * s);
    const angle = from.angleTo(to);
    return from
      .multiplyScalar(Math.sin((1 - t) * angle) / Math.sin(angle))
      .addScaledVector(to, Math.sin(t * angle) / Math.sin(angle));
  };
  const ring =
    (t: number, radius: Ring3): Ring =>
    (phi) => {
      const d = direction(t, phi);
      return d.multiplyScalar(radius(d)).toArray();
    };
  return skin(
    [...ALONG.map((t) => ring(t, outer)), ...[...ALONG].reverse().map((t) => ring(t, inner))],
    72,
    finish,
  );
}
type Ring3 = (direction: THREE.Vector3) => number;

/** Points on a circle centred on the axis, from angle `a` to `b` measured from +X. */
const arc = (centre: number, radius: number, a: number, b: number, steps: number) =>
  Array.from({ length: steps + 1 }, (_, i): [number, number] => {
    const t = rad(a + ((b - a) * i) / steps);
    return [centre + radius * Math.cos(t), radius * Math.sin(t)];
  });

/** How far a direction is from the fovea, as a pit that is 1 at its centre. */
const pit = (d: THREE.Vector3) => Math.exp(-((Math.acos(Math.min(1, d.x)) / rad(4.5)) ** 2));

function cornea() {
  return turned(mm([...arc(-4.86, 7.8, 180, 131.4, 18), ...arc(-4.86, 7.25, 129.5, 180, 18)]), undefined, 72);
}

/** The pupil opening. The free edge is rounded, the root is held by the ciliary body. */
function iris() {
  const rings = (pupil: number): Ring[] => {
    const span = (t: number) => pupil + (5.55 - pupil) * t;
    // Fibres of the front surface: folds of a few unrelated widths, gathered round the pupil.
    const relief = (t: number, phi: number) =>
      (0.1 * Math.sin(phi * 31 + Math.sin(phi * 5) * 1.4) +
        0.07 * Math.sin(phi * 53 + 1.3 + Math.sin(phi * 7))) *
        smooth(t, 0.02, 0.16) *
        (1 - smooth(t, 0.8, 1)) -
      0.16 * Math.exp(-(((t - 0.3) / 0.07) ** 2));
    const front = (t: number) => -9.05 + 0.55 * t;
    const ring =
      (t: number, back: boolean): Ring =>
      (phi) => {
        const r = span(t);
        const thick = 0.5 - 0.12 * smooth(t, 0.7, 1);
        const x = front(t) + (back ? thick : relief(t, phi));
        return [x, r * Math.cos(phi), r * Math.sin(phi)];
      };
    const edge = Array.from({ length: 7 }, (_, i): Ring => {
      const a = ((i + 1) / 8) * Math.PI;
      return (phi) => {
        const r = pupil - 0.25 * Math.sin(a);
        return [front(0) + 0.25 - 0.25 * Math.cos(a), r * Math.cos(phi), r * Math.sin(phi)];
      };
    });
    const t = Array.from({ length: 15 }, (_, i) => i / 14);
    return [
      ...edge.reverse(),
      ...t.map((v) => ring(v, false)),
      ...[...t].reverse().map((v) => ring(v, true)),
    ];
  };
  return skin(rings(2.1), 240, undefined, rings(1.3));
}

const LENS = -6.45;
function lens() {
  const cap = (sag: number, from: number, to: number) =>
    Array.from({ length: 17 }, (_, i): [number, number] => {
      const a = from + ((to - from) * i) / 16;
      return [sag * Math.cos(a), 4.7 * Math.sin(a) ** 0.9];
    });
  const body = turned(
    mm([...cap(1.6, Math.PI, Math.PI / 2), ...cap(2.2, Math.PI / 2, 0).slice(1)]),
    undefined,
    72,
  );
  // Turned about its own centre, so that it can change shape where it hangs.
  body.position.x = LENS * UNIT;
  return body;
}

/** The muscle ring behind the iris root, with its folds pointing at the lens. */
function ciliary() {
  const folds = 70;
  const rings = (squeeze: number): Ring[] => {
    // [axial, radius, how much of the fold shows here, how far it follows the muscle inwards]
    const section: [number, number, number, number][] = [
      [-4.6, 9.72, 0, 0],
      [-6.2, 8.8, 0, 0],
      [-7.7, 7.55, 0, 0],
      [-8.6, 6.5, 0, 0],
      [-8.95, 5.95, 0, 0],
      [-8.7, 5.72, 0, 0.2],
      [-8.1, 5.68, 0.3, 0.7],
      [-7.6, 5.75, 1, 1],
      [-7.1, 5.85, 1, 1],
      [-6.6, 6.2, 1, 1],
      [-6.1, 7.0, 0.8, 0.8],
      [-5.5, 7.95, 0.3, 0.4],
      [-4.9, 8.85, 0, 0],
      [-4.45, 9.42, 0, 0],
    ];
    return section.map(
      ([x, r, fold, follow]): Ring =>
        (phi) => {
          const lift = fold * 0.42 * (0.5 - 0.5 * Math.cos(phi * folds));
          const s = r + lift - follow * squeeze;
          return [x, s * Math.cos(phi), s * Math.sin(phi)];
        },
    );
  };
  return skin(rings(0), folds * 5, undefined, rings(0.42));
}

const rod = (from: THREE.Vector3, to: THREE.Vector3, radius: number) => {
  const m = mesh(new THREE.CylinderGeometry(radius * UNIT, radius * UNIT, from.distanceTo(to) * UNIT, 12, 1));
  m.position
    .copy(from)
    .add(to)
    .multiplyScalar(UNIT / 2);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
  return m;
};

/** The suspensory fibres: from the folds of the ciliary body to just in front of and behind the lens rim. */
function zonules() {
  const count = 140;
  return merged(
    Array.from({ length: count }, (_, i) => {
      // Half a pitch off the horizontal section, so that no fibre is split lengthwise by it.
      const phi = ((i + 0.5) / count) * Math.PI * 2;
      const at = (x: number, r: number) => new THREE.Vector3(x, r * Math.cos(phi), r * Math.sin(phi));
      const front = i % 2 === 0;
      return rod(
        at(front ? -7.35 : -6.7, front ? 5.95 : 6.3),
        at(LENS + (front ? -0.62 : 0.72), 4.42),
        0.032,
      );
    }),
  );
}

function vitreous() {
  // Fills the eye behind the lens, with the hollow that the lens rests in.
  return turned(
    mm([
      ...arc(0, 9.3, 0, 115, 30),
      [-5.0, 7.6],
      [-5.35, 6.4],
      [-5.3, 5.2],
      [-4.9, 4.3],
      [-4.4, 3.2],
      [-4.08, 2.0],
      [-3.95, 1.0],
      [-3.92, 0],
    ]),
    undefined,
    72,
  );
}

/** Vessels of the retina: they enter through the disc and arch round the fovea without crossing it. */
function vessels() {
  const strand = (turns: [number, number][], radius: number, finish: Finish) => {
    // Each point is [angle from the disc, bearing round it], in degrees; 0 points towards the temple.
    const points = turns.map(([away, bearing]) => {
      const c = Math.cos(rad(bearing));
      const s = Math.sin(rad(bearing));
      const d = NERVE.clone().multiplyScalar(Math.cos(rad(away)));
      d.addScaledVector(NERVE_SIDE, Math.sin(rad(away)) * c);
      d.z += Math.sin(rad(away)) * s;
      return d.multiplyScalar(9.5 * UNIT);
    });
    const curve = new THREE.CatmullRomCurve3(points);
    const g = new THREE.TubeGeometry(curve, turns.length * 6, radius * UNIT, 7);
    // Vessels narrow as they branch: draw each ring in towards the centre line.
    const at = g.getAttribute('position');
    const p = new THREE.Vector3();
    const rings = turns.length * 6;
    for (let i = 0; i < at.count; i++) {
      const t = Math.floor(i / 8) / rings;
      p.fromBufferAttribute(at, i).lerp(curve.getPointAt(t), t * 0.72);
      at.setXYZ(i, p.x, p.y, p.z);
    }
    return mesh(g, finish);
  };
  const tree = (side: 1 | -1, shift: number): [number, number][][] =>
    [
      // The arcade towards the temple, its branches, and the straighter vessel on the nose side.
      [
        [2, 80],
        [12, 72],
        [22, 52],
        [34, 40],
        [50, 33],
        [70, 32],
        [92, 36],
      ],
      [
        [13, 71],
        [24, 80],
        [38, 82],
        [56, 74],
        [80, 72],
      ],
      [
        [28, 45],
        [36, 24],
        [44, 14],
        [54, 10],
      ],
      [
        [17, 62],
        [19, 45],
        [20, 34],
        [20.5, 27],
      ],
      [
        [2, 120],
        [14, 128],
        [30, 138],
        [50, 140],
        [76, 146],
      ],
      [
        [22, 133],
        [34, 118],
        [52, 112],
        [74, 110],
      ],
    ].map((line) => line.map(([a, b]) => [a, side * (b + shift * Math.min(1, a / 14))] as [number, number]));
  const widths = [0.2, 0.13, 0.1, 0.08, 0.16, 0.11];
  const all = (shift: number, finish: Finish, grow: number) =>
    merged(
      [...tree(1, shift), ...tree(-1, shift)].map((line, i) => strand(line, widths[i % 6] * grow, finish)),
      finish,
    );
  return group(all(0, 'artery', 0.85), all(8, 'vein', 1.1));
}

function nerve() {
  const core = turned(
    mm([
      [9.5, 0],
      [9.5, 0.5],
      [9.72, 0.8],
      [11.7, 0.8],
      [12.3, 1.42],
      [21, 1.42],
      [21, 0],
    ]),
    'fibrous',
    40,
  );
  const sheath = turned(
    mm([
      [11.72, 0.9],
      [11.72, 1.5],
      [12.4, 1.95],
      [20.4, 1.95],
      [20.4, 1.5],
      [12.35, 1.5],
    ]),
    'sclera',
    40,
  );
  const line = (y: number, finish: Finish) =>
    turned(
      mm([
        [9.36, 0],
        [9.36, 0.13],
        [21.5, 0.17],
        [21.5, 0],
      ]),
      finish,
      14,
    ).translateY(y * UNIT);
  const all = group(core, sheath, line(0.24, 'artery'), line(-0.24, 'vein'));
  all.rotation.z = -DISC;
  return all;
}

/** A strap that leaves the wall ahead of the widest part of the eye and runs back to the nerve. */
function rectus(bearing: number) {
  const out = new THREE.Vector3(0, Math.cos(bearing), Math.sin(bearing));
  const across = new THREE.Vector3(0, -Math.sin(bearing), Math.cos(bearing));
  const on = (deg: number, lift: number) =>
    out
      .clone()
      .multiplyScalar(Math.sin(rad(deg)) * (11.75 + lift))
      .setX(Math.cos(rad(deg)) * (11.75 + lift));
  const path = new THREE.CatmullRomCurve3([
    on(116, 0),
    on(104, 0.05),
    on(90, 0.35),
    on(74, 0.7),
    on(58, 1.1),
    new THREE.Vector3(12.5, -2.4, 0).addScaledVector(out, 6.4),
    new THREE.Vector3(19.5, -5.1, 0).addScaledVector(out, 3.1),
  ]);
  const ring =
    (t: number, size = 1): Ring =>
    (phi) => {
      const p = path.getPoint(t);
      const half = THREE.MathUtils.lerp(4.9, 1.5, smooth(t, 0.35, 1)) * size;
      const thick = (0.42 + 1.5 * smooth(t, 0.1, 0.5) - 1.1 * smooth(t, 0.7, 1)) * size;
      const v = Math.cos(phi);
      // Coarse bundles running the length of the muscle, fading out into the flat tendon.
      const bundle = 1 + 0.1 * Math.cos(phi * 14) * smooth(t, 0.16, 0.3);
      const up = Math.sign(Math.sin(phi)) * Math.abs(Math.sin(phi)) ** 0.7;
      const reach = p.length() + (0.5 + 0.5 * up * bundle) * thick;
      return p
        .addScaledVector(across, v * half)
        .setLength(reach)
        .toArray();
    };
  const strap = (from: number, to: number, rows: number, finish: Finish) => {
    const t = Array.from({ length: rows + 1 }, (_, i) => from + ((to - from) * i) / rows);
    return skin(
      [ring(from, 0.001), ring(from, 0.94), ...t.map((v) => ring(v)), ring(to, 0.94), ring(to, 0.001)],
      56,
      finish,
    );
  };
  return spread(
    group(strap(0, 0.19, 5, 'fibrous'), strap(0.19, 1, 22, 'muscle')),
    0,
    out.y * 1.1,
    out.z * 1.1,
  );
}

/** Where the light starts: its height on the cornea, the refraction points, and the fovea. */
const HEIGHTS = [2.0, 1.2, 0.4, -0.4, -1.2, -2.0];
const EDGE = -31;
function ray(height: number, near: number): THREE.Vector3[] {
  const cornea = -4.86 - Math.sqrt(7.8 ** 2 - height ** 2);
  // Equal steps of `near` are equal steps of focusing power, as in dioptres.
  const source = cornea - 13 / Math.max(near, 0.015);
  const start = Math.max(EDGE, source);
  const squeeze = 1 - 0.2 * near;
  const knots: [number, number][] = [
    [start, (height * (start - source)) / (cornea - source)],
    [cornea, height],
    [LENS, height * 0.7 * squeeze],
    [9.75, 0],
  ];
  // Points crowd each bend, so the spline is straight between surfaces and turns only at them.
  return knots
    .flatMap(([x, y], i) => {
      const next = knots[i + 1];
      if (!next) return [[x, y]];
      return [0, 0.03, 0.35, 0.65, 0.97].map((t) => [x + (next[0] - x) * t, y + (next[1] - y) * t]);
    })
    .map(([x, y]) => new THREE.Vector3(x * UNIT, y * UNIT, 0.05));
}

export default function build(): ExhibitModel {
  const sides = [0, 90, 180, 270].map((d) => rectus(rad(d)));
  const aperture = iris();
  const muscle = ciliary();
  const rays = HEIGHTS.map(
    (h) =>
      new Flow(
        ray(h, 0).map((p) => p.toArray()),
        46,
        0.02,
        'light',
      ),
  );
  const object = mesh(new THREE.SphereGeometry(0.16, 32, 20), 'light');

  return {
    parts: {
      cornea: cornea(),
      iris: aperture,
      'ciliary-body': muscle,
      zonules: zonules(),
      lens: lens(),
      vitreous: vitreous(),
      'retinal-vessels': vessels(),
      retina: layer(
        () => 10.02,
        (d) => 9.6 + 0.26 * pit(d),
        rad(115),
      ),
      choroid: layer(
        () => 10.55,
        () => 10.07,
        rad(116),
      ),
      sclera: layer(
        () => 11.6,
        (d) => 10.62 + 0.4 * smooth(-d.x, -0.2, 0.8),
        rad(149.3),
      ),
      'optic-nerve': nerve(),
      'rectus-muscles': group(...sides),
    },
    motion: {
      cutaway: true,
      show: [
        'cornea',
        'iris',
        'ciliary-body',
        'zonules',
        'lens',
        'retina',
        'retinal-vessels',
        'choroid',
        'sclera',
        'optic-nerve',
      ],
      frame: new THREE.Box3(new THREE.Vector3(-5.1, -2.1, -2), new THREE.Vector3(3.2, 2.1, 0.4)),
      extras: group(object, ...rays),
      tick(phase, parts) {
        // Far for three seconds, one to refocus, near for three, one to relax.
        const beat = phase % 8;
        const near = smooth(beat, 3, 4) - smooth(beat, 7, 8);
        aperture.morphTargetInfluences?.fill(near);
        muscle.morphTargetInfluences?.fill(near);
        parts.lens.scale.set(1 + 0.2 * near, 1 - 0.07 * near, 1 - 0.07 * near);
        parts.zonules.scale.set(1, 1 - 0.07 * near, 1 - 0.07 * near);
        rays.forEach((r, i) => {
          r.bend(ray(HEIGHTS[i], near));
          r.run(phase * 0.22);
        });
        const source = -12.66 - 13 / Math.max(near, 0.015);
        object.position.set(source * UNIT, 0, 0.05);
        object.scale.setScalar(Math.max(smooth(source, EDGE - 3, EDGE + 2), 1e-3));
        return near < 0.5
          ? 'Looking far: the ciliary muscle rests, the fibres pull tight and the lens is held flat.'
          : 'Looking near: the ciliary muscle closes in, the fibres slacken and the lens grows rounder.';
      },
    },
  };
}
