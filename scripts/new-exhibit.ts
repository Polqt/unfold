// Usage: bun run new <slug> "<Title>" "<Category>"
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { CATEGORIES } from '../src/exhibits/schema';

const [slug, title, category] = process.argv.slice(2);
const stop = (message: string): never => {
  console.error(message);
  process.exit(1);
};
if (!slug || !title || !category) stop('Usage: bun run new <slug> "<Title>" "<Category>"');
if (!/^[a-z][a-z0-9-]*$/.test(slug)) stop(`"${slug}" must be lower-case letters, digits and hyphens.`);
if (!(CATEGORIES as readonly string[]).includes(category))
  stop(`"${category}" is not a category. Choose one of:\n  ${CATEGORIES.join('\n  ')}`);
const dir = new URL(`../src/exhibits/${slug}/`, import.meta.url);
if (existsSync(dir)) stop(`src/exhibits/${slug} already exists.`);

const component = (id: string, name: string, to: string, explode: string) => `    {
      id: '${id}',
      name: '${name}',
      finish: 'steel',
      explode: ${explode},
      stage: [0, 1],
      anchor: [0, 0, 0],
      summary: 'TODO what it is, in one sentence.',
      purpose: 'TODO what it does for the whole. Cite the claim.[^main]',
      material: 'TODO what it is made of, and why that.',
      process: 'TODO how the part is made.',
      rationale: 'TODO why it is this shape and not another.',
      failure: 'TODO how it wears out or breaks.',
      relations: [{ to: '${to}', how: 'TODO how they meet' }],
    },
`;

mkdirSync(dir);
writeFileSync(
  new URL('manifest.ts', dir),
  `import type { ExhibitInput } from '../schema';

export default {
  slug: ${JSON.stringify(slug)},
  order: 100,
  title: ${JSON.stringify(title)},
  category: ${JSON.stringify(category)},
  summary: 'TODO one sentence of 40 to 200 characters, used in listings.',
  fidelity: 'TODO what this model simplifies or leaves out.',
  modes: ['unfold'],
  view: { azimuth: -30, elevation: 20, ground: -1 },
  overview: {
    what: 'TODO what it is.[^main]',
    why: 'TODO why it exists.',
    how: 'TODO how it works.',
    making: 'TODO how it is made.',
    materials: 'TODO what it is made of.',
    science: 'TODO the principle behind it.',
    history: 'TODO where it came from.',
    details: 'TODO one detail worth knowing.',
  },
  components: [
${component('outer', 'Outer part', 'core', '[-2, 0, 0]')}${component('core', 'Core', 'outer', '[2, 0, 0]')}  ],
  sources: {
    main: { title: 'TODO', publisher: 'TODO', url: 'https://example.com', licence: 'TODO' },
  },
} satisfies ExhibitInput;
`,
);
writeFileSync(
  new URL('geometry.ts', dir),
  `import { type ExhibitModel, tube } from '../../engine/geometry';

// One unit is about a centimetre. Keys match the component ids in the manifest.
export default function build(): ExhibitModel {
  return {
    parts: {
      outer: tube(-1, 1, 1, 0.8),
      core: tube(-1.2, 1.2, 0.7, 0),
    },
  };
}
`,
);
console.log(`Created src/exhibits/${slug}. Replace every TODO, then: bun run validate && bun thumbs ${slug}`);
