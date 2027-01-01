'use client';
import {alive} from './dither-creatures';
import {DitherMark, type Material, type MaterialName, type ThinkingMark} from './dither-marks';
import type {Theme} from './dither-parts';
import {Thinking, type ThinkingProps} from './thinking';

/* ─────────────────────────────────────────────────────────
 * THINKING, dithered: a small shape shows what the model is doing.
 *
 *   <DitherThinking mark={tide} since={start}>Reading 3 files</DitherThinking>
 *
 * The shape moves while it thinks, holds still while someone has to answer,
 * rests when it is done and loses its light when it fails. The words are
 * plain text. Everything else is Thinking.
 * Spec: docs/components/thinking.md
 * ───────────────────────────────────────────────────────── */

export {alive, butterfly, check, cotton, cross, dandelion, drawn, eye, flask, jellyfish, lettered, morphs, pencil, prompt, shoal, spider} from './dither-creatures';
export {eclipse, orb, ring, ripple, solid, tide} from './dither-marks';
export type {ThinkingMark} from './dither-marks';
export type {ThinkingProps, ThinkingState} from './thinking';

export interface DitherThinkingProps extends Omit<ThinkingProps, 'mark'> {
  /** What it is doing, if the words don't say it: a status of your own. */
  doing?: string;
  /** The shape. Left out, it is `alive`: one that changes with what it is doing. */
  mark?: ThinkingMark;
  /** What it is made of: `dots`, `dust`, `sand` or `blocks`, or a material of your own. */
  material?: MaterialName | Material;
  /** The shape doesn't move. */
  still?: boolean;
  /** The square the shape takes, in px. */
  size?: number;
  /** Two colors, light and deep, as #rrggbb, or a palette's name. */
  colors?: Theme;
}
export function DitherThinking({mark = alive, size = 60, doing, material, still, colors, ...props}: DitherThinkingProps) {
  return <Thinking {...props} mark={state => <DitherMark mark={mark} material={material} still={still} state={state} doing={doing ?? (typeof props.children === 'string' ? props.children : undefined)} size={size} colors={colors} style={{margin: `${-size * 8 / 60}px 0 ${-size * 8 / 60}px ${-size / 6}px`}}/>}/>;
}
