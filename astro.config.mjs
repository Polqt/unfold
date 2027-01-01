import { createHash } from 'node:crypto';
import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';
import { RULES, SCRIPT, STYLE } from './src/layouts/inline.js';
import { preloads } from './src/layouts/preloads.js';

const hash = (text) => `sha256-${createHash('sha256').update(text).digest('base64')}`;

export default defineConfig({
  site: 'https://unfold-world.pages.dev',
  devToolbar: { enabled: false },
  integrations: [svelte(), preloads()],
  build: { format: 'file' },
  // Only what this site serves itself. Astro adds the hashes of the scripts and styles it writes into a
  // page. frame-ancestors does not work from inside a page, so it is in public/_headers.
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
      scriptDirective: { hashes: [hash(SCRIPT), hash(RULES)] },
      styleDirective: {
        hashes: [hash(STYLE)],
        // Colours and positions are style attributes.
        resources: ["'self'", { resource: "'unsafe-inline'", kind: 'attribute' }],
      },
    },
  },
  vite: { build: { chunkSizeWarningLimit: 700 } },
});
