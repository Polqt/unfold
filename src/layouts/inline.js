// Written into the head of every page as they are. The content policy in astro.config.mjs allows these
// exact strings by their hash, so both take them from here.
export const STYLE =
  '@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }';
export const SCRIPT = "document.documentElement.classList.add('js');";
