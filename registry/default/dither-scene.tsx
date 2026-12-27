'use client';
import {DitherShader, type DitherShaderProps, type Uniform} from './dither-shader';
import {palettes, type PaletteName} from './dither-palettes';

/**
 * A scene declares the values that matter once. The Studio builds its
 * controls from `params`, gestures write the same values, and developers
 * pass them as `values`. Nothing a person might want to change is a
 * constant hidden in the shader.
 */
/**
 * `hidden` params are gesture state (e.g. where a ripple started), not controls.
 * `shuffle` is the part of the range that composes well; a param without one
 * never shuffles (loop length, phase, gesture state).
 */
export type RangeParam = {
  kind: 'range'; label: string; group: string; uniform: string;
  min: number; max: number; step: number; default: number; unit?: string; hidden?: boolean;
  shuffle?: readonly [number, number];
};
export type PointParam = {
  kind: 'point'; label: string; group: string; uniform: string;
  default: readonly [number, number]; hidden?: boolean;
  shuffle?: readonly [readonly [number, number], readonly [number, number]];
};
export type Param = RangeParam | PointParam;
export type SceneValues = Record<string, number | readonly [number, number]>;

/**
 * A pointer event on the stage. Positions and travel are in short-side units
 * from the top-left; `time` is the scene's current time in seconds.
 */
export type PointerInput = {
  phase: 'start' | 'move'; dx: number; dy: number; x: number; y: number;
  frame: {width: number; height: number}; time: number;
};
/** The keyboard equivalent of a gesture: arrows, or Enter/Space to act. */
export type KeyInput = {key: 'left' | 'right' | 'act'; coarse: boolean; frame: {width: number; height: number}; time: number};

export interface Gesture {
  /** What the person is doing, in words: shown as the stage hint and its label. */
  label: string;
  /** The keyboard equivalent, in words (announced with the stage). */
  keys: string;
  /** Holding the pointer pauses the loop (the object is in your hand). */
  holdsTime?: boolean;
  pointer: (input: PointerInput, values: SceneValues) => SceneValues;
  key: (input: KeyInput, values: SceneValues) => SceneValues;
}

export interface SceneDefinition {
  id: string;
  title: string;
  /** GLSL defining `float tone(vec2 uv, float t)` (see dither-shader). */
  source: string;
  params: Record<string, Param>;
  palette: PaletteName;
  /** Param holding the loop length in seconds; a scene without one is still. */
  period?: string;
  /** The iconic moment, in seconds (W-4). */
  still: number;
  fps?: number;
  /** Direct manipulation on the stage; its meaning is scene-specific. */
  gesture?: Gesture;
}

export function defaultValues(scene: SceneDefinition): SceneValues {
  return Object.fromEntries(Object.entries(scene.params).map(([key, param]) => [key, param.default]));
}

/** What a shuffle may change. Composition is the `Composition` group; look is everything else. */
export type ShuffleScope = {composition: boolean; look: boolean};

/** New values inside each param's shuffle range, rounded to its step. */
export function shuffleValues(scene: SceneDefinition, values: SceneValues, scope: ShuffleScope, random = Math.random): SceneValues {
  const between = ([low, high]: readonly [number, number], step = .001) => Math.round((low + random() * (high - low)) / step) * step;
  const next = {...values};
  for (const [key, param] of Object.entries(scene.params)) {
    if (!param.shuffle || !(param.group === 'Composition' ? scope.composition : scope.look)) continue;
    next[key] = param.kind === 'range'
      ? +between(param.shuffle, param.step).toFixed(6)
      : [+between(param.shuffle[0]).toFixed(3), +between(param.shuffle[1]).toFixed(3)];
  }
  return next;
}

export function loopLength(scene: SceneDefinition, values: SceneValues) {
  const period = scene.period && values[scene.period];
  return typeof period === 'number' ? period : 0;
}

export interface DitherSceneProps extends Omit<DitherShaderProps, 'source' | 'uniforms' | 'palette'> {
  scene: SceneDefinition;
  values?: Partial<SceneValues>;
  palette?: PaletteName | readonly string[];
  /** Hold a moment (seconds) instead of playing; overrides `animate`. */
  time?: number;
}

export function DitherScene({scene, values, palette = scene.palette, time, animate = true, fps = scene.fps, still = scene.still, ...props}: DitherSceneProps) {
  const merged = {...defaultValues(scene), ...values} as SceneValues;
  const uniforms: Record<string, Uniform> = {};
  for (const [key, param] of Object.entries(scene.params)) uniforms[param.uniform] = merged[key];
  // A scene without a loop is a still: no frame loop at all.
  return <DitherShader source={scene.source} uniforms={uniforms} fps={fps}
    palette={typeof palette === 'string' ? palettes[palette as PaletteName] : palette}
    animate={time === undefined && animate && !!scene.period} still={time ?? still} {...props}/>;
}
