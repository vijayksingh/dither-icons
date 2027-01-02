/** What changed in every release. The Changelog page, its copy for readers without JavaScript and CHANGELOG.md all come from this. */
export type Release = {
  kit: 'Icons' | 'Charts';
  version: string;
  /** The day it came out, as YYYY-MM-DD. */
  date: string;
  summary: string;
  /** What has to be changed in an app when it moves to this version. */
  breaking?: string[];
  changes: string[];
  /** What we know is wrong with it. */
  known?: string[];
  /** What changed on dithered.dev, which goes out with the icons. */
  site?: string[];
  /** The icons it added, by name. */
  icons?: string[];
};
export const changelogIntro = 'What changed in Dither Icons, Dither Charts and this site, newest first.';

export const releases: Release[] = [
  {
    kit: 'Icons', version: '0.4.4', date: '2027-01-03',
    summary: 'Shuffle on the Charts page changes the numbers too. The icons are the same as in 0.4.0.',
    changes: [],
    site: [
      'Shuffle gives a chart new numbers along with a new look, mostly in another unit, and you can watch its marks move to them. Riders become minutes late, then bikes.',
      'Published model results are never made up: they switch to another measure from the same source, another way to read it, or another order.',
      'Cards keep their height when you shuffle, so the page stays still.',
    ],
  },
  {
    kit: 'Charts', version: '0.2.0', date: '2027-01-02',
    summary: 'Gooey charts are jelly. No prop changed, so charts you already have keep working.',
    changes: [
      'Each bar, line and area is one soft body that sways when you touch it and settles in under a second. The end that shows the value stays where the value is.',
      'It works in every kind of chart. Gooey no longer draws the halftone dots.',
    ],
    known: ['In the halftone look, which is the default, `solid` draws the same dots as `dither`. Add `variant="shaded"` to see the solid material in a bar, line, ranked or forecast chart.'],
  },
  {
    kit: 'Icons', version: '0.4.3', date: '2027-01-02',
    summary: 'The site uses Dither Charts 0.2.0. The icons are the same as in 0.4.0.',
    changes: [],
    site: ['The gooey charts on the site are now the ones you get from npm.'],
  },
  {
    kit: 'Icons', version: '0.4.2', date: '2027-01-02',
    summary: 'Install commands you can read. The icons are the same as in 0.4.0.',
    changes: [],
    site: [
      'The install commands are `npm install @unlocalhosted/dither-icons` and `npm install @unlocalhosted/dither-charts` again, and the examples import from the same names. If you used the longer commands from 0.4.1, your imports go on working.',
      'Install on the homepage also shows how to add components, Pixels and scenes.',
    ],
  },
  {
    kit: 'Icons', version: '0.4.1', date: '2027-01-02',
    summary: 'Components and Pixels on dithered.dev. The icons are the same as in 0.4.0.',
    changes: [],
    site: [
      'A page for Components: a chat, tool calls, permissions, agents at work, progress, a spinner, a placeholder and more. You copy the files into your project, and most come dithered or plain.',
      '`useTask` takes care of calls that race, fail, repeat or come late. Progress, the spinner and the placeholder take it as a prop.',
      'Progress comes in five styles and the spinner in six. Each is flat, or solid if you ask for it.',
      'Pixels: one ball of dots that turns into a shape for each thing an agent does, in the page, the browser tab or the Mac’s menu bar.',
      'The docs cover the components, with a page for each.',
      'The Charts page is in groups like the icons, and gooey charts are jelly that sways when you touch it.',
      'Examples import from `dither-icons` and `dither-charts`. The install commands set those names up, so use the whole command. Imports with the full names go on working.',
    ],
    known: ['The new gooey charts are on the site first. The package on npm, Dither Charts 0.1.0, still draws the earlier ones.'],
  },
  {
    kit: 'Icons', version: '0.4.0', date: '2026-12-28',
    summary: '20 new icons for the tool calls agents make, 318 in all.',
    changes: [
      'Icons for using a page or a computer, such as Click, Fill Form, Scroll, Preview and Logs.',
      'Icons for getting and making things, such as Fetch Page, API Request, Generate Image and Translate.',
      'Icons for working with other agents: Message Agent, Report Back and Parallel.',
      'Each comes in color, soft, dither and solid, with its own motion. Icons you already use look the same.',
    ],
    site: ['The Agents section has two new groups: Browser and computer, and Getting and making things.'],
    icons: ['click', 'fill-form', 'scroll', 'new-tab', 'resize-window', 'preview', 'computer-use', 'fetch-page', 'api-request', 'logs', 'list-files', 'find-tool', 'install', 'message-agent', 'report-back', 'parallel', 'send-file', 'generate-image', 'transcribe', 'translate'],
  },
  {
    kit: 'Icons', version: '0.3.1', date: '2026-12-28',
    summary: 'Docs for the charts on dithered.dev. The icons are the same as in 0.3.0.',
    changes: [],
    site: [
      'Docs for Dither Charts: a guide in eight parts, and a page for each of the 13 charts.',
      'The examples in the docs are live. Change a chart’s look, material or palette and the code beside it changes too.',
      'Every chart’s page lists its props, its arrow keys and its limits.',
      'The charts install from npm with `npm install @unlocalhosted/dither-charts`.',
    ],
  },
  {
    kit: 'Icons', version: '0.3.0', date: '2026-12-27',
    summary: '209 new icons, two materials in color, and a site that covers charts and scenes too.',
    breaking: ['The outline material is gone. `texture="outline"` is a type error in TypeScript, and in plain JavaScript it draws the solid icon. Use `soft` or `solid` at small sizes.'],
    changes: [
      'The `color` material draws raised parts in the kit’s palettes. It works from 24px up.',
      'The `soft` material draws light lines over a pale tint, for 16 to 24px. Every icon has a separate, simpler drawing for it.',
      '`palette` picks the lead palette of a color or soft icon: iris, tide, moss, phosphor, ember, riso or ash. Left out, each icon uses its own.',
      '`appearance` says whether a color or soft icon sits on a light or a dark page. By default it reads the text color around it.',
      'Icons you already use look the same: `texture` is still `dither` unless you set it.',
      '`loading` and `refresh` repeat for as long as `active` is true, then finish the turn they are in. They stay still under reduced motion.',
      'The package is about 210 KB gzipped, up from 100 KB. Named exports still share one catalog.',
    ],
    site: [
      'A page for the icons, with all 298 by section and a search you can link to.',
      'A page for Dither Charts, with 13 charts to try in four materials.',
      'The Scene studio edits an eclipse, an orb and a moon over water, and exports PNG, MP4 or React.',
      'Every page can be read without JavaScript, and an address that doesn’t exist now answers with a 404.',
    ],
    icons: [
      'agent', 'thinking', 'waiting', 'hand-off', 'read-file', 'write-file', 'edit-file', 'browser', 'web-search', 'plan', 'server', 'ask', 'approve', 'stop', 'warning', 'permission', 'receipt', 'diff', 'build', 'branch', 'merge', 'ship', 'context', 'compact', 'memory', 'cost', 'tool', 'connector', 'skill', 'find-in-files', 'database', 'screenshot', 'subagents', 'trace', 'watch', 'schedule', 'attach', 'slash-command', 'microphone', 'prompt', 'thumbs-up', 'thumbs-down', 'eval', 'dataset', 'sandbox', 'key', 'hook', 'queue',
      'claude', 'claude-code', 'openai', 'codex', 'gemini', 'google', 'mistral', 'deepseek', 'grok', 'kimi', 'meta', 'microsoft', 'glm', 'ollama', 'github', 'git', 'docker', 'cloudflare', 'hugging-face', 'figma', 'npm', 'python', 'rust', 'react', 'postgres', 'apple', 'bun', 'colab', 'x', 'linkedin', 'node', 'typescript', 'swift', 'vite', 'playwright', 'convex', 'supabase', 'posthog', 'sentry',
      'chart-line', 'chart-donut', 'chart-scatter', 'chart-radar', 'undo', 'redo', 'shuffle', 'crop', 'palette', 'image', 'filter', 'presets', 'menu', 'chevron-down', 'text', 'web-page',
      'chevron-right', 'chevron-left', 'chevron-up', 'chevrons-up-down', 'arrow-down', 'arrow-up-right', 'refresh', 'minus', 'more', 'list', 'grid', 'link', 'share', 'pencil', 'loading', 'check-circle', 'info', 'help', 'error', 'shield', 'eye-off', 'star', 'bookmark', 'document', 'clock', 'calendar', 'globe', 'users',
      'bold', 'italic', 'underline', 'strikethrough', 'heading', 'list-numbered', 'align-left', 'align-center', 'quote', 'table', 'scissors', 'eraser', 'magic-wand', 'folder-open', 'folder-plus', 'file-plus', 'archive', 'clipboard', 'spreadsheet', 'pdf', 'cloud', 'mute', 'microphone-off', 'skip-forward', 'skip-back', 'repeat', 'video', 'music', 'record',
      'close-circle', 'blocked', 'tag', 'pin', 'sort', 'columns', 'dashboard', 'board', 'cursor', 'minimize', 'sign-in', 'zoom-in', 'trophy', 'streak', 'brain', 'notebook', 'library', 'calculator', 'leaf', 'inbox', 'reply', 'call', 'video-call', 'user-plus', 'smile', 'trend-up', 'trend-down', 'chart-stacked', 'chart-ranked', 'chart-matrix', 'chart-forecast', 'commit', 'pull-request', 'workflow', 'package', 'laptop', 'phone', 'keyboard', 'wifi', 'battery', 'hard-drive', 'cart', 'credit-card', 'wallet', 'gift', 'truck', 'map', 'map-pin', 'compass',
    ],
  },
  {
    kit: 'Charts', version: '0.1.0', date: '2026-12-27',
    summary: 'The first version, with 13 charts for React 18 and later.',
    changes: [
      'Import `@unlocalhosted/dither-charts/styles.css` once, next to your first chart.',
      'Nine everyday charts: bar, line, ranked bars, donut, stacked bars, scatter, radar, gauge and calendar.',
      'Three for comparing models: several lines, scores with a 95% range, and a matrix of measures.',
      'The forecast draws the days ahead as dust that is dense where a value is likely. Drag the day back to compare an old forecast with what happened.',
      'Every chart comes in dither, pixel, gooey and solid. Pixel and gooey stay out of your bundle until you import them.',
      'Bar, line, ranked and forecast charts have four looks: halftone, counted, window and shaded. The donut has flat, raised, stepped and textured.',
      'Use a named palette, five colors of your own, or five for light pages and five for dark ones.',
      'Children replace a chart’s layout, with parts such as `ChartTitle`, `ChartValue` and `ChartPlot`.',
      'Arrow keys read the values, and the charts follow the visitor’s reduced-motion setting.',
    ],
    known: [
      'Stacked bars, radar and several lines start in the `iris` palette. The README says every chart starts in `tide`.',
      'Give each chart a `title` or an `aria-label`. Without either, a screen reader finds no name for it.',
      '`ForecastChart` has no `onActiveChange`, though the README lists it for every chart.',
      'A bar chart accepts a material made for lines without a type error.',
      'The next version will rename `--page-ground` and `--page-ink`, so that every CSS variable starts with `--dc-`.',
    ],
  },
  {
    kit: 'Icons', version: '0.2.6', date: '2026-10-02',
    summary: 'A fix for outline icons that filled in where the page should show through.',
    changes: [],
  },
  {
    kit: 'Icons', version: '0.2.5', date: '2026-09-21',
    summary: 'Four commands for rewriting selected text.',
    changes: [
      'History’s arrowhead joins its arc, and the clock hand turns from its center.',
      'The newest reading icons have the same line weight as the first ones.',
    ],
    icons: ['simplify', 'tighten', 'vivid', 'transform-scope'],
  },
  {
    kit: 'Icons', version: '0.2.4', date: '2026-09-18',
    summary: 'Eight controls for a reading app: moving the tray, skipping, listening, and setting the pace.',
    changes: [],
    icons: ['drag-handle', 'skip-block', 'collapse-rail', 'headphones', 'reading-pace', 'reader-path', 'previous-word', 'next-word'],
  },
  {
    kit: 'Icons', version: '0.2.3', date: '2026-09-17',
    summary: 'Four icons for reading and listening, and an install command for shadcn projects.',
    changes: ['`npx shadcn@latest add https://dithered.dev/r/dither-icon.json` adds a client-safe `DitherIcon` to a project.'],
    icons: ['reading-focus', 'start-at-text', 'listen', 'read-aloud'],
  },
  {
    kit: 'Icons', version: '0.2.2', date: '2026-09-10',
    summary: 'Captions and guides that say what each animation does.',
    changes: [
      'The homepage, icon pages, docs and AI page use direct descriptions and action labels. No animation changed.',
      'Fixed search counts of one, words that joined at hidden line breaks on phones, and the title of the missing-page screen.',
    ],
  },
  {
    kit: 'Icons', version: '0.2.1', date: '2026-09-10',
    summary: 'A fix for the package download.',
    changes: ['“Download React package” in the installation guide downloads the archive from dithered.dev.'],
  },
  {
    kit: 'Icons', version: '0.2.0', date: '2026-09-10',
    summary: 'Five icons for moving around an app, and clearer motion for sixteen others. No export or prop was removed.',
    changes: [
      'Unlock rests open, so it can’t be mistaken for Lock when motion is off.',
      'Lock shakes and stays closed. Eye blinks, a star falls past Moon, and Bolt charges before it strikes.',
      'Search, Home, Settings, User, Check, Close, Plus, Sparkles, Sun, Terminal, CPU and Chart each have a new gesture.',
    ],
    icons: ['unlock', 'arrow-left', 'history', 'panel-left-close', 'zoom-out'],
  },
  {
    kit: 'Icons', version: '0.1.0', date: '2026-09-10',
    summary: 'The first version, with 68 animated icons for React and standalone SVG.',
    changes: [],
  },
];
/** Where a release sits on the page: `/changelog#icons-0.3.0`. */
export const releaseId = (release: Release) => `${release.kit.toLowerCase()}-${release.version}`;
export const releaseDate = (release: Release) => new Date(`${release.date}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const repos = { Icons: 'dither-icons', Charts: 'dither-charts' } as const;
export const packageOf = (release: Release) => `@unlocalhosted/${repos[release.kit]}`;
/** Where to get it and where its code is. */
export const releaseLinks = (release: Release) => [
  { label: 'npm', href: `https://www.npmjs.com/package/${packageOf(release)}/v/${release.version}` },
  { label: 'GitHub', href: `https://github.com/vijayksingh/${repos[release.kit]}/tree/v${release.version}` },
];
