import data from './chart-props.json';
import type { Block } from './docs';

type Prop = { name: string; type: string; required: boolean; text: string };
export type PropRow = Prop & { default?: string };
const tables = data.tables as Record<string, Prop[]>;
/** The version of the package the tables were read from. */
export const chartVersion = data.version;

/** The rows of one table, with the defaults and words the page adds. A name the package doesn't have, or a prop nobody describes, stops the build. */
export function propRows({ of, defaults, notes }: Extract<Block, { type: 'props' }>): PropRow[] {
  const rows = tables[of];
  if (!rows) throw new Error(`No props named ${of} in chart-props.json.`);
  for (const name of [...Object.keys(defaults), ...Object.keys(notes)]) if (!rows.some(row => row.name === name)) throw new Error(`${of} has no prop named ${name}.`);
  return rows.map(row => {
    const words = notes[row.name] ?? row.text;
    if (!words) throw new Error(`${of}.${row.name} needs a description.`);
    return { ...row, text: words, default: defaults[row.name] };
  });
}
