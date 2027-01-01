import { readdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * A page names the modules it will need as `<link rel="modulepreload" href="/src/...">`. This puts the built
 * file and everything it imports in their place, so that the browser asks for all of them at once instead of
 * finding each one inside the one before.
 */
export function preloads() {
  const built = new Map();
  const path = (id) => id.replaceAll('\\', '/').split('?')[0];

  const record = {
    name: 'unfold:preloads',
    writeBundle(_, bundle) {
      const reach = (file, seen = new Set()) => {
        if (!seen.has(file)) {
          seen.add(file);
          for (const next of bundle[file]?.imports ?? []) reach(next, seen);
        }
        return seen;
      };
      for (const [file, { facadeModuleId, type }] of Object.entries(bundle)) {
        if (facadeModuleId) built.set(path(facadeModuleId), [...reach(file)]);
        // A worker is a bundle of its own and comes here as a plain file: worker-hash.js.
        else if (type === 'asset' && /\/worker-[^/]+\.js$/.test(file)) built.set('worker', [file]);
      }
    },
  };

  return {
    name: 'preloads',
    hooks: {
      'astro:config:setup': ({ updateConfig }) => updateConfig({ vite: { plugins: [record] } }),
      'astro:build:done': async ({ dir }) => {
        const files = (source) => {
          const key = [...built.keys()].find((id) => id.endsWith(source));
          const found = built.get(key ?? basename(source, '.ts'));
          if (!found) throw new Error(`No built file for the preload of ${source}`);
          return found;
        };
        const root = join(fileURLToPath(dir), 'objects');
        const pages = (await readdir(root)).filter((name) => name.endsWith('.html'));
        await Promise.all(
          pages.map(async (name) => {
            const page = join(root, name);
            const html = await readFile(page, 'utf8');
            const wanted = new Set();
            // What Astro starts an island with: small, and everything else waits for it.
            for (const [, file] of html.matchAll(/renderer-url="\/([^"]+)"/g)) wanted.add(file);
            const rest = html.replace(/<link rel="modulepreload" href="(\/src\/[^"]+)">/g, (_, source) => {
              for (const file of files(source)) wanted.add(file);
              return '';
            });
            const links = [...wanted].map((file) => `<link rel="modulepreload" href="/${file}">`);
            await writeFile(page, rest.replace('</head>', `${links.join('')}</head>`));
          }),
        );
      },
    },
  };
}
