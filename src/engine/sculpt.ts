import * as THREE from 'three';
import type { Finish } from './finishes';
import { mesh, type Vec3 } from './geometry';

/** Signed distance to a surface: negative inside, positive outside. */
export type Field = (x: number, y: number, z: number) => number;

/** Union with a fillet of about `k` where the two meet. */
export const blend = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
/** `a` with `b` hollowed out of it, the rim rounded by about `k`. */
export const carve = (a: number, b: number, k: number) => -blend(-a, b, k);

/** Ellipsoid, tilted by turning about Z. The distance is approximate, exact at the surface. */
export function ellipsoid([cx, cy, cz]: Vec3, [rx, ry, rz]: Vec3, tilt = 0): Field {
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  return (px, py, pz) => {
    const dx = px - cx;
    const dy = py - cy;
    const x = dx * c + dy * s;
    const y = dy * c - dx * s;
    const z = pz - cz;
    const ax = x / rx;
    const ay = y / ry;
    const az = z / rz;
    // Square roots, not Math.hypot: these run millions of times, and hypot is many times slower.
    const k0 = Math.sqrt(ax * ax + ay * ay + az * az);
    const k1 = Math.sqrt((ax / rx) ** 2 + (ay / ry) ** 2 + (az / rz) ** 2);
    return k1 < 1e-9 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1;
  };
}

/** A tube through `points`, whose radius changes evenly from `r0` to `r1`. */
export function vessel(points: Vec3[], r0: number, r1 = r0, samples = 14): Field {
  const line = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))).getPoints(samples);
  // Flat numbers, worked out once: this loop is where the time goes when a sculpted exhibit opens.
  const run = line.slice(0, samples).flatMap((a, i) => {
    const u = line[i + 1].clone().sub(a);
    return [a.x, a.y, a.z, u.x, u.y, u.z, 1 / u.lengthSq()];
  });
  const slope = (r1 - r0) / samples;
  return (x, y, z) => {
    let best = Infinity;
    for (let i = 0, o = 0; i < samples; i++, o += 7) {
      const ax = x - run[o];
      const ay = y - run[o + 1];
      const az = z - run[o + 2];
      const ux = run[o + 3];
      const uy = run[o + 4];
      const uz = run[o + 5];
      const t = Math.min(1, Math.max(0, (ax * ux + ay * uy + az * uz) * run[o + 6]));
      const dx = ax - ux * t;
      const dy = ay - uy * t;
      const dz = az - uz * t;
      const d = Math.sqrt(dx * dx + dy * dy + dz * dz) - (r0 + slope * (i + t));
      if (d < best) best = d;
    }
    return best;
  };
}

/** A meshed field as plain arrays, so that a worker can hand it over without a copy. */
export type Surface = { position: Float32Array; normal: Float32Array; index: Uint32Array };

/**
 * Meshes a signed distance field by surface nets: one vertex per grid cell the surface passes
 * through, pulled onto it. For organic solids that no lathe or extrusion can make.
 */
export function surface(field: Field, lo: Vec3, hi: Vec3, cell: number): Surface {
  const [nx, ny, nz] = lo.map((v, i) => Math.ceil((hi[i] - v) / cell) + 1);
  const value = new Float32Array(nx * ny * nz);
  const at = (i: number, j: number, k: number) => i + nx * (j + ny * k);
  // Only the sign matters away from the surface, so a block whose middle is far from it is filled in
  // one go. ponytail: `far` is twice the block's radius, because the fields are approximate
  // distances. Raise it if a very flat ellipsoid ever comes out with holes.
  const block = 4;
  const mid = (block - 1) / 2;
  const far = 2 * Math.sqrt(3) * mid * cell;
  for (let K = 0; K < nz; K += block)
    for (let J = 0; J < ny; J += block)
      for (let I = 0; I < nx; I += block) {
        const middle = field(lo[0] + (I + mid) * cell, lo[1] + (J + mid) * cell, lo[2] + (K + mid) * cell);
        const skip = Math.abs(middle) > far;
        for (let k = K; k < Math.min(K + block, nz); k++)
          for (let j = J; j < Math.min(J + block, ny); j++) {
            const end = Math.min(I + block, nx);
            for (let i = I; i < end; ) {
              const v = skip ? middle : field(lo[0] + i * cell, lo[1] + j * cell, lo[2] + k * cell);
              // The same allowance along a row: nothing changes sign within half the distance.
              const next = skip ? end : Math.min(end, i + 1 + Math.floor(Math.abs(v) / (2 * cell)));
              while (i < next) value[at(i++, j, k)] = v;
            }
          }
      }

  const corner = Array.from({ length: 8 }, (_, c) => at(c & 1, (c >> 1) & 1, c >> 2));
  const position: number[] = [];
  const normal: number[] = [];
  const vertex = new Int32Array(value.length).fill(-1);
  const e = cell * 0.23; // Wide enough to round the shading of a sharp lip.
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        const first = at(i, j, k);
        let inside = 0;
        for (let c = 0; c < 8; c++) if (value[first + corner[c]] < 0) inside++;
        if (inside === 0 || inside === 8) continue;
        let n = 0;
        const p = [0, 0, 0];
        for (let c = 0; c < 8; c++)
          for (let axis = 0; axis < 3; axis++) {
            if (c & (1 << axis)) continue;
            const o = [c & 1, (c >> 1) & 1, c >> 2];
            const a = value[at(i + o[0], j + o[1], k + o[2])];
            const q = [...o];
            q[axis] = 1;
            const b = value[at(i + q[0], j + q[1], k + q[2])];
            if (a < 0 === b < 0) continue;
            o[axis] = a / (a - b);
            n++;
            for (let m = 0; m < 3; m++) p[m] += o[m];
          }
        const v: Vec3 = [
          lo[0] + (i + p[0] / n) * cell,
          lo[1] + (j + p[1] / n) * cell,
          lo[2] + (k + p[2] / n) * cell,
        ];
        const [x, y, z] = v;
        // The slope, from the four corners of a tetrahedron.
        const s0 = field(x + e, y - e, z - e);
        const s1 = field(x - e, y - e, z + e);
        const s2 = field(x - e, y + e, z - e);
        const s3 = field(x + e, y + e, z + e);
        const g = [s0 - s1 - s2 + s3, s2 - s0 - s1 + s3, s1 - s0 - s2 + s3];
        const l = Math.hypot(g[0], g[1], g[2]) || 1;
        const off = Math.max(-0.25 * cell, Math.min(0.25 * cell, field(x, y, z)));
        vertex[at(i, j, k)] = position.length / 3;
        for (let m = 0; m < 3; m++) {
          position.push(v[m] - (off * g[m]) / l);
          normal.push(g[m] / l);
        }
      }

  // Every grid edge that crosses the surface is shared by four cells: join their vertices.
  const index: number[] = [];
  const step = [1, nx, nx * ny];
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const o = at(i, j, k);
        for (let axis = 0; axis < 3; axis++) {
          const inside = value[o] < 0;
          if (inside === value[o + step[axis]] < 0) continue;
          const u = step[(axis + 1) % 3];
          const w = step[(axis + 2) % 3];
          const [a, b, c, d] = [vertex[o - u - w], vertex[o - w], vertex[o], vertex[o - u]];
          if (inside) index.push(a, b, c, a, c, d);
          else index.push(a, c, b, a, d, c);
        }
      }

  return {
    position: new Float32Array(position),
    normal: new Float32Array(normal),
    index: new Uint32Array(index),
  };
}

/** The mesh of a surface that was worked out here or in a worker. */
export function skinned({ position, normal, index }: Surface, finish?: Finish) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(position, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  g.setIndex(new THREE.BufferAttribute(index, 1));
  const m = mesh(g, finish);
  m.userData.smooth = true;
  return m;
}

/** Meshing takes long enough to freeze a phone, so each solid first lets the page answer the reader. */
export async function sculpted(field: Field, lo: Vec3, hi: Vec3, cell: number, finish?: Finish) {
  await new Promise((done) => setTimeout(done));
  return skinned(surface(field, lo, hi, cell), finish);
}
