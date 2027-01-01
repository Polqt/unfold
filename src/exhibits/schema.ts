import { z } from 'zod';
import { FINISHES } from '../engine/finishes';

/** The full taxonomy. The interface only shows categories that have a published exhibit. */
export const CATEGORIES = [
  'Architecture',
  'Mechanical Engineering',
  'Electrical Engineering',
  'Electronics and Computing',
  'Science',
  'Physics',
  'Chemistry',
  'Biology and Anatomy',
  'Medicine',
  'Earth Science',
  'Mathematics',
  'History',
  'Agriculture',
  'Carpentry and Tools',
  'Transportation',
  'Aerospace',
  'Everyday Objects',
  'Industrial Design',
  'Manufacturing',
  'Infrastructure',
  'Musical Instruments',
] as const;

export const MODES = ['unfold', 'cutaway', 'motion', 'build'] as const;
/** Every exhibit can also be seen as a drawing and put back together, so manifests do not list those. */
export type Mode = (typeof MODES)[number] | 'flat' | 'puzzle';

const id = z.string().regex(/^[a-z][a-z0-9-]*$/);
const vec3 = z.tuple([z.number(), z.number(), z.number()]);
/** Prose. Claims are cited inline as `[^source-id]`. Scaffolded text cannot be published by accident. */
const prose = z
  .string()
  .min(20)
  .refine((t) => !t.includes('TODO'), 'still has a TODO');

const source = z.strictObject({
  title: z.string(),
  publisher: z.string(),
  url: z.url({ protocol: /^https$/ }),
  licence: z.string(),
});

const component = z.strictObject({
  id,
  name: z.string(),
  parent: id.optional(),
  /** How many of this part the object has. */
  count: z.number().int().positive().default(1),
  finish: z.enum(FINISHES),
  /** Displacement at full explosion, in the parent's frame. */
  explode: vec3,
  /** The slice of the explode control during which this part travels. */
  stage: z.tuple([z.number().min(0), z.number().max(1)]).refine(([a, b]) => a < b),
  /** Label anchor, in the component's own frame. */
  anchor: vec3,
  /** Index into `steps`: when this part arrives in the build sequence. */
  step: z.number().int().nonnegative().optional(),
  /** Drafting convention: solid shafts and balls are drawn whole in section views. */
  uncut: z.boolean().default(false),
  /** Sits in the dark until the object is opened, like the inside of an eye. */
  enclosed: z.boolean().default(false),
  summary: prose,
  purpose: prose,
  material: prose,
  process: prose,
  rationale: prose,
  failure: prose,
  relations: z.array(z.strictObject({ to: id, how: z.string().min(8) })).min(1),
});

export const exhibitSchema = z
  .strictObject({
    slug: id,
    order: z.number(),
    title: z.string(),
    category: z.enum(CATEGORIES),
    /** One sentence, used in listings and as the page lede. */
    summary: z.string().min(40).max(200),
    /** What the model simplifies relative to a real object. */
    fidelity: prose,
    modes: z.array(z.enum(MODES)).min(1),
    view: z.strictObject({
      azimuth: z.number(),
      elevation: z.number().min(-89).max(89),
      /** Long objects stand upright on tall screens. */
      portrait: z.enum(['same', 'upright', 'inverted']).default('same'),
      /** Height of the surface that receives the shadow. */
      ground: z.number(),
    }),
    cutaway: z
      .strictObject({ normal: vec3, from: z.number(), to: z.number(), initial: z.number() })
      .optional(),
    motion: z.strictObject({ title: z.string(), control: z.string(), text: prose }).optional(),
    steps: z.array(z.strictObject({ title: z.string(), text: prose })).default([]),
    overview: z.strictObject({
      what: prose,
      why: prose,
      how: prose,
      making: prose,
      materials: prose,
      science: prose,
      history: prose,
      details: prose,
    }),
    components: z.array(component).min(2),
    sources: z.record(id, source),
  })
  .superRefine((x, ctx) => {
    const fail = (message: string) => ctx.addIssue({ code: 'custom', message });
    const ids = new Set(x.components.map((c) => c.id));
    if (ids.size !== x.components.length) fail('component ids must be unique');

    const parents = new Map(x.components.map((c) => [c.id, c.parent]));
    for (const c of x.components) {
      if (c.parent && !ids.has(c.parent)) fail(`${c.id}: unknown parent "${c.parent}"`);
      const seen = new Set([c.id]);
      for (let p = c.parent; p; p = parents.get(p)) {
        if (seen.has(p)) {
          fail(`${c.id}: parent cycle`);
          break;
        }
        seen.add(p);
      }
      for (const r of c.relations) {
        if (!ids.has(r.to) || r.to === c.id) fail(`${c.id}: bad relation "${r.to}"`);
      }
      if (c.step !== undefined && c.step >= x.steps.length) fail(`${c.id}: step ${c.step} does not exist`);
      if (!citations(Object.values(c).filter((v) => typeof v === 'string')).length)
        fail(`${c.id}: cites no source`);
    }

    const has = (m: (typeof MODES)[number]) => x.modes.includes(m);
    if (has('cutaway') !== !!x.cutaway) fail('cutaway mode needs a cutaway block, and vice versa');
    // The plane enters at `from`. The other way round, the whole object vanishes on the way in.
    const c = x.cutaway;
    if (c && !(c.from > c.initial && c.initial >= c.to))
      fail('a cutaway runs from the front of the object to the back');
    if (has('motion') !== !!x.motion) fail('motion mode needs a motion block, and vice versa');
    if (has('build') !== x.steps.length > 0) fail('build mode needs steps, and vice versa');

    const cited = new Set(citations([JSON.stringify(x)]));
    for (const s of cited) if (!x.sources[s]) fail(`citation [^${s}] has no source`);
    for (const s of Object.keys(x.sources)) if (!cited.has(s)) fail(`source "${s}" is never cited`);
  });

export type Exhibit = z.infer<typeof exhibitSchema>;
export type ExhibitInput = z.input<typeof exhibitSchema>;
export type Component = Exhibit['components'][number];

type Depth = 'purpose' | 'material' | 'process' | 'rationale' | 'failure' | 'relations';
export type ShownPart = Omit<Component, Depth> & Partial<Pick<Component, Depth>>;

/** What the page and the stage can draw: a full exhibit, or a light model with only the essentials. */
export type Shown = Omit<Exhibit, 'components' | 'overview' | 'order'> & {
  components: ShownPart[];
  overview: Pick<Exhibit['overview'], 'what'> & Partial<Exhibit['overview']>;
  /** The file in src/things a light model is in. Those are not held to the exhibit schema. */
  light?: string;
  tint?: string;
};

export function citations(texts: string[]): string[] {
  return texts.flatMap((t) => [...t.matchAll(/\[\^([a-z0-9-]+)\]/g)].map((m) => m[1]));
}
