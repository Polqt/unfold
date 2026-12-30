import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Mode, Shown, ShownPart } from '../exhibits/schema';
import { type Finish, finishes } from './finishes';
import type { ExhibitModel } from './geometry';
import { clamp, frameTime, resist, Spring, smooth, staged } from './motion';

const INK = new THREE.Color(0x23221f);
const ACCENT = new THREE.Color(0x2340c7);
const FOV = 26;
const RAD = Math.PI / 180;
/** The sides a drawing can show, as directions in the object's own frame. */
export const FACES = { front: [0, 0, 1], side: [1, 0, 0], top: [0, 1, 0] } as const;
export type Face = keyof typeof FACES;
/** Limits of the camera: elevation in radians, and zoom as a logarithm so both ways feel alike. */
const TILT = [-85 * RAD, 88 * RAD] as const;
const ZOOM = [Math.log(0.35), Math.log(3)] as const;

/** How near the camera is, as a share of its normal distance. */
const lens = (flat: number) => 1 - 0.985 * clamp(flat);

interface Part {
  spec: ShownPart;
  node: THREE.Group;
  meshes: { mesh: THREE.Mesh; rest: THREE.Vector3; box: THREE.Box3; spread?: THREE.Vector3 }[];
  surfaces: { material: THREE.MeshStandardMaterial; opacity: number; color: THREE.Color }[];
  line: THREE.LineBasicMaterial;
  /** Below 1 where edges are so many that at full weight they would fill in the shape. */
  weight: number;
  solid: Spring;
  outline: Spring;
  accent: Spring;
}

export interface Label {
  id: string;
  x: number;
  y: number;
}

export interface StageOptions {
  reducedMotion: boolean;
  onHover(id: string | null): void;
  onPick(id: string | null): void;
  onFrame(): void;
  onCaption(text: string): void;
}

/**
 * The exhibit engine. State is a handful of targets (mode, explosion, selection, camera); every
 * visible quantity is a spring chasing its target, so any input can interrupt any other.
 */
/** Growth rings about an off-centre heart, and fibres along the board. Fades out before it shimmers. */
const WOOD = `
uniform float uGrain;
varying vec3 vGrain;
float woodHash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float woodNoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 o = vec2(0.0, 1.0);
  return mix(
    mix(mix(woodHash(i), woodHash(i + o.yxx), f.x), mix(woodHash(i + o.xyx), woodHash(i + o.yyx), f.x), f.y),
    mix(mix(woodHash(i + o.xxy), woodHash(i + o.yxy), f.x), mix(woodHash(i + o.xyy), woodHash(i + o.yyy), f.x), f.y),
    f.z);
}
float wood() {
  if (uGrain == 0.0 || vGrain.x == 0.0) return 1.0;
  float rings = (length(vGrain.yz) + 0.16 * woodNoise(vec3(vGrain.x * 0.7, vGrain.yz * 1.6))) * 16.0;
  float ring = fract(rings);
  ring = ring * ring * (1.0 - smoothstep(0.86, 1.0, ring)) * (1.0 - smoothstep(0.25, 0.7, fwidth(rings)));
  vec3 fibre = vec3(vGrain.x * 2.5, vGrain.yz * 70.0);
  float fine = (woodNoise(fibre) - 0.5) * (1.0 - smoothstep(0.4, 1.2, length(fwidth(fibre.yz))));
  float broad = woodNoise(vec3(vGrain.x * 0.5, vGrain.yz * 5.0)) - 0.5;
  return 1.0 + uGrain * (0.09 - 0.34 * ring + 0.2 * fine + 0.14 * broad);
}`;

export class Stage {
  readonly parts = new Map<string, Part>();
  mode: Mode = 'unfold';
  selected: string | null = null;
  isolated = false;
  speed = 1;
  playing = false;
  /** Pixels of the canvas covered by interface, excluded from framing. */
  insets = { top: 24, right: 24, bottom: 24, left: 24 };
  stats = { frames: 0, ms: 0, dpr: 1 };

  private renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
  private root = new THREE.Group();
  private ground: THREE.Mesh<THREE.PlaneGeometry, THREE.ShadowMaterial>;
  private sun = new THREE.DirectionalLight(0xfff4e6, 2.4);
  private plane = new THREE.Plane();
  private cutUniform = { value: 0 };
  private hatchUniform = { value: 7 };
  private size = { w: 1, h: 1 };
  private radius: number;
  private frameId = 0;
  /** Settles once the shaders are built. Nothing is drawn before that. */
  readonly ready: Promise<void>;
  private built = false;
  private last = 0;
  private slow = 0;
  private phase = 0;
  /** One more frame of motion is owed after it stops, to put everything exactly at rest. */
  private settling = false;
  private caption = '';
  private observer: ResizeObserver;
  private abort = new AbortController();

  private explode = new Spring(1, 0.7);
  private cut = new Spring(0, 0.8);
  private cutAt = new Spring(0, 0.35);
  private build: Spring;
  private roll = new Spring(0, 0.9);
  private azimuth: Spring;
  private elevation: Spring;
  private zoom = new Spring(1, 0.35);
  /** How far the exhibit is into running, and how visible the things that only exist then are. */
  private running = new Spring(0, 0.5);
  private aside = new Spring(0, 0.4);
  private asides: { material: THREE.MeshStandardMaterial; opacity: number }[] = [];
  // The camera springs its image, not its position: how large the object appears, and how far the
  // subject sits from the axis at that size. Both are linear in screen space, so when they move
  // together every point crosses the screen in a straight line and nothing swings out of view.
  private scale = new Spring(1, 0.9);
  private aim = [new Spring(0, 0.9), new Spring(0, 0.9), new Spring(0, 0.9)];
  /** Moves the subject to the middle of the area the interface leaves free. */
  private shift = [new Spring(0, 0.9), new Spring(0, 0.9)];
  /** From the object, at 0, to a drawing of it, at 1: a very long lens, plain colours and no shadow. */
  private flat = new Spring(0, 0.6);
  private flatUniform = { value: 0 };
  private face: Face = 'front';
  private springs: Spring[];
  /** The springs that change the object itself, as opposed to how it is seen. */
  private shape: Spring[];
  private shadowed = Number.NaN;

  constructor(
    private canvas: HTMLCanvasElement,
    readonly exhibit: Shown,
    private model: ExhibitModel,
    private options: StageOptions,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    // Moving parts rewrite their buffers every frame. Writing over one that is still being drawn holds
    // the picture for over half a second on Direct3D (Windows), so each write gets fresh memory.
    // ponytail: right only for whole buffers, which is all three.js writes unless `updateRanges` is set.
    const gl = this.renderer.getContext();
    gl.bufferSubData = (target: number, _: number, data: AllowSharedBufferSource) =>
      gl.bufferData(target, data, gl.DYNAMIC_DRAW);
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.localClippingEnabled = true;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.shadowMap.autoUpdate = false;

    this.light();
    this.scene.add(this.root, this.sun, this.sun.target);
    this.assemble();

    const whole = this.boxAt(0);
    this.radius = whole.getSize(new THREE.Vector3()).length() / 2;
    const R = this.radius;
    this.sun.position.set(-0.7 * R, 2.4 * R, 1.5 * R);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.radius = 7;
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.012 * R;
    Object.assign(this.sun.shadow.camera, {
      left: -2.6 * R,
      right: 2.6 * R,
      top: 2.6 * R,
      bottom: -2.6 * R,
      near: 0.1 * R,
      far: 8 * R,
    });

    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(14 * R, 14 * R),
      new THREE.ShadowMaterial({ color: 0x3a3128, opacity: 0.2, depthWrite: false }),
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = exhibit.view.ground;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    if (model.motion) {
      model.motion.extras.visible = false;
      this.root.add(model.motion.extras);
      this.finish(model.motion.extras);
    }

    this.build = new Spring(exhibit.steps.length, 0.9);
    this.azimuth = new Spring(exhibit.view.azimuth * RAD, 0.35);
    this.elevation = new Spring(exhibit.view.elevation * RAD, 0.35);
    this.shape = [
      this.explode,
      this.cut,
      this.cutAt,
      this.build,
      this.roll,
      this.running,
      ...[...this.parts.values()].map((p) => p.solid),
    ];
    this.springs = [
      ...this.shape,
      this.azimuth,
      this.elevation,
      this.zoom,
      this.flat,
      this.aside,
      this.scale,
      ...this.aim,
      ...this.shift,
      ...[...this.parts.values()].flatMap((p) => [p.outline, p.accent]),
    ];
    if (exhibit.cutaway) this.cutAt.jump(exhibit.cutaway.initial);

    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(canvas);
    this.resize();
    this.frame();
    for (const s of this.springs) s.jump();
    this.listen();
    this.ready = this.shaders();
  }

  /** Builds the shaders side by side, those of the hidden moving parts too, so no later click waits. */
  private async shaders() {
    await this.renderer.compileAsync(this.scene, this.camera);
    this.built = true;
    this.wake();
  }

  // --- Commands -------------------------------------------------------------------------------

  /** Opening move: arrive unfolded, then come together. */
  intro(to: number) {
    this.explode.jump(this.options.reducedMotion ? to : 1);
    this.frame(1);
    for (const s of [this.scale, ...this.aim, ...this.shift]) s.jump();
    this.explode.settle = 1.2;
    this.setExplode(to, false);
  }

  setExplode(value: number, byHand = true) {
    if (byHand) this.explode.settle = 0.45;
    this.explode.target = clamp(value);
    this.frame();
  }

  setMode(mode: Mode) {
    const drawn = this.mode === 'flat';
    this.mode = mode;
    this.explode.settle = 0.9;
    // A drawing can be of the parts laid out, so it leaves them where they are.
    if (mode !== 'unfold' && mode !== 'flat') this.explode.target = 0;
    const cutting = mode === 'cutaway' || (mode === 'motion' && this.model.motion?.cutaway);
    this.cut.target = cutting ? 1 : 0;
    if (cutting && this.exhibit.cutaway) this.cutAt.target = this.exhibit.cutaway.initial;
    this.build.target = mode === 'build' ? 0 : this.exhibit.steps.length;
    this.playing = mode === 'motion' && !this.options.reducedMotion;
    this.zoom.target = 1;
    this.emphasise();
    this.frame();
    if (mode === 'flat') this.setFlat(1);
    else if (drawn) this.setFlat(0);
  }

  /** Turns to the chosen side as it flattens, and back to the opening view as it regains depth. */
  setFlat(value: number, face = this.face) {
    this.face = face;
    this.flat.target = clamp(value);
    this.azimuth.settle = this.elevation.settle = this.flat.settle;
    this.resetView();
  }

  setCut(value: number) {
    this.cutAt.target = value;
    this.wake();
  }

  setStep(value: number) {
    this.build.target = value;
    this.emphasise();
    this.wake();
  }

  select(id: string | null, isolate = false) {
    if (id !== this.selected) this.zoom.target = 1;
    this.selected = id;
    this.isolated = isolate && id !== null;
    this.emphasise();
    this.frame();
  }

  /** `held` follows a pointer closely and gives a little past the limits. */
  orbit(dx: number, dy: number, held = false) {
    this.azimuth.settle = this.elevation.settle = held ? 0.14 : 0.35;
    this.azimuth.target -= dx;
    this.elevation.target = held
      ? resist(this.elevation.target, dy, ...TILT, 1.9 * RAD)
      : clamp(this.elevation.target + dy, ...TILT);
    this.frame();
  }

  zoomBy(factor: number, held = false) {
    const from = Math.log(this.zoom.target);
    this.zoom.target = Math.exp(
      held ? resist(from, Math.log(factor), ...ZOOM, 0.35) : clamp(from + Math.log(factor), ...ZOOM),
    );
    this.frame();
  }

  /** The object keeps turning at the speed it was let go of, and slows to a stop. */
  private letGo() {
    if (this.options.reducedMotion) {
      this.elevation.target = clamp(this.elevation.target, ...TILT);
    } else {
      this.azimuth.coast(1.3);
      this.elevation.coast(1.3, ...TILT);
    }
    this.zoomBy(1);
  }

  /** Touching a turning object stops it under the finger. */
  private grab() {
    for (const s of [this.azimuth, this.elevation]) {
      s.target = s.value;
      s.settle = 0.14;
    }
    this.frame();
  }

  resetView() {
    const { view } = this.exhibit;
    const turn = 2 * Math.PI;
    let azimuth = view.azimuth * RAD;
    let elevation = view.elevation * RAD;
    if (this.flat.target > 0) {
      const to = new THREE.Vector3(...FACES[this.face]);
      // The side already in view, so that the turn is short.
      if (this.face === 'side' && azimuth < 0) to.negate();
      // A long object may be standing on end.
      to.applyAxisAngle(new THREE.Vector3(0, 0, 1), this.roll.target);
      const level = Math.hypot(to.x, to.z) > 1e-6;
      azimuth += ((level ? Math.atan2(to.x, to.z) : 0) - azimuth) * this.flat.target;
      // Not quite overhead, where up has no meaning.
      const tilt = clamp(Math.asin(clamp(to.y, -1, 1)), -89.9 * RAD, 89.9 * RAD);
      elevation += (tilt - elevation) * this.flat.target;
    }
    this.azimuth.target = azimuth + Math.round((this.azimuth.value - azimuth) / turn) * turn;
    this.elevation.target = elevation;
    this.zoom.target = 1;
    this.frame();
  }

  setPlaying(on: boolean) {
    this.playing = on;
    this.wake();
  }

  wake() {
    if (this.frameId || !this.built) return;
    this.last = performance.now();
    this.frameId = requestAnimationFrame(this.tick);
  }

  /** True when nothing is moving and no frames are being drawn. */
  get idle() {
    return this.frameId === 0;
  }

  get exploded() {
    return this.explode.value;
  }

  /** Screen positions of part anchors, for the annotation layer. */
  labels(ids: string[]): Label[] {
    const v = new THREE.Vector3();
    return ids.flatMap((id) => {
      const p = this.parts.get(id);
      if (!p || p.node.visible === false) return [];
      v.set(...p.spec.anchor);
      // Where paired pieces separate, the label stays with the piece it was anchored to.
      const near = p.meshes.toSorted((a, b) => a.box.distanceToPoint(v) - b.box.distanceToPoint(v))[0];
      if (near?.spread) v.addScaledVector(near.spread, staged(this.explode.value, p.spec.stage));
      p.node.localToWorld(v).project(this.camera);
      return [{ id, x: ((v.x + 1) / 2) * this.size.w, y: ((1 - v.y) / 2) * this.size.h }];
    });
  }

  /** True for assemblies that have no geometry of their own. */
  isGroup(id: string) {
    return !this.parts.get(id)?.meshes.length;
  }

  /** Top and bottom of the whole object on screen, so labels can sit just outside it. */
  extent(): [number, number] {
    const box = this.boxAt(this.explode.value);
    const ys = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
      const v = new THREE.Vector3(
        i & 1 ? box.max.x : box.min.x,
        i & 2 ? box.max.y : box.min.y,
        i & 4 ? box.max.z : box.min.z,
      );
      return ((1 - this.root.localToWorld(v).project(this.camera).y) / 2) * this.size.h;
    });
    return [Math.min(...ys), Math.max(...ys)];
  }

  /** Still image for thumbnails and the no-WebGL fallback. */
  poseForStill(explode: number) {
    this.explode.jump(explode);
    this.frame(explode);
    for (const s of this.springs) s.jump();
    this.wake();
  }

  dispose() {
    cancelAnimationFrame(this.frameId);
    this.frameId = -1;
    this.abort.abort();
    this.observer.disconnect();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) {
        o.geometry.dispose();
        for (const m of [o.material].flat()) m.dispose();
      }
    });
    this.scene.environment?.dispose();
    this.sun.shadow.map?.dispose();
    this.renderer.dispose();
  }

  /** The room reflected in every surface. Drawn on the GPU, so it is lost with the context. */
  private light() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const room = new RoomEnvironment();
    this.scene.environment?.dispose();
    this.scene.environment = pmrem.fromScene(room, 0.04).texture;
    this.scene.environmentIntensity = 0.62;
    room.dispose();
    pmrem.dispose();
  }

  /** After the browser hands back a lost context: three uploads geometry again, the rest is ours. */
  restore() {
    this.light();
    this.shadowed = Number.NaN;
    this.wake();
  }

  // --- Construction ---------------------------------------------------------------------------

  private assemble() {
    const { components, slug } = this.exhibit;
    for (const spec of components) {
      const own = this.model.parts[spec.id];
      if (!own) throw new Error(`${slug}: geometry has no part "${spec.id}"`);
      const node = new THREE.Group();
      node.name = spec.id;
      node.add(own);
      const line = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: 0.4 });
      if (!spec.uncut) line.clippingPlanes = [this.plane];
      this.parts.set(spec.id, {
        spec,
        node,
        line,
        weight: 1,
        meshes: [],
        surfaces: [],
        solid: new Spring(1, 0.4),
        outline: new Spring(1, 0.4),
        accent: new Spring(0, 0.3),
      });
    }
    for (const { spec, node } of this.parts.values()) {
      (spec.parent ? this.parts.get(spec.parent)?.node : this.root)?.add(node);
    }
    this.root.updateMatrixWorld(true);
    for (const part of this.parts.values()) this.dress(part);
  }

  /** Gives a part its materials and drawn edges, and records rest poses for framing. */
  private dress(part: Part) {
    const materials = new Map<Finish, THREE.MeshStandardMaterial>();
    const found: THREE.Mesh[] = [];
    let edges = 0;
    this.model.parts[part.spec.id].traverse((o) => {
      if (o instanceof THREE.Mesh) found.push(o);
    });
    for (const mesh of found) {
      const name: Finish = mesh.userData.finish ?? part.spec.finish;
      let material = materials.get(name);
      if (!material) {
        material = this.material(name, !part.spec.uncut);
        materials.set(name, material);
        part.surfaces.push({ material, opacity: finishes[name].opacity ?? 1, color: material.color.clone() });
      }
      mesh.material = material;
      mesh.userData.id = part.spec.id;
      mesh.castShadow = mesh.receiveShadow = !finishes[name].opacity;
      // A sculpted surface has no edges to draw, only the grid it was cut from.
      if (!mesh.userData.smooth) {
        const outline = new THREE.EdgesGeometry(mesh.geometry, 32);
        mesh.add(new THREE.LineSegments(outline, part.line));
        edges += outline.attributes.position.count / 2;
      }
      part.meshes.push({
        mesh,
        rest: mesh.position.clone(),
        box: new THREE.Box3().setFromObject(mesh),
        spread: mesh.userData.spread,
      });
    }
    part.weight = Math.min(1, Math.sqrt(1500 / Math.max(edges, 1)));
  }

  private finish(extras: THREE.Object3D) {
    extras.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !o.userData.finish) return;
      const material = this.material(o.userData.finish, false);
      o.material = material;
      this.asides.push({ material, opacity: material.opacity });
    });
  }

  private material(name: Finish, clipped: boolean) {
    const { opacity = 1, grain = 0, ...rest } = finishes[name];
    const m = new THREE.MeshStandardMaterial({
      ...rest,
      opacity,
      transparent: true,
      side: THREE.DoubleSide,
      // Only clear parts need their backs drawn before their fronts, at twice the cost.
      forceSinglePass: opacity === 1,
      clippingPlanes: clipped ? [this.plane] : [],
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    // Closed solids show their back faces only where the section plane opens them. Painting those
    // flat and hatched reads as a cut face, with no stencil passes.
    // ponytail: assumes parts do not interpenetrate; use stencil caps if one ever has to.
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uCut = this.cutUniform;
      shader.uniforms.uHatch = this.hatchUniform;
      shader.uniforms.uFlat = this.flatUniform;
      shader.uniforms.uGrain = { value: grain };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute vec3 grain;\nvarying vec3 vGrain;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGrain = grain;');
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>\nuniform float uCut;\nuniform float uHatch;\nuniform float uFlat;\n${WOOD}`,
        )
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= wood();')
        .replace(
          '#include <dithering_fragment>',
          `#include <dithering_fragment>
          if (uFlat > 0.0) {
            // Its own colour without light, and a line where the surface turns out of sight.
            vec3 plain = sRGBTransferOETF(vec4(diffuseColor.rgb, 1.0)).rgb;
            float facing = abs(dot(normal, normalize(vViewPosition)));
            float edge = 1.0 - smoothstep(1.5, 3.5, facing / max(fwidth(facing), 1e-5));
            gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(plain, vec3(0.137, 0.133, 0.122), edge * 0.75), uFlat);
          }
          if (uCut > 0.02 && !gl_FrontFacing) {
            float w = uHatch;
            float d = abs(mod(gl_FragCoord.x + gl_FragCoord.y, w) - w * 0.5);
            float line = 1.0 - smoothstep(0.0, 1.2, d);
            vec3 face = mix(sRGBTransferOETF(vec4(diffuse, 1.0)).rgb, vec3(0.97, 0.96, 0.93), 0.5);
            gl_FragColor = vec4(mix(face, face * 0.62, line), opacity);
          }`,
        );
    };
    m.customProgramCacheKey = () => 'unfold-section';
    return m;
  }

  // --- Framing --------------------------------------------------------------------------------

  private lineage(id: string): Part[] {
    const out: Part[] = [];
    for (let p = this.parts.get(id); p; p = p.spec.parent ? this.parts.get(p.spec.parent) : undefined)
      out.push(p);
    return out;
  }

  private within(id: string, ancestor: string) {
    return this.lineage(id).some((p) => p.spec.id === ancestor);
  }

  /** Bounds of the object, or one component with its children, at a given explosion. */
  private boxAt(explode: number, id?: string) {
    const out = new THREE.Box3();
    for (const part of this.parts.values()) {
      if (id && !this.within(part.spec.id, id)) continue;
      const shift = new THREE.Vector3();
      for (const p of this.lineage(part.spec.id)) {
        shift.addScaledVector(new THREE.Vector3(...p.spec.explode), staged(explode, p.spec.stage));
      }
      const own = staged(explode, part.spec.stage);
      for (const m of part.meshes) {
        const box = m.box.clone().translate(shift);
        if (m.spread) box.translate(m.spread.clone().multiplyScalar(own));
        out.union(box);
      }
    }
    return out;
  }

  /** Aims the camera so the current subject fills the free area of the canvas. */
  private frame(explode = this.explode.target) {
    const { w, h } = this.size;
    // Long objects stand on end in a tall window, whichever end reads better on top.
    const portrait = h > w * 1.05 ? this.exhibit.view.portrait : 'same';
    const upright = portrait === 'upright' || (this.mode === 'motion' && this.model.motion?.upright);
    this.roll.target = portrait === 'inverted' ? -Math.PI / 2 : upright ? Math.PI / 2 : 0;

    const motion = this.mode === 'motion' && !this.selected ? this.model.motion : undefined;
    const box = motion ? motion.frame : this.boxAt(explode, this.selected ?? undefined);
    const turn = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), this.roll.target);
    const corners = [0, 1, 2, 3, 4, 5, 6, 7].map((i) =>
      new THREE.Vector3(
        i & 1 ? box.max.x : box.min.x,
        i & 2 ? box.max.y : box.min.y,
        i & 4 ? box.max.z : box.min.z,
      ).applyQuaternion(turn),
    );
    const centre = corners[0].clone().add(corners[7]).multiplyScalar(0.5);

    const back = this.direction(this.azimuth.target, this.elevation.target);
    const right = new THREE.Vector3(0, 1, 0).cross(back).normalize();
    const up = back.clone().cross(right);
    const { top, bottom, left, right: insetRight } = this.insets;
    const freeW = Math.max(w - left - insetRight, w * 0.15) / w;
    const freeH = Math.max(h - top - bottom, h * 0.15) / h;
    const tanV = Math.tan((FOV * RAD) / 2);
    const tanH = tanV * (w / h);
    // The free area is off centre, and the nearer a corner, the further that carries it.
    const offX = (left - insetRight) / w;
    const offY = (bottom - top) / h;
    let d = 0;
    for (const c of corners) {
      c.sub(centre);
      const depth = c.dot(back) * lens(this.flat.target);
      const x = c.dot(right) / tanH;
      const y = c.dot(up) / tanV;
      d = Math.max(
        d,
        (depth * (freeW + offX) + x) / freeW,
        (depth * (freeW - offX) - x) / freeW,
        (depth * (freeH + offY) + y) / freeH,
        (depth * (freeH - offY) - y) / freeH,
      );
    }
    // A selected part keeps some of its surroundings in view.
    d *= (this.selected ? 1.55 : 1) * this.zoom.target;
    // Coming apart, the camera makes room before the parts need it. Otherwise it takes its time.
    const settle = explode > this.explode.value ? 0.25 : 0.9;
    for (const s of [this.scale, ...this.aim, ...this.shift]) s.settle = settle;
    this.shift[0].target = -offX * tanH;
    this.shift[1].target = -offY * tanV;
    this.scale.target = this.radius / d;
    // Kept in the object's own frame, so standing it upright cannot carry the subject away.
    centre.applyQuaternion(turn.invert());
    centre.toArray().forEach((at, i) => {
      this.aim[i].target = at / d;
    });
    this.wake();
  }

  private direction(az: number, el: number) {
    return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  }

  /** Refits after the canvas or `insets` change. */
  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.size = { w, h };
    this.stats.dpr =
      this.stats.dpr === 1 ? Math.min(devicePixelRatio, 2) : Math.min(this.stats.dpr, devicePixelRatio);
    this.applySize();
    this.frame();
  }

  private applySize() {
    const { w, h } = this.size;
    this.renderer.setPixelRatio(this.stats.dpr);
    this.renderer.setSize(w, h, false);
    this.hatchUniform.value = 7 * this.stats.dpr;
    this.camera.aspect = w / h;
  }

  // --- Emphasis -------------------------------------------------------------------------------

  /** Decides which parts are solid, which are line drawings, and which are hidden. */
  private emphasise() {
    const focus = this.selected;
    const running = this.mode === 'motion' ? this.model.motion?.show : undefined;
    this.running.target = running ? 1 : 0;
    this.aside.target = running && !focus ? 1 : 0;
    for (const p of this.parts.values()) {
      const { id } = p.spec;
      const chosen = focus !== null && this.within(id, focus);
      const lit = focus ? chosen : !running || running.includes(id);
      p.solid.target = lit ? 1 : 0;
      // A close-up drops the other parts entirely: their outlines would cross it at random.
      const hidden = this.isolated || (!focus && this.model.motion?.cutaway);
      p.outline.target = lit ? 1 : hidden ? 0 : focus ? 0.55 : 0.4;
      p.accent.target = chosen ? 1 : 0;
    }
  }

  // --- Frame loop -----------------------------------------------------------------------------

  private tick = (now: number) => {
    const elapsed = now - this.last;
    const spent = frameTime(elapsed, this.stats.ms);
    const dt = spent / 1000;
    this.stats.ms = elapsed;
    this.last = now;
    if (this.options.reducedMotion) for (const s of this.springs) s.jump();
    else {
      for (const s of this.springs) {
        s.step(dt);
        // Before drawing, so that the last frame shows the exact end position.
        s.resting();
      }
    }

    const { motion } = this.model;
    if (motion && (this.mode === 'motion' || this.running.value > 0 || this.settling)) {
      this.settling = this.running.value > 0;
      if (this.playing) this.phase += dt * this.speed;
      const nodes = Object.fromEntries([...this.parts].map(([id, p]) => [id, p.node]));
      const caption = motion.tick(this.phase, nodes, this.running.value);
      if (this.mode === 'motion' && caption !== this.caption) {
        this.caption = caption;
        this.options.onCaption(caption);
      }
    }

    this.pose();
    // Shadows change with the object, not with the camera.
    const shape = this.shape.reduce((sum, s, i) => sum + s.value * (i + 1), this.phase);
    this.renderer.shadowMap.needsUpdate = shape !== this.shadowed;
    this.shadowed = shape;
    this.renderer.render(this.scene, this.camera);
    this.options.onFrame();
    this.measure(spent);

    // Asked again, because a callback may have moved a target.
    const still = this.springs.every((s) => s.resting());
    this.frameId = still && !this.playing ? 0 : requestAnimationFrame(this.tick);
  };

  private pose() {
    const e = this.explode.value;
    const steps = this.build.value;
    const lift = this.radius * 0.45;
    // Light reaches enclosed parts through a cut, a gap, or walls that have faded.
    let shell = 1;
    for (const p of this.parts.values()) if (!p.spec.enclosed) shell = Math.min(shell, p.solid.value);
    const lit = 0.04 + 0.96 * clamp(Math.max(e * 6, this.cut.value, 1 - shell));
    for (const p of this.parts.values()) {
      const { spec, node } = p;
      const open = staged(e, spec.stage);
      const arrived = spec.step === undefined ? 1 : smooth(steps - spec.step + 1);
      node.position.set(...spec.explode).multiplyScalar(open);
      if (spec.step) node.position.y += lift * (1 - arrived);
      for (const m of p.meshes) if (m.spread) m.mesh.position.copy(m.rest).addScaledVector(m.spread, open);

      const solid = p.solid.value * arrived;
      for (const s of p.surfaces) {
        // Clear parts turn opaque under the section plane, so the cut reads.
        const full = spec.uncut ? s.opacity : s.opacity + (1 - s.opacity) * this.cut.value;
        if (spec.enclosed) s.material.color.copy(s.color).multiplyScalar(lit);
        s.material.opacity = Math.max(solid * full, 0);
        s.material.depthWrite = s.material.opacity > 0.6;
        s.material.visible = s.material.opacity > 0.004;
      }
      p.line.opacity = clamp(
        p.outline.value * arrived * (0.34 + 0.5 * p.accent.value + 0.35 * this.flat.value) * p.weight,
      );
      p.line.color.copy(INK).lerp(ACCENT, p.accent.value);
      p.line.visible = p.line.opacity > 0.004;
      for (const { mesh } of p.meshes) {
        mesh.castShadow =
          solid > 0.5 && !(finishes[(mesh.userData.finish ?? spec.finish) as Finish].opacity ?? 0);
        mesh.renderOrder = solid > 0.98 && mesh.castShadow ? 0 : 1;
      }
    }

    for (const { material, opacity } of this.asides) material.opacity = opacity * this.aside.value;
    if (this.model.motion) this.model.motion.extras.visible = this.aside.value > 0.004;

    this.root.rotation.z = this.roll.value;
    const upright = Math.abs(Math.sin(this.roll.value));
    this.ground.material.opacity = 0.2 * (1 - upright) * (1 - this.flat.value);
    this.ground.visible = upright < 0.99 && this.flat.value < 0.99;

    const c = this.exhibit.cutaway;
    this.cutUniform.value = this.cut.value;
    this.flatUniform.value = clamp(this.flat.value);
    if (c) {
      // Off means parked in front of the object, so entering a cutaway sweeps the plane in.
      const parked = c.from + (c.from - c.to) * 0.2;
      const at = parked + (this.cutAt.value - parked) * this.cut.value;
      this.root.updateMatrixWorld();
      this.plane.normal
        .set(...c.normal)
        .normalize()
        .negate();
      this.plane.constant = this.cut.value < 0.001 ? 1e6 : at;
      this.plane.applyMatrix4(this.root.matrixWorld);
    } else this.plane.set(new THREE.Vector3(0, 1, 0), 1e6);

    const d = this.radius / this.scale.value;
    const back = this.direction(this.azimuth.value, this.elevation.value);
    const look = new THREE.Vector3(...this.aim.map((s) => s.value * d)).applyAxisAngle(
      new THREE.Vector3(0, 0, 1),
      this.roll.value,
    );
    const right = new THREE.Vector3(0, 1, 0).cross(back).normalize();
    look.addScaledVector(right, this.shift[0].value * d);
    look.addScaledVector(back.clone().cross(right), this.shift[1].value * d);
    // Stepping back and narrowing the view by the same amount keeps the size and loses the depth.
    const near = lens(this.flat.value);
    const away = d / near;
    this.camera.position.copy(look).addScaledVector(back, away);
    this.camera.fov = (2 * Math.atan(Math.tan((FOV * RAD) / 2) * near)) / RAD;
    this.camera.near = Math.max(d * 0.03, away - this.radius * 14);
    this.camera.far = away + this.radius * 14;
    this.camera.updateProjectionMatrix();
    this.camera.lookAt(look);
    this.camera.updateMatrixWorld();
  }

  /** Lowers resolution if the device cannot keep up. */
  private measure(ms: number) {
    this.stats.frames++;
    // Very slow frames count for more, so the slowest devices do not wait longest.
    this.slow = ms > 26 ? this.slow + Math.max(1, ms / 50) : Math.max(0, this.slow - 0.5);
    if (this.slow > 24 && this.stats.dpr > 0.8) {
      this.stats.dpr = Math.max(0.75, this.stats.dpr * 0.75);
      this.slow = 0;
      this.applySize();
    }
  }

  // --- Input ----------------------------------------------------------------------------------

  /** Components under a point, nearest first, ignoring outlines and cut-away material. */
  private under(x: number, y: number) {
    const r = this.canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(
      new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2),
      this.camera,
    );
    const meshes = [...this.parts.values()]
      .filter((p) => p.solid.target > 0.5 && p.line.opacity > 0.05)
      .flatMap((p) => p.meshes.map((m) => m.mesh));
    const ids = ray
      .intersectObjects(meshes, false)
      .filter(
        (h) => this.parts.get(h.object.userData.id)?.spec.uncut || this.plane.distanceToPoint(h.point) > 0,
      )
      .map((h) => h.object.userData.id as string);
    return [...new Set(ids)];
  }

  private listen() {
    const { canvas } = this;
    const { signal } = this.abort;
    const pointers = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let pinch = 0;

    const spreadOf = () => {
      const [a, b] = [...pointers.values()];
      return Math.hypot(a.x - b.x, a.y - b.y);
    };

    canvas.addEventListener(
      'pointerdown',
      (e) => {
        if (pointers.size === 2) return;
        canvas.setPointerCapture(e.pointerId);
        if (!pointers.size) {
          moved = 0;
          this.grab();
        }
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) {
          pinch = spreadOf();
          moved = 99;
        }
        this.options.onHover(null);
      },
      { signal },
    );
    canvas.addEventListener(
      'pointermove',
      (e) => {
        const p = pointers.get(e.pointerId);
        if (!p) {
          if (e.pointerType === 'mouse') this.options.onHover(this.under(e.clientX, e.clientY)[0] ?? null);
          return;
        }
        const dx = e.clientX - p.x;
        const dy = e.clientY - p.y;
        p.x = e.clientX;
        p.y = e.clientY;
        moved += Math.abs(dx) + Math.abs(dy);
        if (pointers.size === 2) {
          const s = spreadOf();
          this.zoomBy(pinch / s, true);
          pinch = s;
        } else if (moved > 5) {
          const k = Math.PI / Math.min(this.size.w, this.size.h, 700);
          this.orbit(dx * k, dy * k, true);
        }
      },
      { signal },
    );
    const release = (e: PointerEvent) => {
      if (!pointers.delete(e.pointerId)) return;
      if (!pointers.size) this.letGo();
      if (moved > 5 || e.type === 'pointercancel') return;
      const hits = this.under(e.clientX, e.clientY);
      // Clicking a selected part again reaches for whatever is behind it.
      const next = hits[0] === this.selected && hits.length > 1 ? hits[1] : hits[0];
      this.options.onPick(next ?? null);
    };
    canvas.addEventListener('pointerup', release, { signal });
    canvas.addEventListener('pointercancel', release, { signal });
    canvas.addEventListener('pointerleave', () => this.options.onHover(null), { signal });
    canvas.addEventListener(
      'wheel',
      (e) => {
        // Plain scrolling belongs to the page; ctrl covers trackpad pinch.
        if (!e.ctrlKey && !e.metaKey && !canvas.dataset.wheel) return;
        e.preventDefault();
        this.zoomBy(Math.exp(clamp(e.deltaY, -60, 60) * (e.ctrlKey ? 0.008 : 0.0022)));
      },
      { signal, passive: false },
    );
  }
}
