import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import * as THREE from 'three';
import type { ExhibitModel } from '../src/engine/geometry';
import { type Exhibit, exhibitSchema } from '../src/exhibits/schema';
import { things } from '../src/things';
import { expandAll } from '../src/things/expand';
import { model as lightModel } from '../src/things/kit';

// Checks what the schema cannot see: that the manifest and the geometry describe the same object.
const root = new URL('../src/exhibits/', import.meta.url);
const errors: string[] = [];
const slugs = new Set<string>();
const published: Exhibit[] = [];

/** What holds for every model, full or light: the stills exist in both sizes, no broken positions, a size a phone can draw. */
function checkModel(slug: string, model: ExhibitModel, budget: number, fail: (message: string) => void) {
  for (const still of [slug, `${slug}-open`, `small/${slug}`, `small/${slug}-open`])
    if (!existsSync(new URL(`../public/thumbs/${still}.webp`, import.meta.url)))
      fail(`public/thumbs/${still}.webp is missing: run \`bun run thumbs ${slug}\``);

  let triangles = 0;
  for (const part of Object.values(model.parts)) {
    part.traverse((o) => {
      const g = (o as import('three').Mesh).geometry;
      if (!g) return;
      triangles += (g.index?.count ?? g.attributes.position.count) / 3;
      if ([...g.attributes.position.array].some(Number.isNaN)) fail('geometry contains NaN positions');
    });
  }
  if (triangles > budget) fail(`${triangles} triangles is over the budget of ${budget}`);
  return triangles;
}

for (const dir of readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory())) {
  const fail = (message: string) => errors.push(`${dir.name}: ${message}`);
  let exhibit: Exhibit;
  let model: ExhibitModel;
  try {
    exhibit = exhibitSchema.parse((await import(new URL(`${dir.name}/manifest.ts`, root).href)).default);
    model = await (await import(new URL(`${dir.name}/geometry.ts`, root).href)).default();
  } catch (error) {
    fail(error instanceof Error ? error.message : String(error));
    continue;
  }
  if (exhibit.slug !== dir.name) fail(`slug "${exhibit.slug}" must match the folder name`);
  slugs.add(exhibit.slug);
  published.push(exhibit);

  const described = new Set(exhibit.components.map((c) => c.id));
  for (const id of described) if (!model.parts[id]) fail(`"${id}" is described but has no geometry`);
  for (const id of Object.keys(model.parts))
    if (!described.has(id)) fail(`"${id}" has geometry but no description`);
  if (exhibit.modes.includes('motion') !== !!model.motion)
    fail('motion must exist in both manifest and geometry');
  for (const id of model.motion?.show ?? [])
    if (!described.has(id)) fail(`motion shows unknown part "${id}"`);

  const triangles = checkModel(dir.name, model, 150_000, fail);
  console.log(
    `${dir.name}: ${described.size} components, ${Object.keys(exhibit.sources).length} sources, ${Math.round(triangles).toLocaleString('en')} triangles`,
  );
}

// Light models are typed, but nothing else has looked at them yet.
const light = expandAll();
let heaviest = 0;
for (const thing of things) {
  const fail = (message: string) => errors.push(`${thing.slug}: ${message}`);
  if (!/^[a-z][a-z0-9-]*$/.test(thing.slug)) fail('slug must be lower case words and hyphens');
  if (slugs.has(thing.slug)) fail('another object has this slug');
  slugs.add(thing.slug);
  const { length } = thing.summary;
  if (length < 40 || length > 200) fail(`summary has ${length} characters, not 40 to 200`);
  if (thing.what.length < 20 || !thing.article) fail('needs a description and the article it comes from');
  // Two parts of the same name would share one id, and one of them would vanish.
  const model = lightModel(thing);
  if (Object.keys(model.parts).length !== thing.parts.length) fail('part names must be unique');
  if (thing.parts.length < 3) fail('fewer than three parts');
  heaviest = Math.max(heaviest, checkModel(thing.slug, model, 150_000, fail));
  if (model.motion) {
    const { show, tick } = model.motion;
    for (const id of show) if (!model.parts[id]) fail(`motion shows unknown part "${id}"`);
    // The stage puts each part in a group of its own.
    const nodes = Object.fromEntries(
      Object.entries(model.parts).map(([id, part]) => [id, new THREE.Group().add(part)]),
    );
    for (const phase of [0, 0.4, 1.7, 60]) {
      if (!tick(phase, nodes, 1)) fail('motion says nothing');
      for (const [id, node] of Object.entries(nodes)) {
        const box = new THREE.Box3().setFromObject(node);
        if (!Number.isFinite(box.min.length() + box.max.length()) || box.isEmpty()) {
          fail(`"${id}" is lost while moving`);
        }
      }
    }
  }
  if (JSON.stringify(thing).includes('TODO')) fail('still has a TODO');
}
console.log(
  `${light.length} light models, at most ${Math.round(heaviest).toLocaleString('en')} triangles each`,
);

// docs/exhibits.md is generated, so the inventory and attribution cannot drift from the manifests.
const inventory = new URL('../docs/exhibits.md', import.meta.url);
const markdown = `<!-- Generated by \`bun run inventory\`. Do not edit. -->

# Published exhibits and attribution

All geometry, thumbnails and text are original to this repository.
No third-party models, textures or images are used.
The sources below were read for facts, which are restated in new words.

${published
  .sort((a, b) => a.order - b.order)
  .map(
    (e) => `## ${e.title}

- Category: ${e.category}
- Page: \`/objects/${e.slug}\`
- Modes: ${e.modes.join(', ')}
- Parts (${e.components.length}): ${e.components.map((c) => c.name).join(', ')}
- Simplifications: ${e.fidelity.replace(/\[\^[a-z0-9-]+\]/g, '')}

| Source | Publisher | Licence |
| --- | --- | --- |
${Object.values(e.sources)
  .map((s) => `| [${s.title}](${s.url}) | ${s.publisher} | ${s.licence} |`)
  .join('\n')}
`,
  )
  .join('\n')}
## Light models

${light.length} smaller models with a name and a role for every part.
Each was written after reading the Wikipedia article named beside it, licensed CC BY-SA 4.0.

| Object | Page | Parts | Article |
| --- | --- | --- | --- |
${light
  .map(
    (e) =>
      `| ${e.title} | \`/objects/${e.slug}\` | ${e.components.map((c) => c.name).join(', ')} | [${e.sources.article.title}](${e.sources.article.url}) |`,
  )
  .join('\n')}

## Typeface and libraries

- Instrument Sans, SIL Open Font License 1.1, via Fontsource.
- three.js, Svelte, Astro and Zod, MIT.
`;
if (process.argv.includes('--write')) writeFileSync(inventory, markdown);
else if (!existsSync(inventory) || readFileSync(inventory, 'utf8').replaceAll('\r\n', '\n') !== markdown)
  errors.push('docs/exhibits.md is out of date: run `bun run inventory`');

if (errors.length) {
  console.error(`\n${errors.join('\n')}`);
  process.exit(1);
}
console.log(`${published.length} exhibits and ${light.length} light models valid`);
