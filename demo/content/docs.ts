import { chartDocs } from './chart-docs';
import { componentDocs } from './component-docs';
import { chartCode, chartInstall, charts } from './charts';
import { definitions } from '../../src';
import { installCommand } from '../model';
export type Block =
  | { type: 'text' | 'note'; text: string }
  | { type: 'code'; value: string; language: string; title: string }
  | { type: 'list'; items: string[] }
  | { type: 'table'; columns: string[]; rows: string[][] }
  | { type: 'image'; src: string; alt: string; caption: string }
  | { type: 'demo'; kind: 'textures' | 'button' | 'replay' }
  /** A file in demo/chart-examples, run on the page with its own source under it. */
  | { type: 'example'; file: string; controls?: ExampleControls }
  /** A component from the Components page, live. */
  | { type: 'component'; slug: string }
  /** A table from chart-props.json. The types have no defaults, so they are given here, with words for props the types say nothing about. */
  | { type: 'props'; of: string; defaults: Record<string, string>; notes: Record<string, string> };
/** What can be changed under an example: its looks, its color, and its material by the ending of the export's name ('Bars' for pixelBars, '' for pixel). */
export type ExampleControls = { variants?: string[]; material: string; palette: string };
export type Doc = { slug: string; title: string; description: string; eyebrow?: string; sections: { id: string; title: string; blocks: Block[] }[] };
export const basicExample = `import { DownloadIcon } from 'dither-icons';

<button className="di-trigger" aria-label="Download file">
  <DownloadIcon size={48} texture="dither" />
</button>`;
export const replayExample = `import { useState } from 'react';
import { SparklesIcon } from 'dither-icons';

export function ReplayExample() {
  const [replay, setReplay] = useState(0);
  return (
    <button onClick={() => setReplay(value => value + 1)}>
      <SparklesIcon size={48} replayKey={replay} />
      Replay animation
    </button>
  );
}`;
export const docs: Doc[] = [
  { slug: '', title: 'Using Dither Icons', eyebrow: 'INTRODUCTION', description: 'Install an icon, choose a material, and configure playback.', sections: [
    { id: 'the-library', title: 'The library', blocks: [
      { type: 'note', text: 'These pages are about the icons. For charts, start at [Using Dither Charts](/docs/charts).' + (componentDocs.length ? ' For chats, agents and loaders, start at [Components](/docs/components).' : '') },
      { type: 'text', text: `Dither Icons includes ${definitions.length} original SVG icons with individual animations. Each comes in color, soft, dither, and solid. The dither texture sits inside the vector shape and moves with it. Soft is a simpler drawing for small sizes, in light lines over a pale tint.` },
      { type: 'image', src: '/reference/textures.svg', alt: 'The same Download icon in color, soft, dither and solid.', caption: 'The Download icon in color, soft, dither, and solid.' },
    ] },
    { id: 'your-first-icon', title: 'Add your first icon', blocks: [
      { type: 'text', text: 'Install the package, import a named component, and add it to a real button. The icon inherits your text color and needs no separate stylesheet.' },
      { type: 'code', language: 'tsx', title: 'DownloadButton.tsx', value: basicExample },
      { type: 'demo', kind: 'button' },
    ] },
    { id: 'choose-the-material', title: 'Choose a material', blocks: [
      { type: 'list', items: ['Color: raised parts in the kit’s palettes. Best at 24px and above.', 'Soft: light lines over a pale tint in the same palettes. Best at 16 to 24px.', 'Dither: a fine dot pattern within the vector shape. Best at 48px and above.', 'Solid: filled shapes for compact controls, usually 16–24px.'] },
      { type: 'text', text: 'Color, dither, and solid use the same geometry. Soft is a separate, simpler drawing of the same thing. Color and soft bring their own palettes; the other two inherit currentColor. Check contrast against your background.' },
    ] },
    { id: 'what-ships', title: 'What the package includes', blocks: [
      { type: 'list', items: ['React 18+ is the only peer dependency. ESM and TypeScript declarations are included.', 'Hover, focus and tap play once. A gesture finishes after the pointer leaves.', 'Reduced-motion preferences are respected automatically. Static icons remain useful.', 'MIT licensed. Original geometry and individually authored animation tracks.'] },
      { type: 'note', text: 'Install the React package from npm. Named exports share the complete geometry catalog; per-icon bundle splitting is not implemented.' },
    ] },
  ] },
  { slug: 'installation', title: 'Install the packages', eyebrow: 'INSTALLATION', description: 'Add Dither Icons or Dither Charts to a React project, or download individual SVGs.', sections: [
    { id: 'download', title: '1. Install Dither Icons', blocks: [
      { type: 'text', text: 'Install the icon package from npm using your package manager.' },
      { type: 'code', language: 'sh', title: 'Terminal', value: installCommand },
      { type: 'text', text: 'It installs the package under a short name, so your imports say `dither-icons`. npm, pnpm, Yarn and Bun all read this form. If you have it under its full name already, your imports go on working.' },
      { type: 'note', text: 'Use the whole command. `dither-icons` by itself is not our package on npm.' },
      { type: 'note', text: 'React 18 or newer is the only peer dependency.' },
    ] },
    { id: 'use', title: '2. Add an icon', blocks: [
      { type: 'code', language: 'tsx', title: 'DownloadButton.tsx', value: basicExample },
      { type: 'text', text: 'Add di-trigger to the parent button to make its entire hit area respond. Keep your real onClick action on that button. Playing a preview does not perform a download or change application state.' },
    ] },
    { id: 'charts', title: 'Install Dither Charts', blocks: [
      { type: 'text', text: 'Charts are a separate package. Import its stylesheet once, then pass your data to a chart. [Using Dither Charts](/docs/charts) goes on from here, and the [Charts page](/charts) has code for each chart, material and color.' },
      { type: 'code', language: 'sh', title: 'Terminal', value: chartInstall },
      { type: 'code', language: 'tsx', title: 'Forecast.tsx', value: chartCode(charts[0], 'dither', 'tide') },
    ] },
    ...(componentDocs.length ? [{ id: 'components', title: 'Add a component', blocks: [
      { type: 'text' as const, text: 'Components are files that you copy into your project with the shadcn command. [Components](/docs/components) has a page for each.' },
      { type: 'code' as const, language: 'sh', title: 'Terminal', value: 'npx shadcn@latest add https://dithered.dev/r/dither-thinking.json' },
    ] }] : []),
    { id: 'frameworks', title: 'Framework support', blocks: [
      { type: 'table', columns: ['Environment', 'Integration'], rows: [['React 18 / 19', 'Use the named exports in your existing React build.'], ['Server-component frameworks', 'Import animated icons from a client component. Put "use client" at the top of that wrapper where your framework requires it.'], ['Plain HTML / other frameworks', 'Open an icon page and download its standalone SVG. Inline the markup for hover animation.'], ['Image elements', 'Use a downloaded SVG in an <img> for its static appearance. Image embedding does not expose its internal hover targets.']] },
    ] },
    { id: 'local-development', title: 'Local development', blocks: [
      { type: 'code', language: 'sh', title: 'From the library checkout · Node 22+', value: 'npm install\nnpm run dev\n\n# Package + public site\nnpm run build\n\n# Package only\nnpm pack' },
      { type: 'text', text: 'The development catalog runs on port 4192. The build creates the React package in dist and the public site in site-dist. AI.md and icons.json are included in the package; the website also serves the full guides and visual references.' },
    ] },
    { id: 'shadcn-registry', title: 'Use with shadcn', blocks: [
      { type: 'text', text: 'Install the Dither Icon adapter into a shadcn project. The registry adds the icon package as a dependency and places a client-safe DitherIcon export in your components/ui directory.' },
      { type: 'code', language: 'sh', title: 'Terminal', value: 'npx shadcn@latest add https://dithered.dev/r/dither-icon.json' },
      { type: 'code', language: 'tsx', title: 'Reader.tsx', value: `import { DitherIcon } from '@/components/ui/dither-icon';\n\n<button type="button" aria-label="Listen to article" className="di-trigger">\n  <DitherIcon name="listen" size={24} texture="solid" />\n</button>` },
      { type: 'note', text: 'The adapter preserves the library’s React playback, reduced-motion behavior, and four materials. Use icons.json for valid names. Keep the real action, state, loading feedback, and accessible label on the host control.' },
    ] },
  ] },
  { slug: 'react', title: 'React API', eyebrow: 'REACT API', description: 'Component imports, SVG props, and playback controls.', sections: [
    { id: 'named-components', title: 'Import a component', blocks: [
      { type: 'code', language: 'tsx', title: 'Notifications.tsx', value: `import { BellIcon } from 'dither-icons';\n\n<button className="di-trigger" aria-label="Notifications">\n  <BellIcon size={24} texture="solid" />\n</button>` },
      { type: 'text', text: 'Every component forwards its SVG ref and accepts standard SVG attributes, including className, style, color and event handlers. Keep the accessible name and click action on the surrounding control.' },
    ] },
    { id: 'props', title: 'Props', blocks: [
      { type: 'table', columns: ['Prop', 'Default', 'Behavior'], rows: [
        ['size', '24', 'Width and height. Number or CSS-compatible string.'], ['texture', 'dither', 'color, soft, dither, or solid. color draws raised parts in the kit’s palettes. soft draws light lines over a pale tint in the same palettes, for 16 to 24px. The others draw one ink, your text color.'], ['palette', 'undefined', 'The lead palette in color and soft: iris, tide, moss, phosphor, ember, riso or ash. Leave it out and each icon uses its own.'], ['appearance', 'inherit', 'Which page a colored icon is on: inherit, light, or dark. inherit reads the text color around the icon.'], ['animate', 'true', 'Enable one-shot gestures. false also overrides active and replay.'], ['active', 'false', 'Play when this becomes true. Set false before triggering true again. Loading and Refresh repeat while it is true, then finish the turn they are in.'], ['replayKey', '0', 'Change this number to request another gesture. Retriggers during playback are ignored.'], ['speed', '1', 'Playback rate. 0.5 is half speed; use a positive number.'], ['progress', 'undefined', 'A normalized frame from 0 to 1. Omit to restore interaction.'], ['title', 'undefined', 'Accessible image name. Without a title the icon is decorative.'],
      ] },
    ] },
    { id: 'dynamic-icons', title: 'Select an icon at runtime', blocks: [
      { type: 'code', language: 'tsx', title: 'Safe runtime selection', value: `import { DitherIcon, definitions } from 'dither-icons';\n\nconst requestedName = 'file-explorer';\nconst name = definitions.some(icon => icon.name === requestedName)\n  ? requestedName\n  : 'file';\n\n<DitherIcon name={name} size={24} texture="solid" />` },
      { type: 'text', text: 'DitherIcon defaults to sparkles when name is omitted. An unknown name throws an error. Validate names from external data against definitions or the icon manifest before rendering.' },
    ] },
    { id: 'controlled-replay', title: 'Trigger a replay', blocks: [
      { type: 'code', language: 'tsx', title: 'ReplayExample.tsx', value: replayExample },
      { type: 'demo', kind: 'replay' },
      { type: 'text', text: 'Use replayKey for event-driven playback. The gesture is still bounded, respects reduced motion, and ignores extra requests while already running.' },
    ] },
  ] },
  { slug: 'motion', title: 'Animation controls', eyebrow: 'MOTION', description: 'Configure triggers, inspect frames, and handle reduced motion.', sections: [
    { id: 'a-gesture-not-a-loop', title: 'Playback behavior', blocks: [
      { type: 'text', text: 'Each icon plays a short animation and returns to its starting pose. In Download, the arrow lands before the tray responds. In Bell, the clapper follows the swinging shell.' },
      { type: 'list', items: ['React playback uses native Web Animations. Tracks change transform and opacity.', 'Pointer entry, keyboard focus and a click or tap can trigger playback.', 'Leaving the target lets the gesture finish. Repeated input during playback is ignored.', 'Unmounting, animate={false}, or a reduced-motion preference cancels the running tracks.', 'Loading and Refresh are the two that go on: they repeat while active is true, then finish the turn they are in.'] },
    ] },
    { id: 'the-whole-hit-area', title: 'Trigger from the parent button', blocks: [
      { type: 'code', language: 'tsx', title: 'SavePreferences.tsx', value: `import { SavePreferencesIcon } from 'dither-icons';\n\n<button\n  className="di-trigger"\n  disabled={saving}\n  onClick={savePreferences}\n>\n  <SavePreferencesIcon size={24} texture="solid" />\n  {saving ? 'Saving…' : 'Save preferences'}\n</button>` },
      { type: 'note', text: 'saving and savePreferences belong to your application. The icon supplies visual feedback, never proof that the operation succeeded. Keep loading, error and success states in the control’s text and semantics.' },
    ] },
    { id: 'inspect', title: 'Inspect a frame', blocks: [
      { type: 'text', text: 'Every icon page includes half-speed playback and a frame inspector. Pass progress={0.5} to hold the middle frame, then remove progress to restore hover and focus interaction. Changing material keeps the inspected frame aligned with the replacement artwork.' },
      { type: 'code', language: 'tsx', title: 'Frame inspection', value: `<DownloadIcon size={96} progress={0.5} />\n\n// Return to normal interaction\n<DownloadIcon size={96} />` },
    ] },
    { id: 'svg-lifecycle', title: 'React and standalone SVG', blocks: [
      { type: 'text', text: 'Standalone SVG includes CSS compiled from the same tracks. CSS-only hover stops when the pointer leaves; React preserves the complete gesture. Use React when playback should finish after the pointer leaves. Use inline SVG for CSS hover animation without React.' },
    ] },
  ] },
  { slug: 'accessibility', title: 'Accessibility', eyebrow: 'ACCESSIBILITY', description: 'Label controls, support keyboard input, and respect reduced-motion preferences.', sections: [
    { id: 'name-the-action', title: 'Label the control', blocks: [
      { type: 'code', language: 'tsx', title: 'Decorative icon, named control', value: `<button className="di-trigger" aria-label="Open notifications">\n  <BellIcon size={24} texture="solid" />\n</button>\n\n<button className="di-trigger">\n  <DownloadIcon size={24} texture="solid" />\n  Download report\n</button>` },
      { type: 'text', text: 'Icons are aria-hidden by default. Label an icon-only button with aria-label, or give the button visible text. Avoid naming the same control twice through both the button and its decorative icon.' },
    ] },
    { id: 'meaningful-images', title: 'Label a standalone image', blocks: [
      { type: 'code', language: 'tsx', title: 'A standalone named image', value: `<NetworkIcon\n  size={64}\n  title="Connected network"\n  animate={false}\n/>` },
      { type: 'text', text: 'title supplies an accessible SVG image name and role. Use this for an illustration that carries meaning on its own, rather than for an icon already explained by adjacent text.' },
    ] },
    { id: 'reduced-motion', title: 'Reduced motion', blocks: [
      { type: 'text', text: 'prefers-reduced-motion: reduce is respected automatically by both the React runtime and the standalone CSS. Active motion is cancelled when that preference changes. You can also set animate={false} for any icon, independent of the system setting.' },
      { type: 'list', items: ['Use a real button or link with a visible focus treatment.', 'Keep disabled and loading states in the parent control.', 'Never communicate a result through motion alone.', 'At small sizes, use soft or solid and check contrast against the actual surface.'] },
    ] },
  ] },
  { slug: 'svg', title: 'Export SVGs', eyebrow: 'SVG EXPORT', description: 'Download icons with your selected material, color, size, and motion setting.', sections: [
    { id: 'export', title: 'Download an icon', blocks: [
      { type: 'text', text: 'Open any icon page. Choose a material, color and export size, then use Download SVG. The SVG tab shows the exact source you receive, including its internal definitions and motion styles.' },
      { type: 'image', src: '/reference/textures.svg', alt: 'Color, soft, dither and solid Download exports compared at equal size.', caption: 'The four materials at equal size.' },
    ] },
    { id: 'embedding', title: 'Embed the SVG', blocks: [
      { type: 'code', language: 'html', title: 'A static image', value: '<img src="/download-dither.svg" width="48" height="48" alt="" />' },
      { type: 'text', text: 'Inline the complete SVG markup to expose its hover targets. Keep style, defs, mask and clipPath elements when moving it; removing them can remove texture, occlusion or motion. Keep IDs unique when combining multiple exported SVGs in one document.' },
      { type: 'note', text: 'The SVG has a transparent background. Its exported color is the selected palette value; change the SVG color attribute to inherit currentColor from the host when appropriate. An <img> cannot inherit the surrounding document’s currentColor.' },
    ] },
    { id: 'limits', title: 'Playback differences', blocks: [
      { type: 'text', text: 'CSS hover animation ends when hover ends. A standalone SVG does not expose React props such as replayKey or progress. Use the React component when keyboard replay, controlled inspection and finishing after pointer departure matter.' },
    ] },
  ] },
];
export const docPath = (slug: string) => slug ? `/docs/${slug}` : '/docs';
const labels: Record<string, string> = { '': 'Introduction', installation: 'Installation', react: 'React API', motion: 'Motion', accessibility: 'Accessibility', svg: 'SVG export', components: 'Introduction', ...Object.fromEntries(chartDocs.map(doc => [doc.slug, doc.label])) };
/** What a page is called in the menu, beside the others in its group. */
export const docLabel = (doc: { slug: string; title: string }) => labels[doc.slug] ?? doc.title;
/** What a page is called by itself, in a search or a list of all pages: "Selection" alone could be about anything. */
export const docName = (doc: { slug: string; title: string }) => doc.slug.startsWith('charts') || doc.slug.startsWith('components') ? doc.title : docLabel(doc);
/** The menu of the docs. */
export const docGroups: { title: string; docs: { slug: string; title: string; description: string }[] }[] = [{ title: 'Icons', docs }, ...(['Charts', 'Chart types'] as const).map(title => ({ title, docs: chartDocs.filter(doc => doc.group === title) })), ...[...new Set(componentDocs.map(doc => doc.group))].map(title => ({ title, docs: componentDocs.filter(doc => doc.group === title) }))];
