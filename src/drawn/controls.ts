import {disc, roundRect} from '../motions/solid-geometry';
import {answer, blink, drawing, E, F, I, move, P, paper, R, S, STEP, T, M, type Drawing} from './kit';

/* CONTROLS / the small parts of an interface that had no icon: the scene editor and the header drew them by hand. */

/* MENU / three drawers in one cabinet. Each comes out a little, one after another. */
const drawer = (y: number) => `M4.6 ${y}H19.4`;
const menu = drawing('Menu', 'Interface', 'Three bars.', ['hamburger', 'navigation', 'more', 'drawer', 'open menu'], [
  {d: drawer(5), ink: I, stroke: 3.6, part: 'menu-0'}, {d: drawer(11.2), ink: P, stroke: 3.6, part: 'menu-1'}, {d: drawer(17.4), ink: T, stroke: 3.6, part: 'menu-2'},
], 1080, 'The bars slide out one after another, like drawers.', ['Open', 'Follow', 'Close'], [0, 1, 2].map(i => move(1080, `menu-${i}`, 12, 5 + i * 6.2, [60 + i * 70, [-.5]], [240 + i * 70, [2.6], S], [360 + i * 70, [2.2]], [500 + i * 60, [2.2]], [720 + i * 50, [-.4]], [860 + i * 50, []])));

/* CHEVRON / something is folded away under here. It nods down and springs back. */
const chevronDown = drawing('Chevron Down', 'Navigation', 'A chevron that points down.', ['expand', 'dropdown', 'disclosure', 'open', 'caret'], [
  {d: 'M5.4 8.2L12 14.8L18.6 8.2', ink: P, stroke: 4, part: 'chevron-down'},
], 900, 'The chevron dips and springs back.', ['Lift', 'Dip', 'Spring back'], [move(900, 'chevron-down', 12, 11.5, [110, [0, -1, 0, 1.03, .95], F], [290, [0, 3, 0, .94, 1.08], S], [450, [0, 2.3]], [620, [0, -.7, 0, 1.02, .97]], [760, []])]);

/* TEXT / a letter set on its line, with the caret waiting beside it. */
const text = drawing('Text', 'Editing', 'A letter T with a caret.', ['type', 'typography', 'letter', 'font', 'caption', 'add text'], [
  {d: 'M3.4 2.6H15.4A1 1 0 0 1 16.4 3.6V7.6H13.2V6.2H11.3V17.2H13.2V20.6H5.6V17.2H7.5V6.2H5.6V7.6H2.4V3.6A1 1 0 0 1 3.4 2.6Z', ink: E, part: 'text-letter'},
  {d: 'M19.9 5V18.4', ink: P, stroke: 2.4, part: 'text-caret'},
], 1240, 'The letter drops onto its line and the caret blinks.', ['Lift', 'Set', 'Blink'], [
  move(1240, 'text-letter', 9.4, 20.6, [150, [0, -3, -4], F], [320, [0, .4, 0, 1.06, .9], S], [450, [0, -.3, 0, .99, 1.02]], [600, []]),
  move(1240, 'text-caret', 19.9, 18.4, [300, []], [380, [.7, 0, 5], S], [520, []], [640, [], STEP], [641, [0, 0, 0, .01, .01], STEP], [800, [], STEP], [960, [0, 0, 0, .01, .01], STEP], [1100, []]),
]);

/* WEB PAGE / a page with a scene at its head. The scene comes up behind the words. */
const HERO = roundRect(3.7, 6.5, 16.6, 7.4, 1.3);
const webPage = drawing('Web Page', 'Interface', 'A page with a night scene at the top.', ['in page', 'preview', 'hero', 'landing page', 'layout', 'website'], [
  {d: roundRect(1.8, 2, 20.4, 18.8, 3), ink: I},
  {d: 'M4.8 4.3H5M7.4 4.3H7.6', ...paper, stroke: 1.5, inlay: true}, {d: HERO, ink: T, tone: .34, inlay: true},
  {d: disc(14.6, 9.6, 2.1), ink: P, depth: 0, part: 'web-page-moon', clip: HERO, over: false},
  {d: 'M2 14.8C5 11.6 8 11.4 11 13.4S17.4 13.6 22 11.4V16H2Z', ink: M, tone: .6, depth: 0, part: 'web-page-hills', clip: HERO, over: false},
  {d: 'M5 16.4H12.6M5 18.6H9.4', ...paper, stroke: 1.3, inlay: true}, {d: 'M15.6 17.5H18.2', ink: P, stroke: 2.4, depth: .4, part: 'web-page-button'},
], 1300, 'The hills and the moon rise into place at the top of the page.', ['Clear', 'Rise', 'Settle'], [
  move(1300, 'web-page-moon', 14.6, 9.6, [170, [0, 6.4], S], [560, [0, -.8]], [720, [0, .2]], [860, []]), move(1300, 'web-page-hills', 12, 14, [130, [0, 4.6], S], [430, [0, -.5]], [600, []]),
  move(1300, 'web-page-button', 16.9, 17.5, [620, []], [740, [0, 0, 0, 1.12, 1.12]], [900, []]),
]);

void answer; void blink; void R;
export const controls: Record<string, Drawing> = {menu, 'chevron-down': chevronDown, text, 'web-page': webPage};
