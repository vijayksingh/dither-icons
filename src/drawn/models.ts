import {arc, clock, disc, roundPolygon, roundRect, sector, type Point} from '../motions/solid-geometry';
import {A, answer, at, black, blink, dark, drawing, E, F, I, L, M, move, P, paper, R, S, STEP, T, type Drawing, type Shape} from './kit';
import {actor, light} from '../motions/authoring';

/* MODEL MAKERS. The real marks are the reference; each drawing is our own object, made of the kit's raised parts. */
const line = (...points: Point[]) => points.map((p, i) => `${i ? 'L' : 'M'}${p.join(' ')}`).join('');

/* CLAUDE / eleven uneven rays, like a flower cut from clay. A thought runs once round them. */
const RAYS = [[3, 9.3], [36, 8.5], [67, 9.2], [98, 8.7], [130, 9.3], [162, 8.5], [195, 9.3], [227, 8.7], [260, 9.1], [292, 8.6], [326, 9.2]];
const claude = drawing('Claude', 'Models', 'A burst of eleven uneven rays.', ['anthropic', 'model', 'ai', 'opus', 'sonnet', 'fable', 'haiku'], [
  ...RAYS.map(([turn, reach], i): Shape => ({d: line(clock(12, 11.4, 2.3, turn), clock(12, 11.4, reach - 1.25, turn)), ink: E, stroke: 2.3, part: `claude-ray-${i}`, over: false})),
  {d: disc(12, 11.4, 2.9), ink: E, depth: 0, over: false, smooth: true},
], 1360, 'Each ray reaches out in turn, once round the burst.', ['Start', 'Go round', 'Rest'], RAYS.map(([turn], i) => {
  const [x, y] = clock(0, 0, 1.15, turn), t = 90 + i * 62;
  return move(1360, `claude-ray-${i}`, 12, 11.4, [t, [], S], [t + 130, [x, y]], [t + 200, [x, y]], [t + 420, [-x * .16, -y * .16]], [t + 540, []]);
}), true);

/* CLAUDE CODE / the terminal critter, one solid block with a face. It hops, lands heavy and blinks. */
const CRITTER = 'M5 5.6H19V9.2H21.8V12.6H19V19.4H16.9V15.8H15.5V19.4H13.4V15.8H10.6V19.4H8.5V15.8H7.1V19.4H5V12.6H2.2V9.2H5Z';
const hop: Parameters<typeof move>[4][] = [[120, [0, 1, 0, 1.05, .9], S], [330, [0, -3.2, 0, .97, 1.05], F], [500, [0, .7, 0, 1.08, .86], S], [640, [0, -.5, 0, .99, 1.02]], [780, []]];
const claudeCode = drawing('Claude Code', 'Models', 'The terminal critter.', ['anthropic', 'agent', 'cli', 'coding agent'], [
  {d: CRITTER, ink: E, part: 'claude-code-body'},
  ...[7.7, 14.5].map((x): Shape => ({d: roundRect(x, 8.6, 1.8, 2.9, .3), ...dark, inlay: true, part: 'claude-code-eyes'})),
], 1240, 'The critter crouches, hops and blinks.', ['Crouch', 'Hop', 'Blink'], [
  move(1240, 'claude-code-body', 12, 19.4, ...hop),
  move(1240, 'claude-code-eyes', 12, 19.4, ...hop, [900, []], [960, [0, 8.1, 0, 1, .1]], [1050, []]),
]);

/* OPENAI / six straps woven into a ring. Each goes over the next, all the way round. */
const STRAP = (i: number) => {
  const a = i * 60 * Math.PI / 180, q = ([t, n]: Point) => `${(12 + t * Math.cos(a) + n * Math.sin(a)).toFixed(2)} ${(11.4 + t * Math.sin(a) - n * Math.cos(a)).toFixed(2)}`;
  return `M${q([-3.7, 4.2])}C${q([-4.1, 8.9])} ${q([1.5, 10])} ${q([3.5, 6.6])}L${q([5.3, 3.5])}`;
};
const strapInk = (i: number) => i % 2 ? {ink: T} as const : {ink: M} as const;
const openai = drawing('OpenAI', 'Models', 'Six straps woven into a ring.', ['gpt', 'chatgpt', 'model', 'ai'], [
  ...[5, 4, 3, 2, 1, 0].map((i): Shape => ({d: STRAP(i), ...strapInk(i), stroke: 2.5, depth: .9, part: `openai-strap-${i}`})),
  {d: STRAP(5), ...strapInk(5), stroke: 2.5, depth: .9, part: 'openai-strap-5', clip: `M12 11.4L${clock(12, 11.4, 30, 300).join(' ')}L${clock(12, 11.4, 30, 390).join(' ')}Z`},
], 1300, 'The straps pull tight, one pair after another, and let go.', ['Loosen', 'Pull', 'Hold'], [0, 1, 2, 3, 4, 5].map(i => {
  const [x, y] = clock(0, 0, 1, i * 60), t = (i % 3) * 70;
  return move(1300, `openai-strap-${i}`, 12, 11.4, [120 + t, [x * .8, y * .8], F], [330 + t, [-x * .55, -y * .55], S], [430 + t, [-x * .35, -y * .35]], [760 + t, [-x * .35, -y * .35]], [980 + t, [x * .1, y * .1]]);
}));

/* CODEX / a puffy cloud with a prompt in it. */
const PUFFS = [0, 60, 120, 180, 240, 300].map(a => clock(12, 11.3, 4.9, a + 30));
const codex = drawing('Codex', 'Models', 'A cloud with a prompt in it.', ['openai', 'agent', 'cli', 'coding agent'], [
  ...PUFFS.map(([x, y], i): Shape => ({d: disc(x, y, 4.3), ink: i < 2 || i === 5 ? I : T, part: `codex-puff-${i}`, over: false})),
  {d: disc(12, 11.3, 6.6), ink: I, tone: .62, depth: 0, over: false},
  {d: 'M8 8.2L11.2 11.4L8 14.6', ...paper, stroke: 2, inlay: true, part: 'codex-prompt'}, {d: 'M13 14.6H16.4', ...paper, stroke: 2, inlay: true, part: 'codex-cursor'},
], 1280, 'The prompt pushes forward and the cloud swells round it.', ['Ready', 'Send', 'Swell'], [
  move(1280, 'codex-prompt', 8, 11.4, [120, [-.6]], [300, [1.5]], [380, [1]], [700, [1]], [900, []]),
  move(1280, 'codex-cursor', 13, 14.6, [260, []], [330, [.4, 0, 0, .1]], [470, [.4, 0, 0, 1.15]], [640, [0, 0, 0, .1]], [780, []]),
  ...PUFFS.map((_, i) => { const [x, y] = clock(0, 0, 1, i * 60 + 30); return move(1280, `codex-puff-${i}`, 12, 11.3, [300 + i * 30, [], S], [460 + i * 30, [x * .9, y * .9]], [760 + i * 20, [-x * .15, -y * .15]], [940 + i * 20, []]); }),
], true);

/* GEMINI / a star cut like a gem, and its twin. They turn to face each other. */
const facet = (x: number, y: number, r: number, quarter: number) => {
  const [a, b] = [quarter * 90, quarter * 90 + 90], p = (k: number, d: number) => clock(x, y, r * k, d).join(' ');
  return `M${x} ${y}L${p(1, a)}C${p(.46, a + 12)} ${p(.46, b - 12)} ${p(1, b)}Z`;
};
const gem = (x: number, y: number, r: number, part: string, inks: Shape[]) => inks.map((ink, i): Shape => ({...ink, d: facet(x, y, r, i), part, over: false, fine: true}));
const cut = (ink: 'tide' | 'iris' | 'riso', tone: number, mono: number) => ({ink, tone, mono, d: ''}) as Shape;
const gemini = drawing('Gemini', 'Models', 'A four-point star and its twin, cut like gems.', ['google', 'model', 'ai', 'antigravity'], [
  ...gem(18.6, 5.5, 4.4, 'gemini-twin', [cut(R, .74, .8), cut(I, .5, .5), cut(I, .66, .7), cut(R, .9, 1)]),
  ...gem(10.2, 12.4, 9, 'gemini-star', [cut(T, .72, .85), cut(I, .46, .5), cut(I, .64, .7), cut(T, .92, 1)]),
], 1340, 'The star and its twin turn round, one each way.', ['Turn away', 'Face', 'Shine'], [
  move(1340, 'gemini-star', 10.2, 12.4, [110, [0, 0, 0, 1.05, .97], F], [360, [0, 0, 0, .05, 1.04], S], [620, [0, 0, 0, 1.05, .98]], [800, [0, 0, 0, .985, 1.01]], [960, []]),
  move(1340, 'gemini-twin', 18.6, 5.5, [240, [0, 0, 0, 1.06, .96], F], [480, [0, 0, 0, .05, 1.05], S], [740, [0, 0, 0, 1.1, .96]], [940, [0, 0, 0, .98, 1.01]], [1080, []]),
], true);

/* GOOGLE / the G as four pieces of one ring, with the bar pushed in like a drawer. */
const G = {x: 11.6, y: 11.4, inner: 4.7, outer: 9.3};
const g = (from: number, to: number) => sector(G.x, G.y, G.inner, G.outer, from, to, .5);
const SIDES = [['google-red', 303, 409, E], ['google-yellow', 236, 303, P], ['google-green', 142, 236, M], ['google-blue', 96, 142, T]] as const;
const google = drawing('Google', 'Models', 'Four pieces of a ring and a bar.', ['search', 'gemini', 'company', 'g'], [
  ...SIDES.map(([part, from, to, ink]): Shape => ({d: g(from, to), ink, part, over: false})),
  {d: roundRect(11.8, 9.5, 9.6, 4.1, .8), ink: T, part: 'google-bar'},
], 1320, 'The ring opens piece by piece and the bar slides home.', ['Open', 'Go round', 'Close'], [
  ...SIDES.map(([part, from, to], i) => { const [x, y] = clock(0, 0, 1.3, (from + to) / 2), t = 100 + i * 80; return move(1320, part, G.x, G.y, [t, [], S], [t + 170, [x, y]], [t + 330, [x, y]], [t + 520, [-x * .12, -y * .12]], [t + 640, []]); }),
  move(1320, 'google-bar', 21, 11.5, [90, []], [300, [2.4], S], [560, [2.4], F], [740, [-.9], S], [900, [.2]], [1020, []]),
], true);

/* MISTRAL / an M of bricks from yellow down to red. The mistral is a wind, and it leans on the rows. */
const brick = (column: number, row: number) => roundRect(2.95 + column * 3.65, 2.1 + row * 3.65, 3.5, 3.5, .55);
const ROWS = [[0, 4], [0, 1, 3, 4], [0, 1, 2, 3, 4], [0, 2, 4], [0, 4]];
const ROW_INKS = [{ink: P, tone: .84}, {ink: P, tone: .62}, {ink: E, tone: .74}, {ink: E, tone: .54}, {ink: R, tone: .5}] as const;
const mistral = drawing('Mistral', 'Models', 'An M of colored bricks.', ['model', 'ai', 'codestral', 'wind'], ROWS.map((row, i): Shape => ({d: row.map(c => brick(c, i)).join(''), ...ROW_INKS[i], part: `mistral-row-${i}`, over: false, mono: 1 - i * .13})),
1300, 'A gust pushes the bricks aside, row after row.', ['Lull', 'Gust', 'Settle'], ROWS.map((_, i) => move(1300, `mistral-row-${i}`, 12, 11, [80 + i * 45, [-.35]], [270 + i * 45, [2.5 - i * .35], S], [420 + i * 45, [2 - i * .3]], [560 + i * 45, [2.2 - i * .3]], [800 + i * 40, [-.5]], [960 + i * 40, [.12]], [1080 + i * 30, []])), true);

/* DEEPSEEK / a whale over its own water. It goes down for something and brings it up. */
const SEA = 'M-1 17.5C1.2 16.1 3 16.1 5 17.5S9 18.7 11.4 17.5S15.6 16.1 17.8 17.5S22.4 18.9 25 17.3V26H-1Z';
const whale: Parameters<typeof move>[4][] = [[140, [0, -.8, -5]], [420, [-.6, 5.4, -15]], [640, [-.6, 5.4, -10], S], [880, [0, -1.1, 6]], [1060, [0, .3, -1]], [1200, []]];
const WATER = 'M-4 -10H28V22.4H-4Z';
const deepseek = drawing('DeepSeek', 'Models', 'A whale at the surface.', ['model', 'ai', 'whale', 'dive'], [
  {d: 'M2.4 12.6C2.4 7.8 6.2 4.9 10.8 4.9C14.9 4.9 17 7.4 17.9 10C18.7 9.6 19.1 8.7 19 7.6C17.3 7.2 16.2 5.8 16.3 3.8C17.9 3.6 19.3 4.3 20 5.6C20.7 4.1 22 3.2 23.5 3.3C23.7 5.4 22.7 7 21.2 7.6C21.6 13.8 17.6 19.4 10.6 19.4C5.6 19.4 2.4 16.8 2.4 12.6Z', ink: T, part: 'deepseek-whale', clip: WATER},
  {d: 'M2.9 13.4C5.4 15.6 9.4 16.4 14.6 15.2C13.4 17.6 11.8 18.8 9.8 18.8C6 18.8 3.2 16.8 2.9 13.4Z', ...paper, inlay: true, part: 'deepseek-whale', clip: WATER},
  {d: disc(7.4, 10.4, .95), ...dark, inlay: true, part: 'deepseek-whale', clip: WATER},
  {d: SEA, ink: I, tone: .56, depth: 0, clip: roundRect(1.4, 10, 21.2, 12.2, 2.6)},
  {mark: 'deepseek-spout', d: 'M8.6 3.4C8.6 1.8 7.4 1.2 6 1.5M10 3.4C10 1.8 11.2 1.2 12.6 1.5', ink: T, width: 1},
], 1420, 'The whale goes under and comes up with a breath.', ['Arch', 'Dive', 'Breathe'], [
  move(1420, 'deepseek-whale', 11, 12, ...whale), answer(1420, 'deepseek-spout', 9.3, 3.6, 880, 980, 1240, [0, 1.4, 0, .5, .2], [], [0, -.6]),
]);

/* GROK / a ring split along one line, and a needle that goes straight through. */
const grok = drawing('Grok', 'Models', 'A split ring with a needle through it.', ['xai', 'model', 'ai'], [
  {d: arc(12, 11.4, 7.3, 64, 206), ...black, stroke: 2.7, part: 'grok-right'}, {d: arc(12, 11.4, 7.3, 244, 386), ...black, stroke: 2.7, part: 'grok-left'},
  {d: roundPolygon([[2.2, 21], [10.8, 10.3], [21.8, 1.8], [13.2, 12.5]], .5), ink: P, part: 'grok-needle', fine: true},
], 1240, 'The needle draws back and shoots through, and the ring kicks open.', ['Draw back', 'Shoot', 'Ring'], [
  move(1240, 'grok-needle', 12, 11.4, [170, [-3, 3], F], [350, [1.7, -1.7], S], [470, [.8, -.8]], [720, [.8, -.8]], [960, []]),
  move(1240, 'grok-right', 12, 11.4, [320, [], S], [440, [1.1, .9]], [700, [.7, .6]], [920, [-.1, -.1]], [1040, []]),
  move(1240, 'grok-left', 12, 11.4, [320, [], S], [440, [-1.1, -.9]], [700, [-.7, -.6]], [920, [.1, .1]], [1040, []]),
]);

/* KIMI / a K with the moon over its shoulder. Moonshot: the moon sets behind the letter and is shot back up. */
const kimi = drawing('Kimi', 'Models', 'A K with the moon over its shoulder.', ['moonshot', 'model', 'ai', 'moon'], [
  {d: 'M21.2 2.3A4.1 4.1 0 1 0 23 8.4A3.5 3.5 0 0 1 21.2 2.3Z', ink: P, part: 'kimi-moon'},
  {d: 'M8.4 12.4L14 5.2', ink: I, stroke: 4.1, part: 'kimi-letter', over: false}, {d: 'M9 11.4L15.2 17.9', ink: I, stroke: 4.1, part: 'kimi-letter', over: false}, {d: 'M5 5V18', ink: I, stroke: 4.1, part: 'kimi-letter', over: false},
], 1360, 'The moon sinks behind the K and shoots back up.', ['Set', 'Load', 'Shoot'], [
  move(1360, 'kimi-moon', 19.4, 5.6, [100, [.2, -.5], F], [420, [-6.6, 8.6]], [540, [-6.6, 8.6], S], [760, [1.2, -1.6]], [920, [-.2, .3]], [1060, []]),
  move(1360, 'kimi-letter', 9, 20, [400, [], S], [500, [0, .3, -1.5, 1.02, .95]], [620, [0, 0, 1.5, .99, 1.02]], [820, []]),
]);

/* META / one ribbon, twice across. It has a front and a back, and the crossing is real. */
const ribbon = (left: boolean) => { const x = (v: number) => left ? v : 24 - v; return `M${x(5.3)} 17.2C${x(2.3)} 17.2 ${x(1.9)} 12.9 ${x(3.3)} 9.3C${x(4.9)} 5 ${x(8.3)} 4.4 ${x(10.8)} 8.3L${x(14.4)} 14.1C${x(16)} 16.6 ${x(17.2)} 17.3 ${x(18.7)} 17.2`; };
const sway: Parameters<typeof move>[4][] = [[140, [0, .3, 0, 1.04, .95]], [380, [0, 0, -9, .97, 1.02]], [600, [0, 0, 8, .98, 1.02]], [800, [0, 0, -3]], [980, []]];
const meta = drawing('Meta', 'Models', 'A ribbon in a loop that crosses itself.', ['muse', 'llama', 'model', 'ai', 'infinity'], [
  {d: ribbon(false), ink: I, stroke: 3.2, part: 'meta-back'}, {d: ribbon(true), ink: T, stroke: 3.2, part: 'meta-front'},
], 1240, 'The ribbon rocks one way and then the other.', ['Press', 'Rock', 'Settle'], [move(1240, 'meta-back', 12, 11.6, ...sway), move(1240, 'meta-front', 12, 11.6, ...sway.map(([t, v, e]) => [t + 40, v, e] as const))]);

/* MICROSOFT / the old waving window. The wave starts at the pole. */
const pane = (x: number, y: number, crest: number) => `M${x} ${y}C${x + 2.8} ${y - 1.5 * crest} ${x + 5.6} ${y - 1.5 * crest} ${x + 8.5} ${y}V${y + 7.3}C${x + 5.6} ${y + 7.3 - 1.5 * crest} ${x + 2.8} ${y + 7.3 - 1.5 * crest} ${x} ${y + 7.3}Z`;
const PANES = [[3, 4.1, 1, E], [12.4, 4.1, -1, M], [3, 12.2, 1, T], [12.4, 12.2, -1, P]] as const;
const microsoft = drawing('Microsoft', 'Models', 'Four panes of a waving window.', ['mai', 'windows', 'azure', 'company'], PANES.map(([x, y, crest, ink], i): Shape => ({d: pane(x, y, crest), ink, part: `microsoft-pane-${i}`, over: false, mono: [1, .8, .8, .6][i]})),
1300, 'A wave runs across the four panes.', ['Still', 'Wave', 'Settle'], PANES.map(([x, y], i) => { const t = 90 + (i % 2) * 120 + (i > 1 ? 40 : 0); return move(1300, `microsoft-pane-${i}`, x + 4.2, y + 3.6, [t, []], [t + 170, [.2, -1.5, -5]], [t + 370, [0, 1.1, 5]], [t + 560, [0, -.4, -2]], [t + 740, []]); }), true);

/* GLM / a Z folded from one strip of paper. Pulled by its ends, it snaps flat. */
const glm = drawing('GLM', 'Models', 'A Z folded from one strip.', ['z.ai', 'zhipu', 'model', 'ai'], [
  {d: roundPolygon([[20.8, 3], [15, 3], [3.2, 20], [9, 20]], .5), ink: T, tone: .44, part: 'glm-fold', mono: .5},
  {d: roundPolygon([[3.4, 3], [20.8, 3], [17.7, 7.6], [3.4, 7.6]], .6), ink: T, part: 'glm-top'}, {d: roundPolygon([[6.3, 15.4], [20.6, 15.4], [20.6, 20], [3.2, 20]], .6), ink: T, part: 'glm-bottom'},
], 1200, 'The two ends are pulled out and spring back.', ['Hold', 'Pull', 'Snap'], [
  move(1200, 'glm-top', 12, 5, [120, [.4]], [360, [-2]], [620, [-2], F], [760, [.6], S], [900, [-.15]], [1000, []]), move(1200, 'glm-bottom', 12, 18, [120, [-.4]], [360, [2]], [620, [2], F], [760, [-.6], S], [900, [.15]], [1000, []]),
  move(1200, 'glm-fold', 12, 11.5, [120, []], [360, [0, 0, 7, 1, .98]], [620, [0, 0, 7, 1, .98], F], [760, [0, 0, -2], S], [920, []]),
]);

/* OLLAMA / a llama that chews. */
const ollama = drawing('Ollama', 'Models', 'A llama’s head.', ['local models', 'llama', 'run models'], [
  {d: 'M8.9 8.4C7 6.6 6.3 4.4 6.9 2.9', ...paper, stroke: 2.9, part: 'ollama-ear-left'}, {d: 'M15.1 8.4C17 6.6 17.7 4.4 17.1 2.9', ...paper, stroke: 2.9, part: 'ollama-ear-right'},
  {d: 'M8.2 7C7.4 5.8 7 4.6 7.1 3.6', ink: R, stroke: 1.1, inlay: true, part: 'ollama-ear-left'}, {d: 'M15.8 7C16.6 5.8 17 4.6 16.9 3.6', ink: R, stroke: 1.1, inlay: true, part: 'ollama-ear-right'},
  {d: 'M6.5 11.6C6.5 8.4 8.8 6.6 12 6.6S17.5 8.4 17.5 11.6V18.2C17.5 20 16.4 20.9 14.8 20.9H9.2C7.6 20.9 6.5 20 6.5 18.2Z', ...paper},
  ...([[9.6, 6.6], [14.4, 6.6], [12, 5.7]] as const).map(([x, y]): Shape => ({d: disc(x, y, 2), ...paper, depth: .6, over: false})),
  {d: disc(8.7, 11.5, .95), ...dark, inlay: true, part: 'ollama-eye-left'}, {d: disc(15.3, 11.5, .95), ...dark, inlay: true, part: 'ollama-eye-right'},
  {d: roundRect(8.7, 12.7, 6.6, 6, 3), ink: P, tone: .76, depth: .5, part: 'ollama-snout'},
  {d: 'M10.9 14.5L12 15.4L13.1 14.5M12 15.4V16.8', ...dark, stroke: .9, inlay: true, part: 'ollama-snout'},
], 1420, 'The llama flicks an ear, blinks and chews.', ['Flick', 'Blink', 'Chew'], [
  move(1420, 'ollama-ear-left', 8.9, 8.4, [90, []], [190, [0, 0, -17]], [310, [0, 0, 6]], [420, []]), move(1420, 'ollama-ear-right', 15.1, 8.4, [620, []], [720, [0, 0, 15]], [840, [0, 0, -5]], [950, []]),
  blink(1420, 'ollama-eye-left', 8.7, 11.5, 360), blink(1420, 'ollama-eye-right', 15.3, 11.5, 360),
  move(1420, 'ollama-snout', 12, 13.4, [480, []], [600, [1, .4, 3]], [740, [-1, .1, -3]], [880, [.9, .4, 3]], [1020, [-.7, .1, -2]], [1160, []]),
]);

void at; void actor; void light; void L; void STEP; void A;
export const models: Record<string, Drawing> = {claude, 'claude-code': claudeCode, openai, codex, gemini, google, mistral, deepseek, grok, kimi, meta, microsoft, glm, ollama};
