import type { APIRoute } from 'astro';
import { objects } from '../exhibits';

const paths = ['/', '/collections', '/daily', '/about', ...objects.map((o) => `/objects/${o.slug}`)];

export const GET: APIRoute = ({ site }) =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((path) => `<url><loc>${new URL(path, site)}</loc></url>`).join('\n')}
</urlset>
`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
