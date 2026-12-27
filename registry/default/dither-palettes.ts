/**
 * Curated palettes for Dither scenes, ordered from value 0 (deepest) to
 * value 1 (brightest). Shadows lean cool and lights lean warm within each hue
 * family. Luminance rises at every stop, neighbouring stops stay within 3:1,
 * so dots read as texture, and stop 4 on stops 0-1 clears 10:1 for text.
 */
export const palettes = {
  ember: ['#170d12', '#45192a', '#9c3a3c', '#ec8a4f', '#fde3b4'],
  tide: ['#07121f', '#123257', '#2a6c9e', '#79c2d6', '#e3f5ef'],
  moss: ['#0e140d', '#223620', '#566f3b', '#b1bd6c', '#f1efcc'],
  iris: ['#110c22', '#2d1f5e', '#6948ad', '#c69be4', '#f7ebff'],
  ash: ['#1a1918', '#3b3734', '#827a71', '#d3cabd', '#f6f2ea'],
  // Theme palettes (docs/themes/THEMES.md).
  mission: ['#0d1220', '#1f3a5f', '#c4512b', '#e8a64a', '#f3ead2'],
  arcana: ['#14100c', '#553420', '#a8742c', '#e3c178', '#f7efd9'],
  midnight: ['#120822', '#3b0f4f', '#b0246a', '#f2784b', '#ffd38a'],
  noir: ['#0b0b0c', '#2b2a29', '#6b6862', '#b9b3a8', '#f1ece2'],
  pocket: ['#0f1a0f', '#2f4f2a', '#6f8f2f', '#a9bf54', '#d8e6a0'],
  riso: ['#1b1730', '#2d4b8f', '#e0457b', '#f6a6b8', '#fbf3e6'],
  phosphor: ['#0a0702', '#3a2306', '#8a5410', '#e09a2a', '#ffd88a'],
  websafe: ['#000033', '#330099', '#3366cc', '#66ccff', '#ccffff'],
} as const satisfies Record<string, readonly string[]>;

export type PaletteName = keyof typeof palettes;
