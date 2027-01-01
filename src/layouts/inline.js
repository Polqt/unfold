// Written into the head of every page as they are. The content policy in astro.config.mjs allows these
// exact strings by their hash, so both take them from here.
export const STYLE =
  '@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }';
/** An object is made ready in the background while its link is pointed at, so it opens already moving. */
export const RULES = JSON.stringify({
  prerender: [{ where: { href_matches: '/objects/*' }, eagerness: 'moderate' }],
});
export const SCRIPT = "document.documentElement.classList.add('js');";
