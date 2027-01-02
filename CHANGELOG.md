# Changelog

What changed in Dither Icons, Dither Charts and this site, newest first. The same list, with the new icons drawn, is at [dithered.dev/changelog](https://dithered.dev/changelog). It is written in `demo/content/changelog.ts`.

## 0.4.4 (2027-01-03)

Shuffle on the Charts page changes the numbers too. The icons are the same as in 0.4.0.

### On dithered.dev

- Shuffle gives a chart new numbers along with a new look, mostly in another unit, and you can watch its marks move to them. Riders become minutes late, then bikes.
- Published model results are never made up: they switch to another measure from the same source, another way to read it, or another order.
- Cards keep their height when you shuffle, so the page stays still.

## Dither Charts 0.2.0 (2027-01-02)

Gooey charts are jelly. No prop changed, so charts you already have keep working.

- Each bar, line and area is one soft body that sways when you touch it and settles in under a second. The end that shows the value stays where the value is.
- It works in every kind of chart. Gooey no longer draws the halftone dots.

### Known problems

- In the halftone look, which is the default, `solid` draws the same dots as `dither`. Add `variant="shaded"` to see the solid material in a bar, line, ranked or forecast chart.

## 0.4.3 (2027-01-02)

The site uses Dither Charts 0.2.0. The icons are the same as in 0.4.0.

### On dithered.dev

- The gooey charts on the site are now the ones you get from npm.

## 0.4.2 (2027-01-02)

Install commands you can read. The icons are the same as in 0.4.0.

### On dithered.dev

- The install commands are `npm install @unlocalhosted/dither-icons` and `npm install @unlocalhosted/dither-charts` again, and the examples import from the same names. If you used the longer commands from 0.4.1, your imports go on working.
- Install on the homepage also shows how to add components, Pixels and scenes.

## 0.4.1 (2027-01-02)

Components and Pixels on dithered.dev. The icons are the same as in 0.4.0.

### Known problems

- The new gooey charts are on the site first. The package on npm, Dither Charts 0.1.0, still draws the earlier ones.

### On dithered.dev

- A page for Components: a chat, tool calls, permissions, agents at work, progress, a spinner, a placeholder and more. You copy the files into your project, and most come dithered or plain.
- `useTask` takes care of calls that race, fail, repeat or come late. Progress, the spinner and the placeholder take it as a prop.
- Progress comes in five styles and the spinner in six. Each is flat, or solid if you ask for it.
- Pixels: one ball of dots that turns into a shape for each thing an agent does, in the page, the browser tab or the Mac’s menu bar.
- The docs cover the components, with a page for each.
- The Charts page is in groups like the icons, and gooey charts are jelly that sways when you touch it.
- Examples import from `dither-icons` and `dither-charts`. The install commands set those names up, so use the whole command. Imports with the full names go on working.

## 0.4.0 (2026-12-28)

20 new icons for the tool calls agents make, 318 in all.

- Icons for using a page or a computer, such as Click, Fill Form, Scroll, Preview and Logs.
- Icons for getting and making things, such as Fetch Page, API Request, Generate Image and Translate.
- Icons for working with other agents: Message Agent, Report Back and Parallel.
- Each comes in color, soft, dither and solid, with its own motion. Icons you already use look the same.

### On dithered.dev

- The Agents section has two new groups: Browser and computer, and Getting and making things.

20 new icons: Click, Fill Form, Scroll, New Tab, Resize Window, Preview, Computer Use, Fetch Page, API Request, Logs, List Files, Find Tool, Install, Message Agent, Report Back, Parallel, Send File, Generate Image, Transcribe, Translate.

## 0.3.1 (2026-12-28)

Docs for the charts on dithered.dev. The icons are the same as in 0.3.0.

### On dithered.dev

- Docs for Dither Charts: a guide in eight parts, and a page for each of the 13 charts.
- The examples in the docs are live. Change a chart’s look, material or palette and the code beside it changes too.
- Every chart’s page lists its props, its arrow keys and its limits.
- The charts install from npm with `npm install @unlocalhosted/dither-charts`.

## 0.3.0 (2026-12-27)

209 new icons, two materials in color, and a site that covers charts and scenes too.

### Before you update

- The outline material is gone. `texture="outline"` is a type error in TypeScript, and in plain JavaScript it draws the solid icon. Use `soft` or `solid` at small sizes.

### What changed

- The `color` material draws raised parts in the kit’s palettes. It works from 24px up.
- The `soft` material draws light lines over a pale tint, for 16 to 24px. Every icon has a separate, simpler drawing for it.
- `palette` picks the lead palette of a color or soft icon: iris, tide, moss, phosphor, ember, riso or ash. Left out, each icon uses its own.
- `appearance` says whether a color or soft icon sits on a light or a dark page. By default it reads the text color around it.
- Icons you already use look the same: `texture` is still `dither` unless you set it.
- `loading` and `refresh` repeat for as long as `active` is true, then finish the turn they are in. They stay still under reduced motion.
- The package is about 210 KB gzipped, up from 100 KB. Named exports still share one catalog.

### On dithered.dev

- A page for the icons, with all 298 by section and a search you can link to.
- A page for Dither Charts, with 13 charts to try in four materials.
- The Scene studio edits an eclipse, an orb and a moon over water, and exports PNG, MP4 or React.
- Every page can be read without JavaScript, and an address that doesn’t exist now answers with a 404.

209 new icons: Agent, Thinking, Waiting, Hand-off, Read File, Write File, Edit File, Browser, Web Search, Plan, Server, Ask, Approve, Stop, Warning, Permission, Receipt, Diff, Build, Branch, Merge, Ship, Context, Compact, Memory, Cost, Tool, Connector, Skill, Find in Files, Database, Screenshot, Subagents, Trace, Watch, Schedule, Attach, Slash Command, Microphone, Prompt, Thumbs Up, Thumbs Down, Eval, Dataset, Sandbox, Key, Hook, Queue, Claude, Claude Code, OpenAI, Codex, Gemini, Google, Mistral, DeepSeek, Grok, Kimi, Meta, Microsoft, GLM, Ollama, GitHub, Git, Docker, Cloudflare, Hugging Face, Figma, npm, Python, Rust, React, Postgres, Apple, Bun, Colab, X, LinkedIn, Node, TypeScript, Swift, Vite, Playwright, Convex, Supabase, PostHog, Sentry, Line Chart, Donut Chart, Scatter Chart, Radar Chart, Undo, Redo, Shuffle, Crop, Palette, Image, Filter, Presets, Menu, Chevron Down, Text, Web Page, Chevron Right, Chevron Left, Chevron Up, Chevrons Up Down, Arrow Down, Arrow Up Right, Refresh, Minus, More, List, Grid, Link, Share, Pencil, Loading, Check Circle, Info, Help, Error, Shield, Eye Off, Star, Bookmark, Document, Clock, Calendar, Globe, Users, Bold, Italic, Underline, Strikethrough, Heading, Numbered List, Align Left, Align Center, Quote, Table, Scissors, Eraser, Magic Wand, Folder Open, New Folder, New File, Archive, Clipboard, Spreadsheet, PDF, Cloud, Mute, Microphone Off, Skip Forward, Skip Back, Repeat, Video, Music, Record, Close Circle, Blocked, Tag, Pin, Sort, Columns, Dashboard, Board, Cursor, Minimize, Sign In, Zoom In, Trophy, Streak, Brain, Notebook, Library, Calculator, Leaf, Inbox, Reply, Call, Video Call, Add Person, Smile, Trend Up, Trend Down, Stacked Chart, Ranked Chart, Matrix Chart, Forecast Chart, Commit, Pull Request, Workflow, Package, Laptop, Phone, Keyboard, Wifi, Battery, Hard Drive, Cart, Credit Card, Wallet, Gift, Truck, Map, Map Pin, Compass.

## Dither Charts 0.1.0 (2026-12-27)

The first version, with 13 charts for React 18 and later.

- Import `@unlocalhosted/dither-charts/styles.css` once, next to your first chart.
- Nine everyday charts: bar, line, ranked bars, donut, stacked bars, scatter, radar, gauge and calendar.
- Three for comparing models: several lines, scores with a 95% range, and a matrix of measures.
- The forecast draws the days ahead as dust that is dense where a value is likely. Drag the day back to compare an old forecast with what happened.
- Every chart comes in dither, pixel, gooey and solid. Pixel and gooey stay out of your bundle until you import them.
- Bar, line, ranked and forecast charts have four looks: halftone, counted, window and shaded. The donut has flat, raised, stepped and textured.
- Use a named palette, five colors of your own, or five for light pages and five for dark ones.
- Children replace a chart’s layout, with parts such as `ChartTitle`, `ChartValue` and `ChartPlot`.
- Arrow keys read the values, and the charts follow the visitor’s reduced-motion setting.

### Known problems

- Stacked bars, radar and several lines start in the `iris` palette. The README says every chart starts in `tide`.
- Give each chart a `title` or an `aria-label`. Without either, a screen reader finds no name for it.
- `ForecastChart` has no `onActiveChange`, though the README lists it for every chart.
- A bar chart accepts a material made for lines without a type error.
- The next version will rename `--page-ground` and `--page-ink`, so that every CSS variable starts with `--dc-`.

## 0.2.6 (2026-10-02)

A fix for outline icons that filled in where the page should show through.

## 0.2.5 (2026-09-21)

Four commands for rewriting selected text.

- History’s arrowhead joins its arc, and the clock hand turns from its center.
- The newest reading icons have the same line weight as the first ones.

4 new icons: Simplify, Tighten, Vivid, Transform Scope.

## 0.2.4 (2026-09-18)

Eight controls for a reading app: moving the tray, skipping, listening, and setting the pace.

8 new icons: Drag Handle, Skip Block, Collapse Rail, Headphones, Reading Pace, Reader Path, Previous Word, Next Word.

## 0.2.3 (2026-09-17)

Four icons for reading and listening, and an install command for shadcn projects.

- `npx shadcn@latest add https://dithered.dev/r/dither-icon.json` adds a client-safe `DitherIcon` to a project.

4 new icons: Reading Focus, Start at Text, Listen, Read Aloud.

## 0.2.2 (2026-09-10)

Captions and guides that say what each animation does.

- The homepage, icon pages, docs and AI page use direct descriptions and action labels. No animation changed.
- Fixed search counts of one, words that joined at hidden line breaks on phones, and the title of the missing-page screen.

## 0.2.1 (2026-09-10)

A fix for the package download.

- “Download React package” in the installation guide downloads the archive from dithered.dev.

## 0.2.0 (2026-09-10)

Five icons for moving around an app, and clearer motion for sixteen others. No export or prop was removed.

- Unlock rests open, so it can’t be mistaken for Lock when motion is off.
- Lock shakes and stays closed. Eye blinks, a star falls past Moon, and Bolt charges before it strikes.
- Search, Home, Settings, User, Check, Close, Plus, Sparkles, Sun, Terminal, CPU and Chart each have a new gesture.

5 new icons: Unlock, Back, History, Collapse Panel, Zoom Out.

## 0.1.0 (2026-09-10)

The first version, with 68 animated icons for React and standalone SVG.
