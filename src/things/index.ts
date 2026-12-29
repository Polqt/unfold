import body from './body';
import buildings from './buildings';
import culture from './culture';
import electronics from './electronics';
import food from './food';
import home from './home';
import type { Thing } from './kit';
import machines from './machines';
import nature from './nature';
import physics from './physics';
import planet from './planet';
import sport from './sport';
import tools from './tools';
import transport from './transport';

/** Every light model, by the file it is in. A page fetches only the file its own model is in. */
export const groups: Record<string, Thing[]> = {
  food,
  nature,
  home,
  electronics,
  sport,
  transport,
  buildings,
  tools,
  physics,
  body,
  planet,
  machines,
  culture,
};

export const things = Object.values(groups).flat();
