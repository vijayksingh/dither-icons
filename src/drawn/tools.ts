import {clock, disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {A, answer, blink, dark, drawing, E, F, I, M, metal, move, P, paper, placed, R, ride, S, STEP, T, type Drawing, type Shape} from './kit';

/* TOOLS BY NAME, from the commands in the logs. The real marks are the reference and none is traced; the objects are ours.
   Nothing here may leave the 24 units at any moment. */
type Keys = Parameters<typeof move>[4][];
const MID: Point = [12, 11.2], hexagon = (r: number): Point[] => Array.from({length: 6}, (_, i) => clock(...MID, r, i * 60));

/* NODE / its event loop: a ball that never stops for long, going round a six-sided track. */
const LAP: Point[] = [...hexagon(6), hexagon(6)[0]].map(([x, y]): Point => [x - MID[0], y - MID[1] + 6]), ease = (k: number) => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2;
const node = drawing('Node', 'Companies', 'A six-sided track with a ball in it.', ['node.js', 'nodejs', 'javascript', 'runtime', 'event loop', 'server'], [
  {d: roundPolygon(hexagon(10.9), 2.2), ink: M}, {d: roundPolygon(hexagon(7.9), 1.4), ...dark, inlay: true}, {d: roundPolygon(hexagon(4.1), .9), ink: M, depth: .8, over: false, part: 'node-core'},
  {d: disc(MID[0], MID[1] - 6, 1.55), ink: P, depth: .6, over: false, part: 'node-ball'},
], 1420, 'The ball runs once round the track and comes back to the top.', ['Set off', 'Go round', 'Come home'], [
  move(1420, 'node-ball', MID[0], MID[1] - 6, [130, [-.8]], ...ride(LAP, 190, 1080, ease).slice(1), [1170, [.35, .1]], [1270, []]),
  move(1420, 'node-core', ...MID, [560, []], [680, [0, 0, 0, 1.1, 1.1]], [820, [0, 0, 0, .98, .98]], [940, []]),
]);

/* TYPESCRIPT / a letter that only goes in the hole of its own shape. */
const TEE = roundPolygon([[3.8, 9], [12.6, 9], [12.6, 12], [9.7, 12], [9.7, 19.2], [6.7, 19.2], [6.7, 12], [3.8, 12]], .4);
const typescript = drawing('TypeScript', 'Companies', 'A blue block with a T and an S set into it.', ['ts', 'types', 'typed', 'javascript', 'tsc', 'compiler'], [
  {d: roundRect(1.6, 1.2, 20.8, 19.8, 3.4), ink: T}, {d: TEE, ...dark, tint: true},
  {d: 'M19.3 11.3C18.6 10.2 17.2 9.9 16.1 10.2C14.5 10.6 14.2 12.6 15.6 13.4C16.8 14.1 19.4 14 19.5 16C19.6 18.3 15.6 18.7 14.2 16.9', ...paper, stroke: 2.6, inlay: true},
  {d: TEE, ...paper, inlay: true, part: 'typescript-t'}, {d: TEE, ...paper, depth: .8, part: 'typescript-t', tint: true},
], 1420, 'The T comes out, tries to go in sideways, turns and fits.', ['Lift out', 'Refused', 'Fits'], [
  move(1420, 'typescript-t', 8.2, 13.6, [200, [1.4, -4.6, 60]], [330, [.6, -3.6, 90], F], [430, [0, -1, 90]], [500, [.5, -2, 82], F], [590, [0, -1, 90]], [700, [.4, -4, 60]], [860, [0, -4.2, 0], F], [980, [0, .3, 0, 1.06, .94], S], [1110, [0, -.2, 0, .99, 1.02]], [1230, []]),
]);

/* SWIFT / the bird itself, with sickle wings and a forked tail. */
const swift = drawing('Swift', 'Companies', 'A swift in flight.', ['swiftui', 'ios', 'xcode', 'bird', 'apple', 'language'], [
  {d: 'M15.4 9.6C14.8 5.2 10.4 1.8 3.8 1.2C6.8 3.6 8.8 7.2 9.4 11.4Z', ink: E, tone: .56, fine: true, part: 'swift-far'},
  {d: 'M21.8 9.4C20.6 7.3 18 7.2 15.4 8C11 9.4 6.6 10.9 1.2 10.2C2.8 11.6 4 12.2 5.6 12.6C4.2 13.5 3 14 1.4 14.4C6 15.6 12.2 15.2 16.4 13.4C18.8 12.4 20.6 11.2 21.8 9.4Z', ink: E, fine: true, part: 'swift-body'},
  {d: 'M20.9 10.6C19.6 12 17.8 13 15.8 13.6C14.6 12.6 15.6 11 17.4 10.8Z', ...paper, inlay: true, part: 'swift-body'}, {d: 'M20.7 8.2L23.3 9.5L20.8 10.5Z', ink: P, depth: .4, part: 'swift-body'}, {d: disc(18.5, 9.2, .85), ...dark, inlay: true, part: 'swift-body'},
  {d: 'M14.8 11C14.6 15.4 11.4 19.6 5.4 21.2C8 18.4 8.8 14.8 8.6 11.6C10.4 12 13 11.8 14.8 11Z', ink: E, fine: true, part: 'swift-near'},
  {mark: 'swift-wind', d: 'M2 5.6H5.4M.8 7.8H3.2M1.6 17.4H4.4', ink: T, width: 1},
], 1300, 'The swift beats its wings twice and glides.', ['Beat', 'Beat', 'Glide'], [
  move(1300, 'swift-far', 13, 10.4, [130, [.2, .4, 0, 1, 1.05]], [280, [-.2, .4, 0, 1, .42]], [430, [.1, -.3, 0, 1, 1.05]], [580, [-.2, .4, 0, 1, .42]], [760, [.5, -.4, 4, 1, 1.04]], [980, [.3, -.2, 2]], [1150, []]),
  move(1300, 'swift-near', 13, 11.4, [130, [.2, .4, 0, 1, 1.02]], [280, [-.2, .4, 0, 1, .42]], [430, [.1, -.3, 0, 1, 1.03]], [580, [-.2, .4, 0, 1, .42]], [760, [.5, -.4, -4, 1, 1.02]], [980, [.3, -.2, -2]], [1150, []]),
  move(1300, 'swift-body', 12, 11, [130, [.2, .4]], [280, [-.2, .4]], [430, [.1, -.3]], [580, [-.2, .4]], [760, [.5, -.4]], [980, [.3, -.2]], [1150, []]),
  answer(1300, 'swift-wind', 6, 11, 600, 720, 1000, [2, 0, 0, .4, 1], [], [-.6]),
]);

/* VITE / fast, so it is a spinning top. Its bolt goes round with it. */
const TOP = roundPolygon([[1.2, 5.6], [22.8, 5.6], [12, 23.2]], 3), ROOM = roundPolygon([[2.6, 5.9], [21.4, 5.9], [12, 21.4]], 2.4), whirl = [[120, -4], [300, 5], [480, -3.5], [660, 3], [840, -2], [1000, 1.2], [1140, 0]] as const;
const turning = (x: number, i: number): [number, number, number] => [x, 0, whirl[i][1]];
const vite = drawing('Vite', 'Companies', 'A violet spinning top with a bolt on it.', ['bundler', 'dev server', 'hot reload', 'hmr', 'build tool', 'fast'], [
  {d: 'M12 3V6', ...metal, stroke: 2.6, depth: .4, part: 'vite-top'}, {d: 'M9.6 1.9H14.4', ...metal, stroke: 1.9, depth: .5, part: 'vite-top', over: false},
  {d: TOP, ink: I, part: 'vite-top'}, {d: 'M4.2 5.6H19.8Q22.8 5.6 21.23 8.16L21.08 8.4H2.92L2.77 8.16Q1.2 5.6 4.2 5.6Z', ink: T, tone: [.7, .66], depth: 0, over: false, part: 'vite-top'},
  {d: roundPolygon([[13.8, 6.6], [8, 13.4], [11.4, 13.4], [10.2, 19], [16, 11.6], [12.6, 11.6]], .5), ink: P, depth: .5, clip: ROOM, part: 'vite-bolt'},
], 1360, 'The top spins on its point and its bolt goes round with it.', ['Wind', 'Spin', 'Steady'], [
  move(1360, 'vite-top', 12, 21.2, ...whirl.map(([time, turn]): Keys[number] => [time, [0, 0, turn]])),
  move(1360, 'vite-bolt', 12, 21.2, [120, turning(-1.2, 0)], [299, turning(17, 1), STEP], [300, turning(-17, 1), 'linear'], [479, turning(17, 2), STEP], [480, turning(-17, 2), 'linear'], [660, turning(17, 3), STEP], [661, turning(-17, 3), S], [1000, turning(.8, 5)], [1140, []]),
]);

/* PLAYWRIGHT / two masks from a play. The glad one tips back and laughs, and the sad one looks out from behind it. */
const MASK = 'M-6.4 -7.6C-3 -6 3 -6 6.4 -7.6C7.6 -8.1 8.4 -7.6 8.4 -6.4C8.4 1.8 5.2 8.8 0 9.2C-5.2 8.8 -8.4 1.8 -8.4 -6.4C-8.4 -7.6 -7.6 -8.1 -6.4 -7.6Z';
const glad = (d: string) => placed(d, 7, 14.5, 11.2, .93), sad = (d: string) => placed(d, -12, 8, 10, .76);
const laugh: Keys = [[180, [.3, .3, 3]], [380, [-.2, -.5, -7], S], [500, [-.2, -.2, -5]], [610, [-.2, -.6, -7]], [720, [-.2, -.2, -5]], [900, [0, .1, 1]], [1040, []]];
const playwright = drawing('Playwright', 'Companies', 'A laughing mask in front of a sad one.', ['browser test', 'end to end', 'e2e', 'automation', 'theatre', 'chromium'], [
  {d: sad(MASK), ink: E, part: 'playwright-sad'}, {d: sad('M-5.6 -.6C-4.6 -2.6 -2.4 -2.8 -1 -1.6'), ...dark, stroke: 1.5, inlay: true, part: 'playwright-sad'}, {d: sad('M-3.6 5.6C-2.6 3.4 .6 2.8 2.6 4.4'), ...dark, stroke: 1.6, inlay: true, part: 'playwright-sad'},
  {d: glad(MASK), ink: M, part: 'playwright-glad'}, {d: glad('M-5.4 -1C-4.8 -3.6 -2 -3.6 -1.4 -1'), ...dark, stroke: 1.6, inlay: true, part: 'playwright-glad'}, {d: glad('M1.4 -1C2 -3.6 4.8 -3.6 5.4 -1'), ...dark, stroke: 1.6, inlay: true, part: 'playwright-glad'},
  {d: glad('M-4.6 1.8C-2 2.8 2 2.8 4.6 1.8C4.4 5.2 2.4 6.8 0 6.8C-2.4 6.8 -4.4 5.2 -4.6 1.8Z'), ...dark, inlay: true, part: 'playwright-glad'}, {d: glad('M-2.2 5.8C-1.2 4.8 1.2 4.8 2.2 5.8C1 7 -1 7 -2.2 5.8Z'), ink: R, depth: 0, over: false, part: 'playwright-glad'},
], 1320, 'The glad mask tips back and laughs, and the sad one looks out from behind it.', ['Tip', 'Laugh', 'Look out'], [
  move(1320, 'playwright-glad', 14.5, 19, ...laugh),
  move(1320, 'playwright-sad', 8, 17.4, [180, [.9, .3, 3]], [420, [.2, -.7, -2.5], S], [820, [.2, -.6, -2]], [1040, [.2, 0, 1]], [1180, []]),
]);

/* CONVEX / three curved shells that close towards the middle like the blades of a shutter, and open again. */
const shell = (from: number) => { const p = (r: number, a: number) => clock(...MID, r, from + a).join(' '); return `M${p(10.4, 0)}A10.4 10.4 0 0 1 ${p(10.2, 138)}A7.9 7.9 0 0 0 ${p(4.7, 14)}C${p(5.6, 2)} ${p(8.8, -10)} ${p(10.4, 0)}Z`; };
const convex = drawing('Convex', 'Companies', 'Three curved shells in a ring.', ['backend', 'database', 'realtime', 'sync', 'functions'], ([[-20, P], [100, E], [220, I]] as const).map(([from, ink], i): Shape => ({d: shell(from), ink, fine: true, part: `convex-${i}`})), 1320, 'The shells close like a shutter and open into a ring again.', ['Close', 'Hold', 'Open'], [-20, 100, 220].map((from, i) => {
  const [x, y] = clock(...MID, 7.6, from + 10);
  return move(1320, `convex-${i}`, x, y, [90 + i * 40, [0, 0, -2]], [420 + i * 40, [0, 0, 19], S], [560 + i * 30, [0, 0, 17.5]], [700 + i * 30, [0, 0, 17.5]], [980 + i * 40, [0, 0, -2.4], S], [1140 + i * 40, []]);
}));

/* SUPABASE / a bolt in two halves. They part and snap back together. */
const supabase = drawing('Supabase', 'Companies', 'A green bolt made of two halves.', ['backend', 'postgres', 'auth', 'database', 'storage', 'bolt'], [
  {d: roundPolygon([[10.7, 8.3], [22.6, 8.3], [10.7, 21.9]], 1.9), ink: M, tone: [.42, .46], part: 'supabase-low'},
  {d: roundPolygon([[13.3, .3], [13.3, 13.9], [1.4, 13.9]], 1.9), ink: M, tone: [.86, .8], part: 'supabase-high'},
  {mark: 'supabase-snap', d: 'M16.4 5.6L18 4.2M17.6 7L19.6 6.4M7.6 16.6L6 18M6.6 15.4L4.6 16', ink: P, width: 1.1},
], 1220, 'The two halves part and snap back together.', ['Part', 'Snap', 'Hold'], [
  move(1220, 'supabase-high', 12, 11, [230, [-.8, .3, -6], S], [340, [-.8, .3, -6], F], [460, [.4, -.1, 2], S], [610, [-.15]], [760, []]),
  move(1220, 'supabase-low', 12, 11, [230, [.8, -.2, -6], S], [340, [.8, -.2, -6], F], [460, [-.4, .1, 2], S], [610, [.15]], [760, []]),
  answer(1220, 'supabase-snap', 12, 11, 450, 540, 800, [0, 0, 0, .85, .85], [], [0, 0, 0, 1.06, 1.06]),
]);

/* POSTHOG / a hedgehog whose quills are the bars of a chart. */
const QUILLS = [[3.6, 5.2, T], [6.5, 8, P], [9.4, 10.8, E], [12.3, 13.4, I], [15.2, 15, R]] as const, GROUND = 18.7;
const posthog = drawing('PostHog', 'Companies', 'A hedgehog with bars of a chart for quills.', ['analytics', 'product analytics', 'hedgehog', 'events', 'feature flags', 'funnels'], [
  {d: 'M7 19.4V21.2M16.6 19.4V21.2', ink: E, tone: .4, stroke: 2.4, depth: .3},
  ...[...QUILLS].reverse().map(([x, h, ink], i): Shape => ({d: `M${x} ${GROUND}L${(x - h * .2).toFixed(2)} ${(GROUND - h).toFixed(2)}`, ink, stroke: 3.3, depth: .8, part: `posthog-quill-${4 - i}`})),
  {d: 'M11 20.4C9.6 16.6 11.2 12.2 15 12C18.2 11.8 19.6 14.8 21.8 16C23.4 17 23 20.4 20 20.4Z', ...paper, part: 'posthog-face'},
  {d: 'M12.9 15.6C12.3 14.2 13.5 13.2 14.6 14', ink: A, tone: .46, stroke: 1.4, inlay: true, part: 'posthog-face'},
  {d: disc(21.7, 16.2, 1.4), ink: A, tone: [.2, .34], depth: .4, part: 'posthog-nose'}, {d: disc(17, 15.4, 1.05), ...dark, inlay: true, part: 'posthog-eye'}, {d: 'M17.8 18.6C18.8 18.9 19.6 18.7 20.2 18.2', ...dark, stroke: .9, inlay: true, part: 'posthog-face'},
], 1360, 'The quills lie flat and stand up again one after another, like a chart.', ['Lie flat', 'Rise', 'Sniff'], [
  ...QUILLS.map(([x], i) => move(1360, `posthog-quill-${i}`, x, GROUND, [200, [0, 0, -10, 1, .3]], [260 + i * 80, [0, 0, -10, 1, .3], S], [450 + i * 80, [0, 0, 3, 1, 1.05]], [590 + i * 80, [0, 0, -1.5, 1, .98]], [720 + i * 80, []])),
  move(1360, 'posthog-nose', 21.6, 16.2, [820, []], [890, [.2, -.5]], [960, [0, .1]], [1030, [.2, -.5]], [1120, []]), blink(1360, 'posthog-eye', 17, 15.4, 1040),
  move(1360, 'posthog-face', 15, 20.4, [200, [0, 0, 0, 1.03, .95]], [420, [0, 0, 0, .99, 1.02]], [600, []]),
]);

/* SENTRY / a guard in his box. He looks one way, then the other, and stands to attention. */
const DOOR = 'M6.7 20.6V12.6A5.3 5.3 0 0 1 17.3 12.6V20.6Z', looks: Keys = [[180, [-1.5, .1, -5]], [380, [-1.5, .1, -5]], [560, [1.5, .1, 5]], [760, [1.5, .1, 5]], [880, [0, .5], F], [970, [0, -.5, 0, .97, 1.04], S], [1100, [0, .1]], [1200, []]];
const guard = (shape: Shape): Shape => ({...shape, over: false, clip: DOOR, part: 'sentry-guard'});
const sentry = drawing('Sentry', 'Companies', 'A guard in a three-cornered sentry box.', ['errors', 'crash reports', 'monitoring', 'alerts', 'guard', 'exceptions'], [
  {d: roundPolygon([[12, -1.2], [24, 20], [0, 20]], 3), ink: I}, {d: DOOR, ink: P, tone: .97, inlay: true},
  guard({d: roundRect(7.6, 16.5, 8.8, 8, 2.6), ink: E, tone: .5, depth: 0}), guard({d: roundRect(9.2, 12.8, 5.6, 4.6, 2), ink: E, tone: 1, inlay: true}), guard({d: roundRect(8.5, 7.8, 7, 6.8, 3.2), ...dark}),
  guard({d: disc(10.9, 15.6, .55), ...dark}), guard({d: disc(13.1, 15.6, .55), ...dark}), {d: 'M12 18.4V18.5', ink: P, tone: .95, stroke: 1.2, inlay: true, part: 'sentry-guard'},
  {d: roundRect(1, 19.2, 22, 2.2, 1.1), ink: I, tone: .5, depth: .9}, {d: disc(12, 4.4, 1.25), ink: R, depth: .3, part: 'sentry-lamp'},
  {mark: 'sentry-alert', d: 'M8.4 3.2L6.8 2.2M15.6 3.2L17.2 2.2', ink: R, width: 1.1},
], 1360, 'The guard looks left, looks right and stands to attention.', ['Look left', 'Look right', 'Attention'], [
  move(1360, 'sentry-guard', 12, 20.6, ...looks), move(1360, 'sentry-lamp', 12, 4.4, [780, []], [890, [0, 0, 0, 1.4, 1.4]], [1010, [0, 0, 0, 1, 1]], [1100, [0, 0, 0, 1.25, 1.25]], [1220, []]),
  answer(1360, 'sentry-alert', 12, 4.4, 820, 900, 1160, [0, 0, 0, .85, .85], [], [0, 0, 0, 1.05, 1.05]),
]);

export const tools: Record<string, Drawing> = {node, typescript, swift, vite, playwright, convex, supabase, posthog, sentry};
