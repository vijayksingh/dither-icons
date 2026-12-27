import {clock, disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {actor, light} from '../motions/authoring';
import {A, answer, at, dark, drawing, E, F, I, metal, move, P, paper, R, S, spin, STEP, T, type Drawing, type Shape} from './kit';

/* WRITING / the tools of a text editor. A letter is ember, as in Text, and what is done to it takes another palette.
   Nothing here may leave the 24 units at any moment. Concepts and neighbours: docs/icon-reviews/toolbars.md. */
type Keys = Parameters<typeof move>[4][];
const gone = [0, 0, 0, .01, .01] as const;
const d2 = (v: number) => Number(v.toFixed(2));

/* ── The letter ── */

/* BOLD / a letter as thin as the rest is pumped up in two strokes. */
const bold = drawing('Bold', 'Editing', 'A heavy letter B.', ['strong', 'weight', 'heavy', 'format', 'type'], [
  {d: 'M6.2 2.4H12.9A4.9 4.9 0 0 1 16.3 10.8A5.3 5.3 0 0 1 13.7 20.6H6.2A1.4 1.4 0 0 1 4.8 19.2V3.8A1.4 1.4 0 0 1 6.2 2.4ZM9 6.1V9.5H12.3A1.7 1.7 0 0 0 12.3 6.1ZM9 13.1V16.9H13A1.9 1.9 0 0 0 13 13.1Z', ink: E, part: 'bold'},
], 1080, 'A thin letter is pumped up in two strokes.', ['Thin', 'Pump', 'Pump'], [
  move(1080, 'bold', 11.4, 20.6, [180, [0, 0, 0, .68, 1.01]], [260, [0, 0, 0, .68, 1.01], S], [400, [0, 0, 0, .92, .97]], [500, [0, 0, 0, .86, .99], S], [660, [0, 0, 0, 1.13, .96]], [800, [0, 0, 0, .98, 1.01]], [920, []]),
]);

/* ITALIC / it stands up straight, and leans. The foot stays where it is. */
const italic = drawing('Italic', 'Editing', 'A slanted letter I.', ['slant', 'emphasis', 'format', 'type'], [
  {d: 'M14.5 4.6L9.5 18.2', ink: E, stroke: 3.4, cap: 'butt', part: 'italic-stem'}, {d: 'M11.2 4H18.8', ink: E, stroke: 3, part: 'italic-top', over: false}, {d: 'M5.2 18.8H12.8', ink: E, stroke: 3, over: false},
], 1060, 'The letter stands up straight and leans over.', ['Stand', 'Lean', 'Settle'], [
  move(1060, 'italic-stem', 9.3, 18.8, [190, [0, 0, -20]], [330, [0, 0, -21], F], [520, [0, 0, 4], S], [660, [0, 0, -1.6]], [800, []]),
  move(1060, 'italic-top', 15, 4, [190, [-5.4, -.8]], [330, [-5.6, -.8], F], [520, [1, .4], S], [660, [-.4, -.1]], [800, []]),
]);

/* UNDERLINE / a line is drawn under a letter, which lifts to make room. */
const underline = drawing('Underline', 'Editing', 'A letter U with a line under it.', ['line under', 'format', 'type'], [
  {d: 'M6.4 3.2V9.4A5.6 5.6 0 0 0 17.6 9.4V3.2', ink: E, stroke: 3.5, part: 'underline-letter'}, {d: 'M4.6 20.4H19.4', ink: P, stroke: 2.7, part: 'underline-line'},
], 1080, 'A line is drawn under the letter, which lifts to make room.', ['Lift', 'Draw', 'Rest on it'], [
  move(1080, 'underline-letter', 12, 16, [170, [0, .5]], [330, [0, -1], S], [620, [0, -.8], F], [740, [0, .5, 0, 1.03, .96], S], [880, []]),
  move(1080, 'underline-line', 3.3, 20.4, [150, [0, 0, 0, .24, 1]], [250, [0, 0, 0, .24, 1], S], [620, [0, 0, 0, 1.03, 1]], [760, []]),
]);

/* STRIKETHROUGH / a line is shot through a letter, and the letter feels it. Minus is a bar with nothing behind it. */
const strikethrough = drawing('Strikethrough', 'Editing', 'A letter S with a line through it.', ['cross out', 'deleted', 'line through', 'format', 'type'], [
  {d: 'M17 6.2C16.2 4 14.3 2.9 12 2.9C9 2.9 6.9 4.5 6.9 7C6.9 11.8 17.3 10.7 17.3 15.6C17.3 18.4 15 20 12.1 20C9.4 20 7.3 18.6 6.6 16.4', ink: E, stroke: 3.4, part: 'strike-letter'},
  {d: 'M3 11.4H21', ink: P, stroke: 2.7, part: 'strike-line'},
], 1040, 'A line is shot through the letter, which gives a little.', ['Aim', 'Through', 'Settle'], [
  move(1040, 'strike-line', 1.7, 11.4, [140, [0, 0, 0, .2, 1]], [240, [0, 0, 0, .2, 1], F], [400, [0, 0, 0, 1.04, 1], S], [560, [0, 0, 0, .99, 1]], [680, []]),
  move(1040, 'strike-letter', 12, 11.4, [240, []], [340, [.9, 0, 3], S], [480, [-.4, 0, -1.6]], [620, [.2]], [740, []]),
]);

/* HEADING / the letter goes up through its sizes, one step at a time. Text is a T with a caret. */
const heading = drawing('Heading', 'Editing', 'A large letter H.', ['title', 'header', 'h1', 'headline', 'type'], [
  {d: 'M6 3.6V19.4', ink: E, stroke: 3.9, part: 'heading'}, {d: 'M18 3.6V19.4', ink: E, stroke: 3.9, part: 'heading'}, {d: 'M6 11.5H18', ink: P, stroke: 3.3, part: 'heading', over: false},
], 1100, 'The letter steps up through three sizes.', ['Small', 'Medium', 'Large'], [
  move(1100, 'heading', 12, 21.3, [130, [0, 0, 0, .68, .68]], [270, [0, 0, 0, .68, .68], S], [380, [0, 0, 0, .85, .85]], [480, [0, 0, 0, .83, .83], S], [620, [0, 0, 0, 1.06, 1.06]], [760, [0, 0, 0, .99, .99]], [880, []]),
]);

/* ── The lines ── */

/* NUMBERED LIST / the rows are counted: one, two, three. List has a dot for each. */
const NUMBERS = ['M3.4 2.6L5 1.8V5.8', 'M3 9.8C3.2 8.6 6 8.6 6 10.1C6 11.2 3.2 11.6 3.1 12.8H6.2', 'M3.1 16.3H6L4.6 17.9C6.8 17.9 6.6 20.4 4.6 20.4C3.8 20.4 3.3 20.2 2.9 19.7'], ROWS = [3.9, 11, 18.3];
const listNumbered = drawing('Numbered List', 'Editing', 'Three rows, numbered one to three.', ['ordered list', 'steps', 'ranking', 'numbers', 'type'],
  ROWS.flatMap((y, i): Shape[] => [{d: NUMBERS[i], ink: P, stroke: 1.6, depth: .5, part: `list-numbered-${i}`}, {d: `M11.2 ${y}H20.4`, ink: I, stroke: 3.3, part: `list-numbered-row-${i}`}]),
  1240, 'The rows are counted off: one, two, three.', ['One', 'Two', 'Three'], ROWS.flatMap((y, i) => [
    move(1240, `list-numbered-${i}`, 4.6, y, [130, [0, 0, 0, .78, .78]], [190 + i * 220, [0, 0, 0, .78, .78], S], [310 + i * 220, [0, 0, 0, 1.24, 1.24]], [430 + i * 220, []]),
    move(1240, `list-numbered-row-${i}`, 9.6, y, [130, [0, 0, 0, .42, 1]], [250 + i * 220, [0, 0, 0, .42, 1], S], [430 + i * 220, [0, 0, 0, 1.05, 1]], [540 + i * 220, []]),
  ]));

/* ALIGN LEFT, ALIGN CENTER / lines that lie anyhow. One set slides up against an edge, the other gathers round a middle. */
const LINES = [4, 9.2, 14.4, 19.6], bar = (name: string, y: number, from: number, to: number, i: number): Shape => ({d: `M${from} ${y}H${to}`, ink: i % 2 ? T : I, stroke: 3, part: `${name}-${i}`});
const LEFT = [14.6, 8.6, 11.8, 5.4], LOOSE = [1.6, 5.4, 3.6, 7.6];
const alignLeft = drawing('Align Left', 'Editing', 'Four lines that start at the same edge.', ['left aligned', 'flush left', 'paragraph', 'layout'], [
  {mark: 'align-left-edge', d: 'M1.7 2.4V21.2', ink: P, width: 1.5}, ...LEFT.map((wide, i) => bar('align-left', LINES[i], 5.2, 5.2 + wide, i)),
], 1100, 'The lines slide over one by one until they meet the edge.', ['Loose', 'Slide', 'Line up'], [
  ...LEFT.map((_, i) => move(1100, `align-left-${i}`, 5.2, LINES[i], [190, [LOOSE[i]]], [250 + i * 70, [LOOSE[i]], F], [420 + i * 70, [-.7, 0, 0, .97, 1], S], [560 + i * 70, [.2]], [680 + i * 70, []])),
  answer(1100, 'align-left-edge', 1.7, 12, 380, 470, 860, [0, 0, 0, 1, .3], [], []),
]);
const CENTER = [14.6, 7.4, 11.4, 4.4], ASTRAY = [-2, 4.6, -3, 5.6];
const alignCenter = drawing('Align Center', 'Editing', 'Four lines round the same middle.', ['centered', 'middle', 'paragraph', 'layout'], [
  {mark: 'align-center-axis', d: 'M12 1V22.8', ink: P, width: 1.5}, ...CENTER.map((wide, i) => bar('align-center', LINES[i], d2(12 - wide / 2), d2(12 + wide / 2), i)),
], 1100, 'The lines come in from both sides and settle on the middle.', ['Loose', 'Swing in', 'Balance'], [
  ...CENTER.map((_, i) => { const by = ASTRAY[i]; return move(1100, `align-center-${i}`, 12, LINES[i], [190, [by]], [290, [by], F], [450, [-by * .34], S], [610, [by * .14]], [760, [-by * .05]], [880, []]); }),
  answer(1100, 'align-center-axis', 12, 12, 330, 430, 860, [0, 0, 0, 1, .3], [], []),
]);

/* QUOTE / two marks that belong to somebody talking: one hops, then the other. Message is the bubble. */
const quoteMark = (x: number) => `M${d2(x + 7)} 4.2C${d2(x + 2.7)} 5.7 ${x} 9.4 ${x} 14.2A4 4 0 1 0 ${d2(x + 4)} 10.2C${d2(x + 3.7)} 10.2 ${d2(x + 3.4)} 10.2 ${d2(x + 3.1)} 10.3C${d2(x + 3.9)} 8.4 ${d2(x + 5.4)} 6.9 ${d2(x + 7.7)} 5.9Z`;
const quote = drawing('Quote', 'Editing', 'Two opening quotation marks.', ['quotation', 'blockquote', 'citation', 'saying', 'type'], [2.6, 13].map((x, i): Shape => ({d: quoteMark(x), ink: T, part: `quote-${i}`})),
  1100, 'One mark hops, and the other answers.', ['Crouch', 'Hop', 'Answer'], [2.6, 13].map((x, i) =>
    move(1100, `quote-${i}`, x + 4, 18.2, [130 + i * 150, [0, 0, 0, 1.06, .86], F], [300 + i * 150, [0, -2.8, -9, .97, 1.05], S], [370 + i * 150, [0, -2.8, -8, .97, 1.05], F], [510 + i * 150, [0, .2, 2, 1.08, .88], S], [640 + i * 150, [0, -.3, -1]], [770 + i * 150, []])));

/* TABLE / the line between two columns is dragged and put back. One column gets wider and the other makes room. Grid is loose tiles. */
const SPLIT = 10.2, CELLS = [5.1, 10.1, 15.1], DRAG = 3.4;
const table = drawing('Table', 'Editing', 'A table with two columns and three rows.', ['rows', 'columns', 'cells', 'data', 'layout'], [
  {d: roundRect(1.8, 2.8, 20.4, 18, 3), ink: I},
  ...CELLS.flatMap((y, i): Shape[] => [{d: roundRect(4, y, 5, 3.7, .9), ...(i ? paper : {ink: T, tone: .92}), inlay: true, part: 'table-left'}, {d: roundRect(11.4, y, 8.6, 3.7, .9), ...(i ? paper : {ink: T, tone: .92}), inlay: true, part: 'table-right'}]),
  {d: `M${SPLIT} 5.4V18.2`, ink: P, stroke: 1.7, depth: .4, part: 'table-line', over: false},
], 1160, 'The line between the columns is dragged across and put back.', ['Grab', 'Drag', 'Put back'], [
  move(1160, 'table-line', SPLIT, 11.8, [120, [0, 0, 0, 1.25, 1.03]], [440, [DRAG, 0, 0, 1.25, 1.03], S], [600, [DRAG - .2, 0, 0, 1.25, 1.03]], [880, [-.4, 0, 0, 1.1, 1.01], S], [1020, []]),
  move(1160, 'table-left', 4, 11.8, [120, []], [440, [0, 0, 0, 1 + DRAG / 5, 1], S], [600, [0, 0, 0, 1 + (DRAG - .2) / 5, 1]], [880, [0, 0, 0, 1 - .4 / 5, 1], S], [1020, []]),
  move(1160, 'table-right', 20, 11.8, [120, []], [440, [0, 0, 0, 1 - DRAG / 8.6, 1], S], [600, [0, 0, 0, 1 - (DRAG - .2) / 8.6, 1]], [880, [0, 0, 0, 1 + .4 / 8.6, 1], S], [1020, []]),
]);

/* ── The tools ── */

/* SCISSORS / two snips along a dotted line. Each blade and its own handle are one piece, turning on the screw. */
const SCREW: Point = [10.9, 11.4], OPEN = 21;
const half = (way: -1 | 1, part: string): Shape[] => {
  const put = (points: readonly Point[]) => spin(points, way * OPEN, ...SCREW), [arm, , ring] = put([[-4.7, -way * 1.1], [0, 0], [-6.6, -way * 2.1]]);
  return [{d: `M${put([[1, 0]])[0].map(d2).join(' ')}L${arm.map(d2).join(' ')}`, ink: E, stroke: 2.3, part}, {d: disc(d2(ring[0]), d2(ring[1]), 2.3), ink: E, stroke: 2.1, part, over: false},
    {d: roundPolygon(put([[-1.4, -1.35], [9, -1.1], [11.8, -way * .9], [9, 1.1], [-1.4, 1.35]]), .4), ...metal, part}];
};
const scissors = drawing('Scissors', 'Editing', 'Open scissors.', ['cut', 'snip', 'trim', 'clip', 'split'], [
  {mark: 'scissors-line', d: 'M14.6 11.4H22.6', ink: T, width: 1.2, dots: true}, ...half(1, 'scissors-low'), ...half(-1, 'scissors-high'), {d: disc(...SCREW, 1.25), ink: P, depth: .3, over: false},
], 1160, 'The scissors take two snips along a dotted line.', ['Open', 'Snip', 'Snip'], [
  move(1160, 'scissors-low', ...SCREW, [150, [0, 0, 7], F], [310, [0, 0, -15], S], [500, [0, 0, 5], F], [660, [0, 0, -15], S], [860, [0, 0, 2]], [980, []]),
  move(1160, 'scissors-high', ...SCREW, [150, [0, 0, -7], F], [310, [0, 0, 15], S], [500, [0, 0, -5], F], [660, [0, 0, 15], S], [860, [0, 0, -2]], [980, []]),
  actor('scissors-line', '18.6px 11.4px', [light(0, 0, at([1])), light(60, 0, at([1])), light(170, 1, at()), light(310, 1, at()), light(480, 1, at([-2.4])), light(660, 1, at([-2.4])), light(820, 0, at([-4.8])), light(1160, 0, at([1]))]),
]);

/* ERASER / it rubs a line away, there and back and there again. The line it leaves is what has not been rubbed yet. */
const CORNER: Point = [5.6, 16.4], block = (points: readonly Point[]) => spin(points, -43, ...CORNER);
const eraser = drawing('Eraser', 'Editing', 'An eraser on a line.', ['rub out', 'clear', 'remove', 'undo ink', 'correct'], [
  {d: 'M14.6 21.4H21.2', ink: I, stroke: 1.9, depth: .2}, {d: 'M3 21.4H14.6', ink: I, stroke: 1.9, depth: .2, cap: 'butt', hidden: 'eraser-ink', over: false},
  {d: roundPolygon(block([[4.4, -4], [15.4, -4], [15.4, 4], [4.4, 4]]), 1.5), ink: T, part: 'eraser'}, {d: roundPolygon(block([[0, -4], [6, -4], [6, 4], [0, 4]]), 1.3), ink: R, part: 'eraser', over: false},
  {d: `M${block([[7.6, -4]])[0].map(d2).join(' ')}L${block([[7.6, 4]])[0].map(d2).join(' ')}`, ...paper, stroke: 1.3, cap: 'butt', inlay: true, part: 'eraser'},
  {mark: 'eraser-crumbs', d: 'M3.4 22.4H3.5M6.6 21.8H6.7M10.4 22.5H10.5', ink: R, width: 1.4},
], 1240, 'The eraser rubs along the line until its end is gone.', ['Start', 'Rub', 'Gone'], [
  move(1240, 'eraser', ...CORNER, [170, [-1.6, 0, -4]], [340, [3.4, 0, 5]], [500, [-1, 0, -4]], [660, [4, 0, 5]], [830, [.8, -.6, -2]], [1000, []]),
  actor('eraser-ink', '14.6px 21.4px', [light(0, 0, at()), light(110, 1, at()), light(190, 1, at()), light(340, 1, at([0, 0, 0, .55, 1])), light(500, 1, at([0, 0, 0, .5, 1])), light(660, 1, at([0, 0, 0, .06, 1])), light(720, 0, at([0, 0, 0, .01, 1])), light(1240, 0, at())]),
  answer(1240, 'eraser-crumbs', 7, 22, 420, 560, 1000, [1.4, -.8, 0, .5, .5], [], [-.6, .2]),
]);

/* MAGIC WAND / it taps a grey star and the star turns gold. The shape is there all along. */
const FAR: Point = [16.2, 8], STAR = roundPolygon(Array.from({length: 10}, (_, i) => clock(...FAR, i % 2 ? 2.8 : 5.9, i * 36)), .9);
const magicWand = drawing('Magic Wand', 'Editing', 'A wand and the star it made.', ['auto', 'enhance', 'improve', 'magic', 'generate', 'ai'], [
  {mark: 'magic-wand-puff', d: [18, 162, 252, 306].map(a => `M${clock(...FAR, 5.6, a).join(' ')}L${clock(...FAR, 7.1, a).join(' ')}`).join(''), ink: R, width: 1.2},
  {d: STAR, ink: P, part: 'magic-wand-star'}, {d: STAR, ink: A, tone: .62, hidden: 'magic-wand-grey', part: 'magic-wand-star', over: false},
  {d: 'M3.6 20.2L10.8 13', ink: I, stroke: 3.6, part: 'magic-wand'}, {d: 'M9.6 14.2L11 12.8', ...paper, stroke: 3.6, depth: .8, part: 'magic-wand', over: false},
], 1260, 'The wand taps a grey star and it turns gold.', ['Grey', 'Tap', 'Gold'], [
  move(1260, 'magic-wand', 3.6, 20.2, [230, [0, 0, -13], F], [390, [.6, -.6, 5], S], [560, [0, 0, -4]], [720, []]),
  move(1260, 'magic-wand-star', ...FAR, [200, [0, 0, 0, .86, .86]], [390, [0, 0, 0, .86, .86], S], [570, [0, 0, 14, 1.12, 1.12]], [720, [0, 0, -5, .96, .96]], [870, []]),
  actor('magic-wand-grey', `${FAR[0]}px ${FAR[1]}px`, [light(0, 0), light(60, 0), light(190, 1), light(390, 1), light(500, 0), light(1260, 0)]),
  answer(1260, 'magic-wand-puff', ...FAR, 410, 500, 780, [0, 0, 0, .7, .7], [], [0, 0, 0, 1.05, 1.05]),
]);

void dark; void STEP; void ([] as Keys);
export const writing: Record<string, Drawing> = {bold, italic, underline, strikethrough, heading, 'list-numbered': listNumbered, 'align-left': alignLeft, 'align-center': alignCenter, quote, table, scissors, eraser, 'magic-wand': magicWand};
