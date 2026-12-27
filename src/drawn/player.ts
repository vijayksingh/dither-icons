import {disc, roundPolygon, roundRect, type Point} from '../motions/solid-geometry';
import {actor, light} from '../motions/authoring';
import {answer, at, dark, drawing, E, F, I, M, metal, move, P, paper, R, ride, S, STEP, T, type Drawing, type Shape} from './kit';

/* PLAYER / sound and picture. Play is green, Pause is amber and Volume is pink, and these keep to that.
   Nothing here may leave the 24 units at any moment. Concepts and neighbours: docs/icon-reviews/toolbars.md. */
type Keys = Parameters<typeof move>[4][];

/* MUTE / the speaker pushes twice and the cross holds. The cross never leaves: without it, this is Volume. */
const mute = drawing('Mute', 'Media', 'A speaker with a cross beside it.', ['silent', 'no sound', 'volume off', 'quiet'], [
  {d: roundPolygon([[1.8, 7.8], [6.2, 7.8], [12.8, 3], [12.8, 20], [6.2, 15.2], [1.8, 15.2]], 1.2), ink: R, part: 'mute-speaker'},
  {d: 'M16 8.6L21.8 14.4', ink: E, stroke: 2.8, part: 'mute-cross'}, {d: 'M21.8 8.6L16 14.4', ink: E, stroke: 2.8, part: 'mute-cross', over: false},
], 1140, 'The speaker pushes twice and the cross holds.', ['Push', 'Push', 'Quiet'], [
  move(1140, 'mute-speaker', 1.8, 11.5, [110, [0, 0, 0, .94, .97], F], [230, [0, 0, 0, 1.1, 1.07], S], [390, [0, 0, 0, .95, .98]], [480, [0, 0, 0, .94, .97], F], [610, [0, 0, 0, 1.12, 1.08], S], [790, [0, 0, 0, .98, .99]], [930, []]),
  move(1140, 'mute-cross', 18.9, 11.5, [200, []], [280, [.6, 0, 9, .93, .93], S], [420, [0, 0, -3]], [580, []], [660, [.6, 0, -10, .9, .9], S], [820, [0, 0, 4, 1.05, 1.05]], [960, []]),
]);

/* MICROPHONE OFF / the bar slides off the window and the levels jump; it slides back and they go flat. Microphone is the same one, open. */
const LEVELS = [10.1, 12, 13.9], JUMP: readonly (readonly number[])[] = [[2.6, 1.4], [3.8, 2], [2.4, 3]];
const microphoneOff = drawing('Microphone Off', 'Media', 'A microphone with a bar across it.', ['mute microphone', 'mic off', 'muted', 'not recording'], [
  {d: 'M12 18.6V20.2', ...metal, stroke: 2.4, depth: .5}, {d: 'M4.6 10V10.7A7.4 7.4 0 0 0 19.4 10.7V10', ...metal, stroke: 2.2, depth: .8, over: false}, {d: roundRect(6.6, 19.2, 10.8, 2.2, 1.1), ink: I, depth: .9},
  {d: roundRect(7, 1.2, 10, 12.8, 5), ink: R}, {d: roundRect(8.8, 3, 6.4, 9.2, 3), ...dark, inlay: true},
  ...LEVELS.map((x, i): Shape => ({d: `M${x} 7V8.2`, ink: P, tone: .95, stroke: 1.25, depth: 0, over: false, part: `microphone-off-${i}`})),
  {d: 'M4.2 3.4L19.8 19', ink: E, stroke: 2.8, part: 'microphone-off-bar'},
], 1200, 'The bar slides aside and the levels jump, then it slides back and they go flat.', ['Slide off', 'Listen', 'Shut'], [
  move(1200, 'microphone-off-bar', 12, 11.2, [200, [-1.7, 2.1, 0], S], [520, [-1.8, 2.2, 0], F], [650, [.3, -.4, 0], S], [790, [0, -.2]], [910, []]),
  ...LEVELS.map((x, i) => move(1200, `microphone-off-${i}`, x, 7.6, [180, []], [300 + i * 20, [0, 0, 0, 1, JUMP[i][0]]], [430 + i * 20, [0, 0, 0, 1, JUMP[i][1]]], [540, [0, 0, 0, 1, JUMP[i][0] * .8], F], [660, [0, 0, 0, 1, .6], S], [800, []])),
]);

/* SKIP FORWARD, SKIP BACK / the arrow runs into the bar and knocks it on. Going back, the bar reels the arrow in. */
const skipForward = drawing('Skip Forward', 'Media', 'A triangle and a bar, pointing right.', ['next track', 'next', 'forward', 'skip'], [
  {d: 'M19.4 5.2V17.6', ink: P, stroke: 3.6, part: 'skip-forward-bar'}, {d: roundPolygon([[2.8, 3.4], [16.2, 11.4], [2.8, 19.4]], 1.9), ink: M, part: 'skip-forward-arrow'},
], 1020, 'The arrow runs into the bar and knocks it on.', ['Back up', 'Run', 'Knock'], [
  move(1020, 'skip-forward-arrow', 9, 11.4, [180, [-1.2, 0, 0, .95, 1.03], F], [330, [1.6, 0, 0, 1.03, .98], S], [500, [.9]], [680, [-.2]], [810, []]),
  move(1020, 'skip-forward-bar', 19.4, 18.8, [310, []], [380, [1.6, 0, 9], S], [540, [.8, 0, -4]], [700, [-.1, 0, 2]], [840, []]),
]);
const skipBack = drawing('Skip Back', 'Media', 'A bar and a triangle, pointing left.', ['previous track', 'previous', 'back', 'start over'], [
  {d: 'M4.6 5.2V17.6', ink: P, stroke: 3.6, part: 'skip-back-bar'}, {d: roundPolygon([[21.2, 3.4], [7.8, 11.4], [21.2, 19.4]], 1.9), ink: M, part: 'skip-back-arrow'},
], 1080, 'The arrow drifts off and the bar reels it back in with two tugs.', ['Drift', 'Tug', 'Home'], [
  move(1080, 'skip-back-arrow', 15, 11.4, [240, [1.6], S], [390, [.5]], [500, [.7], S], [670, [-.9, 0, 0, .97, 1.02]], [820, [.2]], [940, []]),
  move(1080, 'skip-back-bar', 4.6, 11.4, [240, [.3]], [330, [-1, 0, 0, 1.05, .97], S], [470, [.2]], [600, [-1.2, 0, 0, 1.06, .96], S], [780, [.2]], [920, []]),
]);

/* REPEAT / a bead runs round the track and is back where it began, and each arrow gives as it passes. In Refresh the arrows themselves go round. */
const TRACK: Point[] = [[3.8, 11], [4.4, 7.4], [7.4, 5.4], [16.6, 5.4], [19.6, 7.4], [20.2, 11.6], [19.6, 15.2], [16.6, 17.2], [7.4, 17.2], [4.4, 15.2], [3.8, 11]];
const repeat = drawing('Repeat', 'Media', 'Two arrows that make a loop.', ['loop', 'again', 'replay', 'cycle'], [
  {d: 'M3.8 10.8V9.4A4 4 0 0 1 7.8 5.4H16', ink: T, stroke: 2.9}, {d: 'M20.2 11.8V13.2A4 4 0 0 1 16.2 17.2H8', ink: T, stroke: 2.9},
  {d: disc(3.8, 11, 1.9), ink: E, depth: .5, hidden: 'repeat-bead', over: false},
  {d: roundPolygon([[14.8, 1.5], [21.6, 5.4], [14.8, 9.3]], .7), ink: P, part: 'repeat-there', over: false}, {d: roundPolygon([[9.2, 13.3], [2.4, 17.2], [9.2, 21.1]], .7), ink: P, part: 'repeat-back', over: false},
], 1340, 'A bead runs round the loop and is back where it began.', ['Set off', 'Go round', 'Again'], [
  actor('repeat-bead', '3.8px 11px', [light(0, 0, at()), light(60, 0, at([0, 0, 0, .5, .5])), {...light(140, 1, at()), easing: 'linear'}, ...ride(TRACK.map(([x, y]): Point => [x - 3.8, y - 11]), 140, 1080).slice(1).map(([time, v]) => ({...light(time, 1, at(v)), easing: 'linear'})), light(1180, 0, at([0, 0, 0, 1.5, 1.5])), light(1340, 0, at())]),
  move(1340, 'repeat-there', 15, 5.4, [360, []], [470, [1.4, 0, 0, 1.16, 1.16], S], [640, [-.3]], [760, []]), move(1340, 'repeat-back', 9, 17.2, [820, []], [930, [-1.4, 0, 0, 1.16, 1.16], S], [1100, [.3]], [1220, []]),
]);

/* VIDEO / a camera pans one way and the other, and its red lamp blinks. Screenshot takes one still. */
const pan: Keys = [[230, [0, 0, -7], S], [420, [0, 0, -6]], [700, [0, 0, 6], S], [860, [0, 0, 5]], [1060, [0, 0, -.6]], [1160, []]];
const video = drawing('Video', 'Media', 'A video camera with its lamp on.', ['camera', 'film', 'movie', 'clip', 'video call'], [
  {d: roundPolygon([[14.6, 11.4], [22.4, 6.2], [22.4, 16.8]], 1.3), ink: P, part: 'video-camera'}, {d: roundRect(1.4, 4.8, 15, 13.2, 3.2), ink: T, part: 'video-camera'},
  {d: disc(5.4, 8.7, 1.6), ...dark, inlay: true, part: 'video-camera'}, {d: disc(5.4, 8.7, 1.15), ink: E, tone: .85, depth: 0, part: 'video-camera', hidden: 'video-lamp', over: false}, {d: 'M9.4 8.7H12.6', ...paper, stroke: 1.5, inlay: true, part: 'video-camera'},
], 1280, 'The camera pans one way and the other while its lamp blinks.', ['Pan left', 'Pan right', 'Centre'], [
  move(1280, 'video-camera', 9, 18, ...pan),
  actor('video-lamp', '5.4px 8.7px', [light(0, 0), light(90, 0), light(130, 1), light(380, 1), light(420, 0), light(600, 0), light(640, 1), light(900, 1), light(960, 0), light(1280, 0)]),
]);

/* MUSIC / two notes under one beam, and each comes down on its beat. */
const note = (x: number, y: number) => `M${x - 3.2} ${y}A3.2 2.6 -18 0 1 ${x + 3.2} ${y}A3.2 2.6 -18 0 1 ${x - 3.2} ${y}Z`;
const rock: Keys = [[160, [0, -1.2, -7], F], [320, [0, .2, 5], S], [480, [0, -1, 7], F], [640, [0, .2, -5], S], [800, [0, -.5, -2]], [940, [0, .1]], [1040, []]];
const music = drawing('Music', 'Media', 'Two notes joined by a beam.', ['song', 'track', 'audio', 'sound', 'tune'], [
  {d: 'M8.9 17.4V6.4', ink: I, stroke: 2.1, depth: .9, part: 'music'}, {d: 'M20.2 15V4.2', ink: I, stroke: 2.1, depth: .9, part: 'music'}, {d: roundPolygon([[7.9, 5.1], [21.2, 2.2], [21.2, 6.8], [7.9, 9.7]], .6), ink: I, part: 'music', over: false},
  {d: note(6.2, 17.8), ink: R, part: 'music', over: false}, {d: note(17.5, 15.4), ink: R, part: 'music', over: false},
], 1160, 'The notes rock from one side to the other, down on each beat.', ['Left', 'Right', 'Rest'], [move(1160, 'music', 12.4, 20.4, ...rock)]);

/* RECORD / the red button goes down, and two rings go out from it over the white one. Stop is square. */
const record = drawing('Record', 'Media', 'A red button in a white ring.', ['rec', 'capture', 'start recording', 'live'], [
  {d: disc(12, 11.2, 9.8), ...paper}, {d: disc(12, 11.2, 7), ...dark, inlay: true}, {d: disc(12, 11.2, 5.4), ink: E, part: 'record-button', over: false},
  {mark: 'record-near', d: disc(12, 11.2, 6.2), ink: E, width: 1.4}, {mark: 'record-far', d: disc(12, 11.2, 6.2), ink: E, width: 1.4},
], 1260, 'The button goes down and two rings go out from it.', ['Press', 'Ring', 'Ring'], [
  move(1260, 'record-button', 12, 11.2, [120, [0, 0, 0, 1.03, 1.03], F], [240, [0, .4, 0, .82, .82], S], [400, [0, 0, 0, 1.08, 1.08]], [560, [0, 0, 0, .96, .96]], [720, [0, 0, 0, 1.07, 1.07], S], [900, [0, 0, 0, .99, .99]], [1020, []]),
  answer(1260, 'record-near', 12, 11.2, 280, 420, 740, [0, 0, 0, .9, .9], [0, 0, 0, 1.12, 1.12], [0, 0, 0, 1.5, 1.5]), answer(1260, 'record-far', 12, 11.2, 620, 760, 1080, [0, 0, 0, .9, .9], [0, 0, 0, 1.12, 1.12], [0, 0, 0, 1.5, 1.5]),
]);

void STEP;
export const player: Record<string, Drawing> = {mute, 'microphone-off': microphoneOff, 'skip-forward': skipForward, 'skip-back': skipBack, repeat, video, music, record};
