/**
 * The kit's palettes, five stops each from deepest to brightest: deep, shadow, body, light, highlight.
 * `dark` is registry/default/dither-palettes.ts, value for value. `light` is what Dither Charts draws
 * on a light page (dither-charts/src/inks.ts): Radix Colors steps, copied, never mixed by eye.
 */
export type Stops = readonly [string, string, string, string, string];
export interface IconInk { dark: Stops; light: Stops }

export const iconPalettes = {
  iris: {dark: ['#110c22', '#2d1f5e', '#6948ad', '#c69be4', '#f7ebff'], light: ['#2f265f', '#6550b9', '#6e56cf', '#aa99ec', '#e1d9ff']},
  tide: {dark: ['#07121f', '#123257', '#2a6c9e', '#79c2d6', '#e3f5ef'], light: ['#113264', '#0d74ce', '#0090ff', '#5eb1ef', '#c2e5ff']},
  moss: {dark: ['#0e140d', '#223620', '#566f3b', '#b1bd6c', '#f1efcc'], light: ['#203c25', '#2a7e3b', '#46a758', '#65ba74', '#c9e8ca']},
  phosphor: {dark: ['#0a0702', '#3a2306', '#8a5410', '#e09a2a', '#ffd88a'], light: ['#4f3422', '#ab6400', '#e2a336', '#ffc53d', '#fbe577']},
  ember: {dark: ['#170d12', '#45192a', '#9c3a3c', '#ec8a4f', '#fde3b4'], light: ['#5c271f', '#d13415', '#e54d2e', '#ec8e7b', '#ffcdc2']},
  riso: {dark: ['#1b1730', '#2d4b8f', '#e0457b', '#f6a6b8', '#fbf3e6'], light: ['#621639', '#cb1d63', '#e93d82', '#e093b2', '#facedd']},
  ash: {dark: ['#1a1918', '#3b3734', '#827a71', '#d3cabd', '#f6f2ea'], light: ['#21201c', '#63635e', '#8d8d86', '#bcbbb5', '#e9e8e6']},
} as const satisfies Record<string, IconInk>;

export type IconPalette = keyof typeof iconPalettes;
export const iconPaletteNames = Object.keys(iconPalettes) as IconPalette[];
