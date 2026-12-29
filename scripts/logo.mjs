// Models the logo and renders every image of it: the six letters, the icons and the sharing picture.
// Usage: bun dev (in another terminal), then: bun logo
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const SITE = process.env.SITE ?? 'http://localhost:4321';

/** Runs in the browser. Letters are drawn here, not set in a font: units are a tenth of the letter height. */
async function draw() {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const { PI } = Math;

  const path = (points) => new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const letters = {
    U() {
      const s = new THREE.Shape()
        .moveTo(0, 11)
        .lineTo(0, 4.6)
        .absarc(4.6, 4.6, 4.6, PI, 2 * PI);
      return s
        .lineTo(9.2, 11)
        .lineTo(6.1, 11)
        .lineTo(6.1, 4.6)
        .absarc(4.6, 4.6, 1.5, 0, PI, true)
        .lineTo(3.1, 11);
    },
    n() {
      const s = new THREE.Shape()
        .moveTo(0, 0)
        .lineTo(0, 7.6)
        .lineTo(4.2, 7.6)
        .absarc(4.2, 3.4, 4.2, PI / 2, 0, true);
      return s.lineTo(8.4, 0).lineTo(5.4, 0).lineTo(5.4, 3.6).absarc(4.2, 3.6, 1.2, 0, PI).lineTo(3, 0);
    },
    f() {
      const s = new THREE.Shape()
        .moveTo(1.3, 0)
        .lineTo(1.3, 4.9)
        .lineTo(0, 4.9)
        .lineTo(0, 7.4)
        .lineTo(1.3, 7.4);
      s.lineTo(1.3, 7.7)
        .absarc(4.6, 7.7, 3.3, PI, PI / 2, true)
        .lineTo(6.2, 11)
        .lineTo(6.2, 8.5)
        .lineTo(5.1, 8.5);
      return s
        .absarc(5.1, 7.7, 0.8, PI / 2, PI)
        .lineTo(4.3, 7.4)
        .lineTo(6.2, 7.4)
        .lineTo(6.2, 4.9)
        .lineTo(4.3, 4.9)
        .lineTo(4.3, 0);
    },
    o() {
      const s = new THREE.Shape().absellipse(4.4, 3.8, 4.4, 4, 0, 2 * PI);
      s.holes.push(new THREE.Path().absellipse(4.4, 3.8, 1.4, 1.35, 0, 2 * PI, true));
      return s;
    },
    l: () =>
      path([
        [0, 0],
        [3, 0],
        [3, 11],
        [0, 11],
      ]),
    d() {
      const s = new THREE.Shape().moveTo(8.5, 0).lineTo(8.5, 11).lineTo(5.5, 11).lineTo(5.5, 7.66);
      s.absellipse(4.3, 3.8, 4.3, 4, 1.28, 2 * PI - 1.28).lineTo(5.5, 0);
      s.holes.push(new THREE.Path().absellipse(4.35, 3.8, 1.35, 1.35, 0, 2 * PI, true));
      return s;
    },
  };
  const solid = (shape, depth = 3.2) =>
    new THREE.ExtrudeGeometry(shape, {
      depth,
      curveSegments: 40,
      bevelSize: 0.34,
      bevelOffset: -0.12,
      bevelThickness: 0.34,
      bevelSegments: 8,
    }).translate(0, 0, -depth / 2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(-14, 26, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 120 });
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  const camera = new THREE.OrthographicCamera();

  /** Draws only `things`, cropped to what they cover, and says where that is. */
  const shoot = (thing, scale, box) => {
    scene.add(thing);
    thing.updateMatrixWorld(true);
    const b = box ?? new THREE.Box3().setFromObject(thing, true).expandByScalar(0.12);
    const [w, h] = [b.max.x - b.min.x, b.max.y - b.min.y];
    renderer.setSize(Math.round(w * scale), Math.round(h * scale));
    Object.assign(camera, {
      left: b.min.x,
      right: b.max.x,
      top: b.max.y,
      bottom: b.min.y,
      near: -60,
      far: 60,
    });
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    scene.remove(thing);
    return { x: b.min.x, y: b.max.y, w, h };
  };

  // Middle grey, so the page can colour the letters: darker shades the colour, lighter lights it.
  const clay = new THREE.MeshStandardMaterial({ color: 0x8a8a8a, roughness: 0.38 });
  scene.environmentIntensity = 0.5;
  const word = [];
  let x = 0;
  for (const [i, letter] of [...'Unfold'].entries()) {
    const mesh = new THREE.Mesh(solid(letters[letter]()), clay);
    const { max } = new THREE.Box3().setFromObject(mesh);
    mesh.geometry.translate(-max.x / 2, 0, 0);
    // Each stands a little differently, like toys on a shelf.
    mesh.rotation.set(
      0.2,
      [-0.42, -0.36, -0.44, -0.34, -0.42, -0.36][i],
      [0.03, -0.02, 0.02, -0.03, 0.02, -0.02][i],
    );
    mesh.position.x = x + max.x / 2;
    x += max.x + 0.75;
    word.push({ letter, ...shoot(mesh, 60), data: renderer.domElement.toDataURL('image/webp', 0.86) });
  }

  // The icon: the box from the first screen, with the first letter coming out of it.
  scene.environmentIntensity = 0.62;
  const paint = (color, roughness = 0.9) => new THREE.MeshStandardMaterial({ color, roughness });
  const icon = new THREE.Group();
  const board = (w, h, d, px, py, pz, colour, spin = [0, 0, 0]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paint(colour));
    m.position.set(px, py, pz);
    m.rotation.set(...spin);
    m.castShadow = m.receiveShadow = true;
    icon.add(m);
  };
  const [K, IN, FLAP] = [0xcf9559, 0x94622f, 0xe6b57c];
  board(14, 6.4, 0.5, 0, 3.2, 5, K);
  board(14, 6.4, 0.5, 0, 3.2, -5, IN);
  board(0.5, 6.4, 10, -7, 3.2, 0, K);
  board(0.5, 6.4, 10, 7, 3.2, 0, K);
  board(14, 0.5, 10, 0, 0.2, 0, IN);
  board(14, 0.45, 4.6, 0, 5, 6.8, FLAP, [0.75, 0, 0]);
  board(3.4, 0.45, 10, -8.4, 7.1, 0, FLAP, [0, 0, -0.5]);
  board(3.4, 0.45, 10, 8.4, 7.1, 0, FLAP, [0, 0, 0.5]);
  const u = new THREE.Mesh(solid(letters.U(), 3.6), paint(0xdc330f, 0.36));
  u.geometry.translate(-4.6, 0, 0);
  u.castShadow = u.receiveShadow = true;
  u.scale.setScalar(1.36);
  u.position.set(0, 3.2, 0);
  u.rotation.z = -0.1;
  icon.add(u);
  icon.rotation.set(0.42, -0.42, 0, 'XYZ');
  icon.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(icon, true);
  const c = b.getCenter(new THREE.Vector3());
  const half = Math.max(b.max.x - b.min.x, b.max.y - b.min.y) / 2 + 0.2;
  const square = new THREE.Box3(c.clone().subScalar(half), c.clone().addScalar(half));
  const png = (size) => {
    shoot(icon, size / (2 * half), square);
    return renderer.domElement.toDataURL('image/png');
  };
  const icons = { 96: png(96), 512: png(512) };
  // A phone puts this one on its own tile, so it needs a ground and some room.
  renderer.setClearColor(0xf7f6f4, 1);
  square.expandByScalar(half * 0.16);
  shoot(icon, 180 / (2.32 * half), square);
  icons[180] = renderer.domElement.toDataURL('image/png');
  return { word, icons };
}

const browser = await chromium.launch({ args: ['--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
await page.route('http://logo.test/**', (route) => {
  const { pathname } = new URL(route.request().url());
  if (pathname === '/') {
    const imports = { three: '/build/three.module.js', 'three/addons/': '/examples/jsm/' };
    const body = `<script type="importmap">${JSON.stringify({ imports })}</script>`;
    return route.fulfill({ contentType: 'text/html', body });
  }
  return route.fulfill({
    contentType: 'text/javascript',
    body: readFileSync(`node_modules/three${pathname}`),
  });
});
await page.goto('http://logo.test/');
const { word, icons } = await page.evaluate(draw);
mkdirSync('public/logo', { recursive: true });
const save = (file, data) => writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
for (const l of word) save(`public/logo/${l.letter}.webp`, l.data);

// Where each letter sits in the word, in percent, for Word.astro.
const left = Math.min(...word.map((l) => l.x));
const top = Math.max(...word.map((l) => l.y));
const width = Math.max(...word.map((l) => l.x + l.w)) - left;
const height = top - Math.min(...word.map((l) => l.y - l.h));
const pct = (n) => Number((n * 100).toFixed(2));
const places = word.map((l) => ({
  letter: l.letter,
  x: pct((l.x - left) / width),
  y: pct((top - l.y) / height),
  w: pct(l.w / width),
  h: pct(l.h / height),
}));
writeFileSync(
  'src/components/word.json',
  `${JSON.stringify({ ratio: Number((width / height).toFixed(4)), places }, null, 2)}\n`,
);
for (const [size, data] of Object.entries(icons)) save(`public/logo/icon-${size}.png`, data);

// The sharing picture is the first screen itself, once everything has landed.
await page.setViewportSize({ width: 1200, height: 630 });
await page.goto(SITE);
await page.addStyleTag({
  content: `header, .say, astro-dev-toolbar { display: none !important; }
    .hero { min-height: 630px !important; margin: 0 !important; padding: 0 !important; }
    .scene { --w: 1090px !important; }`,
});
await page.waitForTimeout(2500);
await page.screenshot({ path: 'public/logo/share.jpg', type: 'jpeg', quality: 86 });
await browser.close();
