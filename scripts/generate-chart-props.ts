// The prop tables of the chart docs, read from the types of the package that is installed, so a table can't name a prop
// the package doesn't have or miss one it does. Defaults aren't in the types: demo/content/chart-docs-pages.ts gives them.
import { readFileSync, writeFileSync } from 'node:fs';
import ts from 'typescript';

const types = new URL('../node_modules/@unlocalhosted/dither-charts/dist/index.d.ts', import.meta.url);
const source = ts.createSourceFile('index.d.ts', readFileSync(types, 'utf8'), ts.ScriptTarget.Latest, true);
const version = JSON.parse(readFileSync(new URL('../node_modules/@unlocalhosted/dither-charts/package.json', import.meta.url), 'utf8')).version as string;

const plain = (node: ts.Node) => node.getText(source).replace(/\s+/g, ' ').trim();
/** Names that stand for a list of words, such as ChartVariant. A table shows the words. */
const words = new Map<string, string>();
source.forEachChild(node => {
  if (ts.isTypeAliasDeclaration(node) && ts.isUnionTypeNode(node.type) && node.type.types.every(type => ts.isLiteralTypeNode(type) && ts.isStringLiteral(type.literal))) words.set(node.name.text, plain(node.type));
});
const values: Record<string, string> = { Label: 'string | number', Day: 'string | number | Date', Amount: 'number | null | undefined', number: 'number' };
/** A type as someone using the chart would say it. */
function readable(type: string): string {
  return type
    .replace(/Accessor<T, (\w+)>/g, (_, value: string) => `key | (row, index) => ${values[value] ?? value}`)
    .replace(/readonly \(KeysOf<T, Amount> & string\)\[\]/g, 'key[]')
    .replace(/Partial<Record<string, string>>/g, '{ [key]: string }')
    .replace(/readonly T\[\]/g, 'row[]')
    .replace('Partial<GooeyTune>', '{ [setting]: number }')
    .replace(/readonly (\w+)\[\]/g, '$1[]')
    .replace(/readonly Material<any, any>\[\]/g, 'Material[]')
    .replace(/Material<any, any>/g, 'Material')
    .replace(/datum: T \| null/g, 'row | null').replace(/datum: T\b/g, 'row')
    .replace(/\((key: string \| null), row \| null\)/g, '($1, row)').replace(/index: number/g, 'index')
    .replace(/\b(\w+)\b/g, (name: string) => words.get(name) ?? name)
    .replace(/\{ ([^}]*?); \}/g, '{ $1 }');
}

type Prop = { name: string; type: string; required: boolean; text: string };
const tables: Record<string, Prop[]> = {};
source.forEachChild(node => {
  if (!ts.isInterfaceDeclaration(node)) return;
  tables[node.name.text] = node.members.filter(ts.isPropertySignature).map(member => {
    const docs = ts.getJSDocCommentsAndTags(member).filter(ts.isJSDoc).map(doc => ts.getTextOfJSDocComment(doc.comment) ?? '').join(' ');
    return { name: member.name.getText(source), type: readable(plain(member.type!)), required: !member.questionToken, text: docs.replace(/\s+/g, ' ').replace(/\bdatum’s|\bdatum's/g, 'row’s').replace(/\bdatum\b/g, 'row').trim() };
  });
});

const wanted = ['ChartProps', 'SelectionProps', 'BarChartProps', 'LineChartProps', 'MultiLineChartProps', 'RankedChartProps', 'StackedChartProps', 'DonutChartProps', 'ScatterChartProps', 'RadarChartProps', 'GaugeChartProps', 'CalendarChartProps', 'IntervalChartProps', 'MatrixChartProps', 'ForecastChartProps', 'ChartTitleProps', 'ChartPlotProps', 'ChartReferenceProps', 'ChartDefsProps', 'GooeyOptions'];
for (const name of wanted) if (!tables[name]?.length) throw new Error(`The chart package has no ${name}. Rename it in scripts/generate-chart-props.ts and in demo/content/chart-docs-pages.ts.`);
writeFileSync(new URL('../demo/content/chart-props.json', import.meta.url), `${JSON.stringify({ version, tables: Object.fromEntries(wanted.map(name => [name, tables[name]])) }, null, 1)}\n`);
process.stdout.write(`Read ${wanted.length} prop tables from Dither Charts ${version}.\n`);
