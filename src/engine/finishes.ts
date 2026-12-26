/** Material library: physically based parameters, named for what they represent. */
const library = {
  steel: { color: 0xb9bdc1, metalness: 0.95, roughness: 0.32 },
  'steel-lamination': { color: 0x8d9298, metalness: 0.8, roughness: 0.5 },
  carbide: { color: 0xa2a6ab, metalness: 1, roughness: 0.14 },
  brass: { color: 0xd2ac5c, metalness: 0.95, roughness: 0.3 },
  copper: { color: 0xc77a4c, metalness: 0.9, roughness: 0.36 },
  'copper-wire': { color: 0xb8622f, metalness: 0.6, roughness: 0.42 },
  ferrite: { color: 0x3d3e41, metalness: 0.05, roughness: 0.82 },
  carbon: { color: 0x2c2c2e, metalness: 0.15, roughness: 0.7 },
  'plastic-ivory': { color: 0xe6dfcd, metalness: 0, roughness: 0.48 },
  'plastic-ink': { color: 0x22358c, metalness: 0, roughness: 0.32 },
  'plastic-clear': { color: 0xdfe6ea, metalness: 0, roughness: 0.12, opacity: 0.3 },
  'plastic-tube': { color: 0xeef0ee, metalness: 0, roughness: 0.35, opacity: 0.38 },
  ink: { color: 0x182a86, metalness: 0, roughness: 0.22 },
  paper: { color: 0xf7f5ef, metalness: 0, roughness: 0.95 },
  oak: { color: 0xb98f5e, metalness: 0, roughness: 0.78, grain: 1 },
  'oak-dark': { color: 0x94693e, metalness: 0, roughness: 0.8, grain: 1 },
  'oak-pale': { color: 0xcdaa78, metalness: 0, roughness: 0.8, grain: 0.8 },
  stone: { color: 0x9c9a93, metalness: 0, roughness: 0.95 },
  daub: { color: 0xece4d2, metalness: 0, roughness: 0.96 },
  muscle: { color: 0xa8483f, metalness: 0, roughness: 0.5 },
  'muscle-pale': { color: 0xc07a68, metalness: 0, roughness: 0.52 },
  artery: { color: 0xb5342c, metalness: 0, roughness: 0.42 },
  vein: { color: 0x4a5f9c, metalness: 0, roughness: 0.45 },
  fibrous: { color: 0xe9dcc6, metalness: 0, roughness: 0.5 },
  sclera: { color: 0xf0ebe2, metalness: 0, roughness: 0.32 },
  choroid: { color: 0x6b2f28, metalness: 0, roughness: 0.7 },
  retina: { color: 0xd98f63, metalness: 0, roughness: 0.6 },
  iris: { color: 0x4f7a86, metalness: 0, roughness: 0.55 },
  cornea: { color: 0xdbe8ee, metalness: 0, roughness: 0.04, opacity: 0.26 },
  lens: { color: 0xefe6c4, metalness: 0, roughness: 0.08, opacity: 0.62 },
  vitreous: { color: 0xd6e6ea, metalness: 0, roughness: 0.1, opacity: 0.16 },
  titanium: { color: 0x9da0a6, metalness: 0.9, roughness: 0.36 },
  nickel: { color: 0xa8977f, metalness: 0.9, roughness: 0.4 },
  composite: { color: 0x34373c, metalness: 0.1, roughness: 0.38 },
  aluminium: { color: 0xd3d6d9, metalness: 0.9, roughness: 0.34 },
  'nickel-plate': { color: 0xc9c5bb, metalness: 0.95, roughness: 0.24 },
  silicon: { color: 0x5b5f77, metalness: 0.7, roughness: 0.12 },
  gold: { color: 0xd9b45a, metalness: 1, roughness: 0.28 },
  substrate: { color: 0x2f6a4c, metalness: 0, roughness: 0.45 },
  'paint-white': { color: 0xe9e8e4, metalness: 0, roughness: 0.3 },
  'paint-red': { color: 0xa8402c, metalness: 0.1, roughness: 0.5 },
  concrete: { color: 0xb4b1a9, metalness: 0, roughness: 0.94 },
  asphalt: { color: 0x4b4b4c, metalness: 0, roughness: 0.96 },
  rock: { color: 0x7b756b, metalness: 0, roughness: 0.98 },
  water: { color: 0x9fb8c2, metalness: 0, roughness: 0.12, opacity: 0.35 },
  walnut: { color: 0x6b4a34, metalness: 0, roughness: 0.7, grain: 1.2 },
  'air-cool': { color: 0x2340c7, metalness: 0, roughness: 0.6 },
  'air-hot': { color: 0xc4472c, metalness: 0, roughness: 0.6 },
  light: { color: 0xe0a52a, metalness: 0, roughness: 0.6 },
  shingle: { color: 0x7d6a58, metalness: 0, roughness: 0.9 },
} as const;

export interface FinishSpec {
  color: number;
  metalness: number;
  roughness: number;
  opacity?: number;
  /** Strength of the wood figure, on geometry that says which way its grain runs (`grained`). */
  grain?: number;
}
export type Finish = keyof typeof library;
export const FINISHES = Object.keys(library) as [Finish, ...Finish[]];
export const finishes: Record<Finish, FinishSpec> = library;
