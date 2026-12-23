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
  oak: { color: 0xb98f5e, metalness: 0, roughness: 0.78 },
  'oak-dark': { color: 0x94693e, metalness: 0, roughness: 0.8 },
  'oak-pale': { color: 0xcdaa78, metalness: 0, roughness: 0.8 },
  stone: { color: 0x9c9a93, metalness: 0, roughness: 0.95 },
  daub: { color: 0xece4d2, metalness: 0, roughness: 0.96 },
  shingle: { color: 0x7d6a58, metalness: 0, roughness: 0.9 },
} as const;

export interface FinishSpec {
  color: number;
  metalness: number;
  roughness: number;
  opacity?: number;
}
export type Finish = keyof typeof library;
export const FINISHES = Object.keys(library) as [Finish, ...Finish[]];
export const finishes: Record<Finish, FinishSpec> = library;
