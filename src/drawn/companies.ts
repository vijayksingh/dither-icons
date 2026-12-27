import {clock, disc, roundPolygon, roundRect, sector, type Point} from '../motions/solid-geometry';
import {A, answer, black, blink, dark, drawing, E, F, I, M, metal, move, P, paper, R, S, T, type Drawing, type Shape} from './kit';

/* COMPANIES AND TOOLS from the logs. The real marks and mascots are the reference; the objects are ours. */

/* GITHUB / the cat, and the tail that isn't quite a cat's. */
const tilt: Parameters<typeof move>[4][] = [[260, []], [420, [0, 0, -5]], [620, [0, 0, 4]], [820, [0, 0, -1]], [960, []]];
const github = drawing('GitHub', 'Companies', 'A cat with an octopus’s tail.', ['git', 'repository', 'pull request', 'octocat', 'code hosting'], [
  {d: 'M9.4 19.6H7.2C4.4 19.6 5.4 16.8 2.6 16.6', ...black, stroke: 2.1, part: 'github-tail', over: false},
  {d: roundRect(8, 15, 8, 6.6, 2), ...black, over: false},
  {d: 'M4.4 2.9C4.7 2.1 5.5 2.1 6.3 2.4C7.6 2.9 8.8 3.6 9.7 4.3C11.2 4 12.8 4 14.3 4.3C15.2 3.6 16.4 2.9 17.7 2.4C18.5 2.1 19.3 2.1 19.6 2.9C20.2 4.6 20.1 6.1 19.8 7.1C20.8 8.3 21.3 9.7 21.3 11.2C21.3 15.7 17.9 17.6 12 17.6S2.7 15.7 2.7 11.2C2.7 9.7 3.2 8.3 4.2 7.1C3.9 6.1 3.8 4.6 4.4 2.9Z', ...black, part: 'github-head'},
  {d: 'M5 12.2C5 9.7 6.6 8.7 8.6 8.9C10.8 9.1 13.2 9.1 15.4 8.9C17.4 8.7 19 9.7 19 12.2C19 15 16.6 16.1 12 16.1S5 15 5 12.2Z', ink: P, tone: .84, inlay: true, part: 'github-head'},
  {d: roundRect(7.5, 10.4, 2, 3.3, 1), ...dark, part: 'github-eye-left', over: false}, {d: roundRect(14.5, 10.4, 2, 3.3, 1), ...dark, part: 'github-eye-right', over: false},
  {d: disc(12, 14, .6), ink: E, depth: 0, over: false, part: 'github-head'},
], 1300, 'The cat wags its tail, tips its head and blinks.', ['Wag', 'Tip', 'Blink'], [
  move(1300, 'github-tail', 9.4, 19.6, [130, [0, 0, 14]], [300, [0, 0, -20]], [470, [0, 0, 14]], [640, [0, 0, -9]], [820, []]),
  move(1300, 'github-head', 12, 17, ...tilt),
  ...([['left', 8.5], ['right', 15.5]] as const).map(([side, x]) => move(1300, `github-eye-${side}`, x, 12, [420, [side === 'left' ? -.4 : -.4, side === 'left' ? .3 : -.3]], [560, []], [640, [0, 0, 0, 1, .12]], [730, []])),
]);

/* GIT / a tile with a branch cut into it, and a commit that moves over. */
const git = drawing('Git', 'Companies', 'A diamond tile with a branch cut in.', ['version control', 'branch', 'commit', 'merge'], [
  {d: roundPolygon([[12, .9], [22.6, 11.4], [12, 21.9], [1.4, 11.4]], 2.2), ink: E},
  {d: 'M9.6 6.4V16.6M9.6 7.6C9.6 10.6 15.6 8.6 15.6 12', ...paper, stroke: 1.5, inlay: true}, {d: disc(9.6, 16.4, 1.9), ...paper, inlay: true}, {d: disc(15.6, 12.4, 1.9), ...paper, inlay: true},
  {d: disc(9.6, 6.6, 1.9), ink: P, depth: .6, part: 'git-commit'},
], 1260, 'A commit leaves the trunk and lands on the branch.', ['Lift', 'Cross', 'Land'], [
  move(1260, 'git-commit', 9.6, 6.6, [110, [0, -.6]], [260, [.4, 1.9], 'linear'], [360, [3, 3, 0], 'linear'], [470, [5.9, 4.3], F], [560, [6, 5.9, 0, 1.1, .85], S], [660, [6, 5.7]], [860, [6, 5.8]], [1080, [0, -.3]], [1160, []]),
]);

/* DOCKER / the whale with its cargo. One box is still coming aboard. */
const load: Parameters<typeof move>[4][] = [[560, []], [660, [0, 1.1, -1.5], S], [840, [0, -.4, .8]], [1020, []]];
const box = (column: number, row: number) => roundRect(2.6 + column * 3.15, 9.2 - row * 3.1, 2.95, 2.9, .5);
const docker = drawing('Docker', 'Companies', 'A whale carrying containers.', ['containers', 'whale', 'image', 'devops'], [
  ...([[0, 0, M], [1, 0, R], [2, 0, I], [3, 0, E], [1, 1, T], [2, 1, M]] as const).map(([c, r, ink]): Shape => ({d: box(c, r), ink, depth: .6, part: 'docker-ship', over: false, mono: [.6, .8, 1, .7][(c + r) % 4]})),
  {d: box(2, 2), ink: P, depth: .6, part: 'docker-box', over: false},
  {d: 'M1.4 12.4H16.4C16.7 10.7 16.3 9.3 15.5 8.2C17.6 8.4 19 9.6 19.4 11.3C20.6 10.9 22 11.1 23 11.9C22.4 13.7 20.9 14.6 19 14.6C17.4 18.6 13.8 20.9 9.2 20.9C4.4 20.9 1.4 18 1.4 12.4Z', ink: T, part: 'docker-ship'},
  {d: 'M2.4 16.2C5.6 18.2 11 18.2 15.6 16.6C13.8 19 11.6 20 9 20C5.6 20 3.2 18.6 2.4 16.2Z', ...paper, inlay: true, part: 'docker-ship'},
  {d: disc(5.2, 14.6, .85), ...dark, inlay: true, part: 'docker-ship'},
  {mark: 'docker-ripple', d: 'M17.4 20.8q1-.9 2 0t2 0', ink: T, width: .9},
], 1300, 'The last box is lifted, set down, and the whale dips under it.', ['Lift', 'Lower', 'Dip'], [
  move(1300, 'docker-box', 10.4, 5, [260, [.4, -2.9, 6]], [400, [-.2, -2.9, -5], F], [570, [0, .1]], [660, [0, 1.1, -1.5], S], [840, [0, -.4, .8]], [1020, []]),
  move(1300, 'docker-ship', 9.4, 16, ...load), answer(1300, 'docker-ripple', 19.4, 20.8, 620, 720, 1020, [-2, 0, 0, .4, 1], [], [1.2]),
]);

/* CLOUDFLARE / a cloud with a flare behind it. */
const SUN: Point = [15.9, 7.9];
const RAYS = [330, 0, 30, 60, 90].map(a => { const [x, y] = clock(SUN[0], SUN[1], 5.9, a), [u, v] = clock(SUN[0], SUN[1], 7, a); return `M${x} ${y}L${u} ${v}`; });
const cloudflare = drawing('Cloudflare', 'Companies', 'A cloud with a flare behind it.', ['cdn', 'workers', 'wrangler', 'edge', 'hosting'], [
  {d: disc(SUN[0], SUN[1], 4.7), ink: P, part: 'cloudflare-flare'},
  ...RAYS.map((d, i): Mark => ({mark: `cloudflare-ray-${i}`, d, ink: P, width: 1.3})),
  {d: 'M6.4 20.4A5 5 0 0 1 5.6 10.5A6.5 6.5 0 0 1 17.6 11.1A4.8 4.8 0 0 1 17.9 20.4Z', ink: E, part: 'cloudflare-cloud'},
  {d: 'M4.2 17.2H13.6M16 17.2H18.4', ...paper, stroke: 1.2, inlay: true, part: 'cloudflare-cloud'},
], 1320, 'The flare climbs out from behind the cloud and throws its rays.', ['Dip', 'Rise', 'Flare'], [
  move(1320, 'cloudflare-flare', SUN[0], SUN[1], [220, [-2.6, 4.4], S], [500, [.2, -.5, 0, 1.06, 1.06]], [640, []]),
  move(1320, 'cloudflare-cloud', 12, 20, [220, [0, .3, 0, 1.03, .96], S], [420, [-.7, 0, 0, .99, 1.03]], [700, [.2]], [900, []]),
  ...RAYS.map((_, i) => answer(1320, `cloudflare-ray-${i}`, SUN[0], SUN[1], 440 + i * 35, 560 + i * 35, 960 + i * 20, [0, 0, 0, .7, .7], [], [0, 0, 0, 1.03, 1.03])),
]);
type Mark = Extract<Drawing['shapes'][number], {mark: string}>;

/* HUGGING FACE / the hug. */
const hand = (left: boolean) => { const x = (v: number) => left ? v : 24 - v; return {
  fingers: [`M${x(5.4)} 17.4L${x(2.6)} 14.4`, `M${x(6)} 17L${x(4.6)} 13`, `M${x(6.8)} 17L${x(7)} 13.2`], palm: disc(x(6.2), 18, 3), thumb: `M${x(7.4)} 18.4L${x(10)} 16.4`}; };
const face: Parameters<typeof move>[4][] = [[140, [0, -.4, 0, .98, 1.03], S], [400, [0, .3, 0, 1.05, .95]], [760, [0, .3, 0, 1.05, .95]], [960, [0, -.2, 0, .99, 1.01]], [1080, []]];
const huggingFace = drawing('Hugging Face', 'Companies', 'A round face with its hands out for a hug.', ['hf', 'models', 'datasets', 'hub', 'emoji'], [
  {d: disc(12, 10.4, 8.7), ink: P, part: 'hugging-face'},
  ...([4.9, 6, 17.7, 18.8] as const).filter((_, i) => i % 3 === 0).map((x): Shape => ({d: disc(x + (x < 12 ? 1.1 : -.7), 12.3, 1.2), ink: E, tone: .7, inlay: true, part: 'hugging-face'})),
  {d: 'M6.9 9.6C7.3 7.5 9.9 7.5 10.3 9.6', ...dark, stroke: 1.4, inlay: true, part: 'hugging-face'}, {d: 'M13.7 9.6C14.1 7.5 16.7 7.5 17.1 9.6', ...dark, stroke: 1.4, inlay: true, part: 'hugging-face'},
  {d: 'M8.2 12H15.8C15.8 14.6 14.2 16.2 12 16.2S8.2 14.6 8.2 12Z', ...dark, inlay: true, part: 'hugging-face'}, {d: 'M9.9 15.2C10.6 14.2 13.4 14.2 14.1 15.2C13 16.4 11 16.4 9.9 15.2Z', ink: R, depth: 0, over: false, part: 'hugging-face'},
  ...(['left', 'right'] as const).flatMap(side => { const h = hand(side === 'left'), part = `hugging-${side}`; return [...h.fingers.map((d): Shape => ({d, ink: E, tone: .74, stroke: 2.5, depth: .7, part})), {d: h.thumb, ink: E, tone: .74, stroke: 2.4, depth: .7, part}, {d: h.palm, ink: E, tone: .74, depth: .7, part, over: false}] as Shape[]; }),
], 1300, 'The hands come in and squeeze.', ['Open', 'Hug', 'Let go'], [
  move(1300, 'hugging-face', 12, 18, ...face),
  move(1300, 'hugging-left', 4, 21, [140, [-.9, .3, -10]], [400, [1.9, -1.3, 14], S], [560, [1.6, -1.1, 11]], [760, [1.6, -1.1, 11]], [980, [-.2, 0, -2]], [1100, []]),
  move(1300, 'hugging-right', 20, 21, [140, [.9, .3, 10]], [400, [-1.9, -1.3, -14], S], [560, [-1.6, -1.1, -11]], [760, [-1.6, -1.1, -11]], [980, [.2, 0, 2]], [1100, []]),
]);

/* FIGMA / five pieces of a toy that slot together. The round one rolls. */
const left = (y: number) => `M11.8 ${y}H8.8A3.15 3.15 0 0 0 8.8 ${y + 6.3}H11.8Z`;
const figma = drawing('Figma', 'Companies', 'Five colored pieces that slot together.', ['design', 'design tool', 'components', 'prototype'], [
  {d: left(1.6), ink: E, part: 'figma-0', over: false}, {d: 'M12.2 1.6H15.2A3.15 3.15 0 0 1 15.2 7.9H12.2Z', ink: P, part: 'figma-1', over: false, mono: .7},
  {d: left(8.2), ink: I, part: 'figma-2', over: false, mono: .8}, {d: 'M11.8 14.8H8.8A3.15 3.15 0 1 0 11.8 17.95Z', ink: M, part: 'figma-3', over: false, mono: .6},
  {d: disc(15.35, 11.35, 3.15), ink: T, part: 'figma-ball', over: false},
], 1320, 'The round piece rolls away and rolls back into its slot.', ['Open', 'Roll', 'Slot in'], [
  move(1320, 'figma-ball', 15.35, 11.35, [100, [-.3]], [430, [3.6, 0, 60], S], [600, [3.2, 0, 52]], [760, [3.2, 0, 52], F], [940, [-.35, 0, -6], S], [1060, [.1]], [1160, []]),
  ...([[0, -1, -.5], [1, 0, -.9], [2, -1.1, 0], [3, -.6, .8]] as const).map(([i, x, y]) => move(1320, `figma-${i}`, 12, 11, [930, [], S], [1010, [x * .6, y * .6]], [1180, []])),
], true);

/* NPM / a package. The lid gives, and something small looks out. */
const npm = drawing('npm', 'Companies', 'A red crate with an n on it.', ['package', 'registry', 'node', 'install', 'javascript'], [
  {d: roundRect(8.9, 5.6, 6.2, 6.2, 1), ink: P, part: 'npm-content'},
  {d: roundPolygon([[3, 8.4], [11.6, 8.4], [10.4, 5.2], [1.6, 5.2]], .5), ink: E, tone: .82, part: 'npm-flap-left'}, {d: roundPolygon([[21, 8.4], [12.4, 8.4], [13.6, 5.2], [22.4, 5.2]], .5), ink: E, tone: .82, part: 'npm-flap-right'},
  {d: roundRect(3, 8, 18, 12.9, 1.6), ink: E, tone: .56, part: 'npm-crate'},
  {d: 'M8.4 18.3V11.8H13.6A2 2 0 0 1 15.6 13.8V18.3', ...paper, stroke: 2.6, cap: 'butt', inlay: true, part: 'npm-crate'},
], 1300, 'The crate opens and a package comes up out of it.', ['Shake', 'Open', 'Look out'], [
  move(1300, 'npm-content', 12, 11, [90, [0, 1.6]], [330, [0, 1.6], S], [540, [0, -4.2, 0, .96, 1.05]], [680, [0, -3.5]], [860, [0, -3.5], F], [1010, [0, .6]], [1120, []]),
  move(1300, 'npm-crate', 12, 20.9, [90, [0, 0, -2]], [180, [0, 0, 2]], [270, [0, 0, -1]], [340, []], [560, [0, 0, 0, 1.02, .97]], [720, []]),
  move(1300, 'npm-flap-left', 3, 8.4, [300, [], S], [480, [0, 0, -34]], [880, [0, 0, -30], F], [1030, [0, 0, 3]], [1120, []]), move(1300, 'npm-flap-right', 21, 8.4, [300, [], S], [480, [0, 0, 34]], [880, [0, 0, 30], F], [1030, [0, 0, -3]], [1120, []]),
]);

/* PYTHON / two snakes in each other's coils. */
const snake = (blue: boolean) => { const x = (v: number) => blue ? v : 24 - v, y = (v: number) => blue ? v : 22.8 - v, f = blue ? 0 : 0; void f;
  return {body: `M${x(16)} ${y(4.7)}H${x(8.4)}A4.3 4.3 0 0 0 ${x(8.4)} ${y(13.3)}H${x(12.6)}`, head: roundRect(blue ? 13 : 4.4, blue ? 2.2 : 15.4, 6.6, 5, 2.4), eye: disc(x(16.8), y(4), .75), tongue: `M${x(19.4)} ${y(5)}H${x(21.2)}M${x(21.2)} ${y(5)}L${x(22.2)} ${y(4.2)}M${x(21.2)} ${y(5)}L${x(22.2)} ${y(5.8)}`}; };
const python = drawing('Python', 'Companies', 'Two snakes in each other’s coils.', ['script', 'language', 'pip', 'uv', 'notebook'], (['blue', 'yellow'] as const).flatMap((name): (Shape | Mark)[] => { const s = snake(name === 'blue'), ink = name === 'blue' ? T : P, part = `python-${name}`; return [
  {mark: `python-tongue-${name}`, d: s.tongue, ink: E, width: .9}, {d: s.body, ink, stroke: 3.9, part}, {d: s.head, ink, part, over: false}, {d: s.eye, ...dark, inlay: true, part},
]; }), 1300, 'The snakes slide through each other and put out their tongues.', ['Slide', 'Taste', 'Coil'], [
  move(1300, 'python-blue', 12, 11.4, [130, [-.5]], [430, [1.5]], [800, [1.2]], [1020, [-.15]], [1120, []]), move(1300, 'python-yellow', 12, 11.4, [130, [.5]], [430, [-1.5]], [800, [-1.2]], [1020, [.15]], [1120, []]),
  answer(1300, 'python-tongue-blue', 19.4, 5, 420, 500, 760, [1.2, 0, 0, .2, 1], [1.2]), answer(1300, 'python-tongue-yellow', 4.6, 17.8, 520, 600, 860, [-1.2, 0, 0, .2, 1], [-1.2]),
]);

/* RUST / the crab. */
const claw = (x: number, turn: number) => sector(x, 5.9, .01, 3.3, turn + 26, turn + 334, 0);
const side: Parameters<typeof move>[4][] = [[140, [-.8, .2, -3]], [330, [1.3, -.3, 4]], [520, [-1.1, .2, -4]], [700, [.6, 0, 2]], [860, []]];
const rust = drawing('Rust', 'Companies', 'A crab with its claws up.', ['cargo', 'crate', 'ferris', 'crab', 'language'], [
  ...([[5.2, 16.6, 2.4, 18.8], [6.6, 18.2, 4.6, 21], [18.8, 16.6, 21.6, 18.8], [17.4, 18.2, 19.4, 21]] as const).map(([a, b, c, d]): Shape => ({d: `M${a} ${b}L${c} ${d}`, ink: E, tone: .5, stroke: 1.7, depth: .6, part: 'rust-legs'})),
  {d: 'M6.6 13L4.6 8.4', ink: E, tone: .5, stroke: 2, part: 'rust-body'}, {d: 'M17.4 13L19.4 8.4', ink: E, tone: .5, stroke: 2, part: 'rust-body'},
  {d: claw(4.4, 28), ink: E, part: 'rust-claw-left'}, {d: claw(19.6, -28), ink: E, part: 'rust-claw-right'},
  {d: 'M9.4 11.4V8.2M14.6 11.4V8.2', ink: E, tone: .5, stroke: 1.5, depth: .6, part: 'rust-body'},
  {d: 'M4 14.9C4 11.6 7.4 9.9 12 9.9S20 11.6 20 14.9C20 18.4 16.8 20.4 12 20.4S4 18.4 4 14.9Z', ink: E, part: 'rust-body'},
  {d: disc(9.4, 7.6, 1.9), ...paper, depth: .6, part: 'rust-body'}, {d: disc(14.6, 7.6, 1.9), ...paper, depth: .6, part: 'rust-body'},
  {d: disc(9.7, 7.8, .9), ...dark, inlay: true, part: 'rust-body'}, {d: disc(14.3, 7.8, .9), ...dark, inlay: true, part: 'rust-body'},
  {d: 'M9.6 15.2C10.6 16.8 13.4 16.8 14.4 15.2', ...dark, stroke: 1.2, inlay: true, part: 'rust-body'},
], 1240, 'The crab steps from side to side and snaps its claws.', ['Step', 'Snap', 'Stand'], [
  move(1240, 'rust-body', 12, 20, ...side), move(1240, 'rust-legs', 12, 20, ...side.map(([t, v, e]) => [t, [(v[0] ?? 0) * .3], e] as const)),
  ...([['left', 4.4, -1], ['right', 19.6, 1]] as const).map(([name, x, way]) => move(1240, `rust-claw-${name}`, x, 6.4, [140, [-.8, .2, way * 14]], [330, [1.3, -.3, way * -16, .9, 1.06]], [420, [.3, -.2, way * 10]], [520, [-1.1, .2, way * -16, .9, 1.06]], [700, [.6, 0, way * 6]], [860, []])),
]);

/* REACT / an atom. */
const orbit = (turn: number, from = 0, to = 360) => { const a = turn * Math.PI / 180, n = 48; return Array.from({length: n + 1}, (_, i) => { const t = (from + (to - from) * i / n) * Math.PI / 180, u = 9.9 * Math.cos(t), v = 3.7 * Math.sin(t); return `${i ? 'L' : 'M'}${(12 + u * Math.cos(a) - v * Math.sin(a)).toFixed(2)} ${(11.4 + u * Math.sin(a) + v * Math.cos(a)).toFixed(2)}`; }).join(''); };
const react = drawing('React', 'Companies', 'An atom with three orbits.', ['jsx', 'component', 'javascript', 'atom', 'library'], [
  ...[90, 30, 150].map((turn, i): Shape => ({d: orbit(turn), ink: T, stroke: 1.55, depth: .7, part: `react-orbit-${i}`, over: false, mono: .8})),
  {d: disc(12, 11.4, 2.5), ink: P, part: 'react-core'},
  ...[90, 30, 150].map((turn, i): Shape => { const a = turn * Math.PI / 180; return {d: disc(12 + 9.9 * Math.cos(a) * (i === 2 ? -1 : -1), 11.4 - 9.9 * Math.sin(a), 1.25), ink: R, depth: .5, part: `react-orbit-${i}`}; }),
], 1400, 'The orbits swing round the nucleus, one after another.', ['Wind', 'Swing', 'Settle'], [
  ...[0, 1, 2].map(i => move(1400, `react-orbit-${i}`, 12, 11.4, [110 + i * 50, [0, 0, -7]], [470 + i * 60, [0, 0, 62], S], [620 + i * 60, [0, 0, 56]], [780 + i * 40, [0, 0, 56]], [1080 + i * 40, [0, 0, -4]], [1220 + i * 40, []])),
  move(1400, 'react-core', 12, 11.4, [110, [0, 0, 0, .9, .9]], [400, [0, 0, 0, 1.2, 1.2]], [640, [0, 0, 0, 1, 1]]),
]);

/* POSTGRES / an elephant that never forgets. */
const postgres = drawing('Postgres', 'Companies', 'An elephant’s head.', ['postgresql', 'database', 'sql', 'psql', 'elephant'], [
  {d: 'M8.4 4.6C5.8 2.6 1.8 3.2 1.4 7.8C1.1 12.2 3.6 16 7 15.6C8.6 15.4 9.6 13.6 9.6 11Z', ink: T, tone: .5, part: 'postgres-ear-left'}, {d: 'M15.6 4.6C18.2 2.6 22.2 3.2 22.6 7.8C22.9 12.2 20.4 16 17 15.6C15.4 15.4 14.4 13.6 14.4 11Z', ink: T, tone: .5, part: 'postgres-ear-right'},
  {d: 'M12 11.4V17.4C12 20.2 16 20.6 16.6 18', ink: T, stroke: 4, part: 'postgres-trunk'},
  {d: 'M6.2 8.4C6.2 4.8 8.6 2.4 12 2.4S17.8 4.8 17.8 8.4C17.8 12.4 15.6 15 12 15S6.2 12.4 6.2 8.4Z', ink: T, over: false},
  {d: 'M8.4 13.6C8.2 15.8 7.4 17 6 17.6', ...paper, stroke: 1.7, depth: .6}, {d: 'M15.6 13.2C16 14.6 16.8 15.4 18 15.8', ...paper, stroke: 1.7, depth: .6},
  {d: disc(9.2, 8.4, .95), ...dark, inlay: true, part: 'postgres-eyes'}, {d: disc(14.8, 8.4, .95), ...dark, inlay: true, part: 'postgres-eyes'},
], 1320, 'The ears flap and the trunk swings up.', ['Flap', 'Swing', 'Blink'], [
  ...([['left', 8.6, 1], ['right', 15.4, -1]] as const).map(([name, x, way]) => move(1320, `postgres-ear-${name}`, x, 9, [130, [0, 0, way * -5, 1.08, 1]], [290, [0, 0, way * 6, .74, 1.02]], [450, [0, 0, way * -4, 1.08, 1]], [610, [0, 0, way * 3, .88, 1]], [780, []])),
  move(1320, 'postgres-trunk', 12, 11.4, [220, [0, 0, 8]], [480, [0, 0, -34]], [700, [0, 0, -26]], [920, [0, 0, 6]], [1060, []]), blink(1320, 'postgres-eyes', 12, 8.4, 760),
]);

/* APPLE / a red one, with a leaf and a bite. */
const apple = drawing('Apple', 'Companies', 'An apple with a leaf and a bite out of it.', ['mac', 'iphone', 'ios', 'swift', 'xcode'], [
  {d: 'M12 7.1C13.4 6.1 15 5.6 16.5 5.8C18.3 6 19.7 6.9 20.5 8.2C17.4 10.2 17.6 14.4 21 15.8C20 18.8 18 21.2 15.9 21.2C14.4 21.2 13.5 20.5 12 20.5S9.6 21.2 8.1 21.2C5.3 21.2 2.7 16.6 2.9 12.4C3.1 8.3 5.5 5.8 8 5.8C9.6 5.8 10.8 6.4 12 7.1Z', ink: E, part: 'apple-body'},
  {d: 'M12 6.2C11.6 3.4 13.4 1.2 16.4 .9C16.7 3.8 14.9 6 12 6.2Z', ink: M, depth: .7, part: 'apple-leaf'},
], 1260, 'The leaf catches the wind and the apple rocks under it.', ['Catch', 'Rock', 'Settle'], [
  move(1260, 'apple-leaf', 12, 6.2, [120, [0, 0, -12]], [300, [0, 0, 26]], [460, [0, 0, -18]], [630, [0, 0, 11]], [800, [0, 0, -5]], [960, []]),
  move(1260, 'apple-body', 12, 21, [220, [0, 0, 1]], [420, [0, 0, 6]], [640, [0, 0, -4]], [840, [0, 0, 1.5]], [1000, []]),
]);

/* BUN / warm from the oven. */
const STEAM = ['M8 3.6C7 2.6 9 1.8 8 .7', 'M12 2.8C11 1.8 13 1 12 -.1', 'M16 3.6C15 2.6 17 1.8 16 .7'];
const squash: Parameters<typeof move>[4][] = [[130, [0, .3, 0, 1.07, .88], S], [330, [0, -1.8, 0, .95, 1.07], F], [490, [0, .3, 0, 1.09, .86], S], [650, [0, -.3, 0, .98, 1.03]], [800, []]];
const bun = drawing('Bun', 'Companies', 'A steamed bun with a face.', ['javascript', 'runtime', 'bundler', 'bunx'], [
  ...STEAM.map((d, i): Mark => ({mark: `bun-steam-${i}`, d, ink: A, width: 1})),
  {d: 'M2.4 14.4C2.4 8.8 6.6 4.8 12 4.8S21.6 8.8 21.6 14.4C21.6 18.6 17.6 20.9 12 20.9S2.4 18.6 2.4 14.4Z', ink: P, tone: [.94, .9], part: 'bun-body'},
  {d: 'M12 5.4C11.4 7.2 9.8 8.2 8 8.4M12 5.4C12.2 7 13 8 14.4 8.6M12 5.4C13.2 6.4 15 6.8 16.6 6.8', ink: E, tone: .6, stroke: 1, inlay: true, part: 'bun-body'},
  {d: disc(5.8, 16, 1.4), ink: R, tone: .74, inlay: true, part: 'bun-body'}, {d: disc(18.2, 16, 1.4), ink: R, tone: .74, inlay: true, part: 'bun-body'},
  {d: disc(8, 13.4, 1.35), ...dark, inlay: true, part: 'bun-body'}, {d: disc(16, 13.4, 1.35), ...dark, inlay: true, part: 'bun-body'},
  {d: 'M10.4 15H13.6C13.6 16.6 12.9 17.4 12 17.4S10.4 16.6 10.4 15Z', ink: E, tone: .5, inlay: true, part: 'bun-body'},
], 1360, 'The bun bounces once and steams.', ['Press', 'Bounce', 'Steam'], [
  move(1360, 'bun-body', 12, 20.9, ...squash), ...STEAM.map((_, i) => answer(1360, `bun-steam-${i}`, 8 + i * 4, 3.6, 500 + i * 60, 640 + i * 60, 1040 + i * 60, [0, 2, 0, .8, .4], [], [0, -1])),
]);

/* COLAB / two rings through each other. */
const ring = (x: number) => `M${x - 4.7} 11.4A4.7 4.7 0 1 1 ${x + 4.7} 11.4A4.7 4.7 0 1 1 ${x - 4.7} 11.4Z`;
const rollOne: Parameters<typeof move>[4][] = [[120, [.5, 0, 12]], [380, [-1.25, 0, -46], S], [560, [-1.05, 0, -40]], [740, [-1.05, 0, -40], F], [900, [.5, 0, 8], S], [1040, []]];
const colab = drawing('Colab', 'Companies', 'Two rings linked through each other.', ['google', 'notebook', 'jupyter', 'gpu'], [
  {d: ring(7.6), ink: E, stroke: 3.2, part: 'colab-left'}, {d: ring(16.4), ink: P, stroke: 3.2, part: 'colab-right'}, {d: ring(7.6), ink: E, stroke: 3.2, part: 'colab-left', clip: 'M8 11.4H16V22.6H8Z'},
], 1240, 'The rings roll apart until they catch, and roll back.', ['Lean', 'Roll', 'Catch'], [
  move(1240, 'colab-left', 7.6, 11.4, ...rollOne), move(1240, 'colab-right', 16.4, 11.4, ...rollOne.map(([t, v, e]) => [t, [-(v[0] ?? 0), 0, -(v[2] ?? 0)], e] as const)),
]);

/* X / two strokes. The thin one is struck across the thick one. */
const x = drawing('X', 'Companies', 'A thick stroke crossed by a thin one.', ['twitter', 'social', 'post'], [
  {d: 'M19.4 3.4L4.8 19.4', ...black, stroke: 2.2, part: 'x-thin'}, {d: 'M4 2.6H9L20 20.2H15Z', ...black, part: 'x-thick'},
], 1100, 'The thick stroke lands, then the thin one is struck across it.', ['Lift', 'Land', 'Strike'], [
  move(1100, 'x-thick', 12, 11.4, [120, [-.8, -1.6, -5], F], [290, [.3, .5, 1], S], [420, []]), move(1100, 'x-thin', 12, 11.4, [180, [3.4, -3.7, 0, .5, .5], F], [420, [-.7, .8, 0, 1.04, 1.04], S], [580, [.2, -.2]], [720, []]),
]);

/* LINKEDIN / a tile with two letters. The dot hops off its i and comes back. */
const linkedin = drawing('LinkedIn', 'Companies', 'A blue tile with the letters in.', ['social', 'profile', 'network', 'jobs'], [
  {d: roundRect(2, 1.6, 20, 19.2, 4), ink: T},
  {d: 'M7.2 10.2V16.8M11.6 16.8V10.2M11.6 13.2C11.6 9.4 17 9.4 17 13.2V16.8', ...paper, stroke: 2.5, cap: 'butt', inlay: true}, {d: disc(7.2, 6.5, 1.65), ink: P, depth: .5, part: 'linkedin-dot'},
], 1120, 'The dot hops off the i, bounces and settles.', ['Crouch', 'Hop', 'Settle'], [
  move(1120, 'linkedin-dot', 7.2, 8, [110, [0, .3, 0, 1.15, .82], S], [330, [2.6, -2.6, 0, .95, 1.06], F], [500, [4.6, .2, 0, 1.18, .8], S], [670, [2, -1.8], F], [830, [0, .2, 0, 1.12, .86], S], [960, []]),
]);

void metal; void I;
export const companies: Record<string, Drawing> = {github, git, docker, cloudflare, 'hugging-face': huggingFace, figma, npm, python, rust, react, postgres, apple, bun, colab, x, linkedin};
