/** What the controls under an example have been set to: a look's name, a material's export and a palette's name. */
export type ExampleLook = { variant?: string; material?: string; palette?: string };

/**
 * An example's own file, as someone would write it in their app. The files in demo/chart-examples take the controls'
 * choices as `{...look}`; here those choices are written out as props, so the code shown is the code that runs.
 */
export function exampleCode(source: string, look: ExampleLook = {}): string {
  const props = [look.variant && `variant="${look.variant}"`, look.material && `material={${look.material}}`, look.palette && `palette="${look.palette}"`].filter(Boolean);
  return source
    .replace(/^import type \{ Look \}.*\n/m, '')
    .replace('(look: Look)', '()')
    .replace(/^( *)\{\.\.\.look\}\n/m, (_, indent: string) => props.map(prop => `${indent}${prop}\n`).join(''))
    // The site has the package under its full name. People have it under the short one.
    .replaceAll('@unlocalhosted/dither-charts', 'dither-charts')
    .replace(/^import \{ ([^}]+) \} from 'dither-charts'/m, (all, names: string) => look.material ? `import { ${names}, ${look.material} } from 'dither-charts'` : all)
    .trim();
}
