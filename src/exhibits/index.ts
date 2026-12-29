import { expandAll } from '../things/expand';
import { type Exhibit, exhibitSchema, type Shown } from './schema';

// Adding a folder with a manifest.ts and geometry.ts publishes an exhibit. Nothing else changes.
const manifests = import.meta.glob<{ default: unknown }>('./*/manifest.ts', { eager: true });

/** Parsed at build time, so an invalid manifest fails the build. Only import this from .astro files. */
export const exhibits: Exhibit[] = Object.values(manifests)
  .map((m) => exhibitSchema.parse(m.default))
  .sort((a, b) => a.order - b.order);

/** Everything on the site: the full exhibits first, then the light models. */
export const objects: Shown[] = [...exhibits, ...expandAll()];

export function find(slug: string) {
  const found = objects.find((o) => o.slug === slug);
  if (!found) throw new Error(`No object named "${slug}"`);
  return found;
}
