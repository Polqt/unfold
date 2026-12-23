import svelte from '@astrojs/svelte';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://unfold-world.pages.dev',
  devToolbar: { enabled: false },
  integrations: [svelte()],
  build: { format: 'file' },
  vite: { build: { chunkSizeWarningLimit: 700 } },
});
