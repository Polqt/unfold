import * as THREE from 'three';
import { at, box, type ExhibitModel, extruded, group, mesh, tube, turned } from '../../engine/geometry';

// The pen lies along X with its point at -X. One unit is about a centimetre; the length is shortened.
const BALL = 0.07;
const BALL_X = -4.75;

function hexagon(r: number, round: number) {
  const s = new THREE.Shape();
  const corner = (i: number) =>
    new THREE.Vector2(Math.cos((i * Math.PI) / 3), Math.sin((i * Math.PI) / 3)).multiplyScalar(r);
  for (let i = 0; i < 6; i++) {
    const c = corner(i);
    const a = c.clone().lerp(corner(i + 5), round);
    const b = c.clone().lerp(corner(i + 1), round);
    if (i) s.lineTo(a.x, a.y);
    else s.moveTo(a.x, a.y);
    s.quadraticCurveTo(c.x, c.y, b.x, b.y);
  }
  s.closePath();
  return s;
}

function barrel() {
  const s = hexagon(0.44, 0.12);
  s.holes.push(new THREE.Path().absarc(0, 0, 0.3, 0, Math.PI * 2, true));
  return extruded(s, -3.2, 2.6, undefined, 16);
}

function cap() {
  const clip = new THREE.Shape();
  clip.moveTo(-5.2, 0.44);
  clip.lineTo(-5.2, 0.66);
  clip.quadraticCurveTo(-5.2, 0.74, -5.1, 0.74);
  clip.lineTo(-2.85, 0.7);
  clip.lineTo(-2.8, 0.62);
  clip.lineTo(-2.95, 0.6);
  clip.lineTo(-4.75, 0.64);
  clip.lineTo(-4.82, 0.515);
  clip.lineTo(-5.0, 0.49);
  const g = new THREE.ExtrudeGeometry(clip, { depth: 0.26, bevelEnabled: false });
  g.translate(0, 0, -0.13);
  return group(
    turned([
      [-2.65, 0.46],
      [-4.85, 0.44],
      [-5.12, 0.34],
      [-5.12, 0.07],
      [-5.24, 0.07],
      [-5.24, 0.38],
      [-4.95, 0.51],
      [-2.65, 0.53],
    ]),
    mesh(g),
  );
}

/** The brass point: cone, seat for the ball, and the ink bore that feeds it. */
function socket() {
  const seat: [number, number][] = [];
  // The rim closes past the ball's equator, so it cannot fall out.
  for (let i = 0; i <= 12; i++) {
    const a = 2.05 - (i / 12) * (2.05 - 0.42);
    seat.push([BALL_X + (BALL + 0.004) * Math.cos(a), (BALL + 0.004) * Math.sin(a)]);
  }
  return turned([
    ...seat,
    [-4.5, 0.03],
    [-4.46, 0.06],
    [-3.5, 0.06],
    [-3.5, 0.11],
    [-3.9, 0.11],
    [-3.9, 0.17],
    [-4.25, 0.17],
    [-4.72, 0.088],
    [seat[0][0], 0.078],
  ]);
}

const holder = () =>
  turned([
    [-3.92, 0.112],
    [-3.45, 0.112],
    [-3.45, 0.06],
    [-3.0, 0.06],
    [-3.0, 0.162],
    [-2.75, 0.162],
    [-2.75, 0.295],
    [-3.2, 0.295],
    [-3.2, 0.41],
    [-3.3, 0.41],
    [-3.92, 0.2],
  ]);

/** One continuous body of ink, from the reservoir down to the ball. */
const ink = () =>
  turned([
    [0.86, 0],
    [0.9, 0.112],
    [-2.99, 0.112],
    [-2.99, 0.054],
    [-4.46, 0.054],
    [-4.5, 0.026],
    [BALL_X + 0.073, 0.026],
    [BALL_X + 0.074, 0],
  ]);

export default function build(): ExhibitModel {
  const ball = at(mesh(new THREE.SphereGeometry(BALL, 48, 32)), BALL_X, 0, 0);
  const flat = (color: number, opacity = 1) =>
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, side: THREE.DoubleSide });

  // Writing helpers. X is height here: the engine stands the pen up in this mode.
  const contact = BALL_X - BALL;
  const paper = at(box(0.03, 1.5, 0.62, 'paper'), contact - 0.016, 0, 0);
  const trail = mesh(new THREE.PlaneGeometry(0.7, 0.07), 'ink');
  trail.rotation.set(0, -Math.PI / 2, Math.PI / 2, 'YXZ');
  trail.position.set(contact + 0.001, 0.35, 0);
  // Ruled marks on the paper make its travel visible.
  const marks = Array.from({ length: 10 }, () =>
    at(new THREE.Mesh(new THREE.PlaneGeometry(0.004, 0.62), flat(0x8f8a80)), 0, 0, 0),
  );
  for (const m of marks) m.rotation.set(0, -Math.PI / 2, 0);
  // Pits on the ball, so its rolling can be seen.
  const pits = group();
  for (let i = 0; i < 90; i++) {
    const y = 1 - (2 * (i + 0.5)) / 90;
    const a = i * 2.39996;
    const n = new THREE.Vector3(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y));
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.0045, 10), flat(0x182a86, 0.85));
    dot.position.copy(n).multiplyScalar(BALL + 0.0006);
    dot.lookAt(n.clone().multiplyScalar(2));
    pits.add(dot);
  }
  at(pits, BALL_X, 0, 0);
  const drops = Array.from(
    { length: 9 },
    () => new THREE.Mesh(new THREE.CircleGeometry(0.008, 16), flat(0xcfd8ff)),
  );

  return {
    parts: {
      cap: cap(),
      barrel: barrel(),
      'end-plug': turned([
        [2.2, 0],
        [2.2, 0.26],
        [2.24, 0.295],
        [2.605, 0.295],
        [2.605, 0.4],
        [2.7, 0.4],
        [2.78, 0.34],
        [2.78, 0],
      ]),
      refill: group(),
      'ink-tube': tube(-2.99, 2.0, 0.16, 0.12),
      ink: ink(),
      'tip-holder': holder(),
      socket: socket(),
      ball,
    },
    motion: {
      show: ['refill', 'ink', 'socket', 'ball'],
      frame: new THREE.Box3(new THREE.Vector3(-4.88, -0.3, -0.16), new THREE.Vector3(-4.32, 0.3, 0.16)),
      extras: group(paper, trail, pits, ...marks, ...drops),
      cutaway: true,
      upright: true,
      tick(phase) {
        // Rolling without slipping: paper travel equals ball angle times radius.
        const travel = phase * 0.075;
        ball.rotation.z = pits.rotation.z = -travel / BALL;
        marks.forEach((m, i) => {
          const y = ((((i * 0.15 + travel) % 1.5) + 1.5) % 1.5) - 0.75;
          m.position.set(contact + 0.0005, y, 0);
        });
        drops.forEach((d, i) => {
          const t = (i / drops.length + phase * 0.09) % 1;
          d.position.set(-4.2 - t * 0.47, 0, 0.004);
          d.scale.setScalar(Math.sin(Math.PI * t) ** 0.3);
        });
        return 'The paper turns the ball. The ball carries a film of ink out of the socket and lays it down.';
      },
    },
  };
}
