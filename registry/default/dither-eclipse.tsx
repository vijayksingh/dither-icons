'use client';
import {DitherScene, type DitherSceneProps, type SceneDefinition, type SceneValues} from './dither-scene';

/* ─────────────────────────────────────────────────────────
 * ANIMATION STORYBOARD · Eclipse (docs/themes/LIVE-WALLPAPERS.md)
 *
 * One loop of `period` seconds; the moon moves at constant
 * orbital speed, never eased. Phase shifts where the loop starts.
 *
 *   0.00  sun alone in full glow; moon off-frame left
 *   0.35  moon's silhouette darkens the glow ahead of contact
 *   0.36  first contact; sun narrows to a crescent, glow dims
 *   0.50  totality: corona blooms around the black disc
 *   0.64  last contact; glow returns
 *   1.00  moon off-frame right, wraps off-frame (seamless)
 *
 * Drag: the moon follows the pointer along its orbit.
 * Still (reduced motion, static export): totality at 0.50.
 * ───────────────────────────────────────────────────────── */

const SOURCE = `
uniform vec2 u_sun;
uniform float u_rs;
uniform float u_period;
uniform float u_phase;
uniform float u_moonScale;
uniform float u_drift;
uniform float u_glowPeak;
uniform float u_glowReach;
uniform float u_glowDim;
uniform float u_coronaInner;
uniform float u_coronaSteep;
uniform float u_coronaOuter;
uniform float u_coronaReach;
float tone(vec2 uv,float t){
  float unit=min(u_css.x,u_css.y);
  vec2 frame=u_css/unit,P=uv*frame,S=u_sun*frame;
  float rs=u_rs,rm=rs*u_moonScale;

  // Constant-speed pass that starts and ends fully off-frame (W-2).
  float span=2.*(max(S.x,frame.x-S.x)+rm+.05);
  float phase=fract(t/u_period+u_phase)-.5;
  vec2 M=S+vec2(phase*span,phase*u_drift);
  float d=length(M-S);
  float cover=clamp(1.-d/(rs+rm),0.,1.);
  float total=1.-smoothstep(abs(rm-rs),abs(rm-rs)+.1*rs,d);

  float rp=length(P-S)/rs;
  float sun=mix(.6,.98,sqrt(max(1.-rp*rp,0.)));
  float g=1.-clamp((rp-1.)/u_glowReach,0.,1.);
  float v=rp<1.?sun:u_glowPeak*g*g*g*(1.-u_glowDim*cover*cover);

  // The moon is a silhouette; its corona is revealed only by totality.
  vec2 q=P-M;
  float rc=length(q)/rm,a=atan(q.y,q.x);
  // Fixed streamers: longer along a slightly tilted axis, as in real coronae.
  float streams=.45+.55*pow(abs(cos(a-.35)),1.5)*(.8+.2*cos(a*5.+1.1));
  float c=1.-clamp((rc-1.)/(u_coronaReach*streams),0.,1.);
  // Bright, tight inner corona plus faint, long streamers.
  float corona=u_coronaInner*exp(-(rc-1.)*u_coronaSteep)+u_coronaOuter*c*c;
  return rc<1.?0.:max(v,total*corona);
}`;

/** The moon's travel per unit of phase, in short-side units (mirrors the shader). */
function span(values: SceneValues, frame: {width: number; height: number}) {
  const [sx] = values.sun as readonly [number, number];
  const rm = (values.radius as number) * (values.moonScale as number);
  const x = sx * frame.width;
  return 2 * (Math.max(x, frame.width - x) + rm + .05);
}

const movePhase = (values: SceneValues, delta: number): SceneValues =>
  ({...values, phase: (((values.phase as number) + delta) % 1 + 1) % 1});

export const eclipseScene: SceneDefinition = {
  id: 'eclipse',
  title: 'Eclipse',
  source: SOURCE,
  palette: 'mission',
  period: 'period',
  still: 20,
  fps: 30,
  params: {
    sun:         {kind: 'point', label: 'Sun', group: 'Composition', uniform: 'u_sun', default: [.62, .5], shuffle: [[.3, .7], [.35, .6]]},
    radius:      {kind: 'range', label: 'Sun size', group: 'Composition', uniform: 'u_rs', min: .06, max: .4, step: .005, default: .24, shuffle: [.14, .3]},
    moonScale:   {kind: 'range', label: 'Moon size', group: 'Composition', uniform: 'u_moonScale', min: .9, max: 1.2, step: .005, default: 1.04, shuffle: [1.01, 1.08]},
    period:      {kind: 'range', label: 'Pass length', group: 'Motion', uniform: 'u_period', min: 8, max: 120, step: 1, default: 40, unit: 's'},
    phase:       {kind: 'range', label: 'Moon phase', group: 'Motion', uniform: 'u_phase', min: 0, max: 1, step: .001, default: 0},
    drift:       {kind: 'range', label: 'Orbit tilt', group: 'Motion', uniform: 'u_drift', min: -.4, max: .4, step: .01, default: .1},
    glowPeak:    {kind: 'range', label: 'Glow', group: 'Light', uniform: 'u_glowPeak', min: 0, max: .6, step: .01, default: .32, shuffle: [.2, .45]},
    glowReach:   {kind: 'range', label: 'Glow reach', group: 'Light', uniform: 'u_glowReach', min: .2, max: 2, step: .05, default: .9, shuffle: [.6, 1.4]},
    glowDim:     {kind: 'range', label: 'Glow dims with cover', group: 'Light', uniform: 'u_glowDim', min: 0, max: 1, step: .01, default: .9, shuffle: [.7, 1]},
    coronaInner: {kind: 'range', label: 'Inner corona', group: 'Corona', uniform: 'u_coronaInner', min: 0, max: 1, step: .01, default: .95, shuffle: [.8, 1]},
    coronaSteep: {kind: 'range', label: 'Inner falloff', group: 'Corona', uniform: 'u_coronaSteep', min: 1, max: 20, step: .5, default: 7, shuffle: [5, 11]},
    coronaOuter: {kind: 'range', label: 'Streamers', group: 'Corona', uniform: 'u_coronaOuter', min: 0, max: .7, step: .01, default: .3, shuffle: [.15, .45]},
    coronaReach: {kind: 'range', label: 'Streamer length', group: 'Corona', uniform: 'u_coronaReach', min: .3, max: 4, step: .05, default: 1.6, shuffle: [1.1, 2.4]},
  },
  gesture: {
    label: 'Drag to move the moon along its orbit',
    keys: 'Arrow keys move the moon; Shift moves further.',
    holdsTime: true,
    // The moon follows the pointer 1:1: one phase unit is one full span.
    pointer: ({dx, frame}, values) => movePhase(values, dx / span(values, frame)),
    key: ({key, coarse, frame}, values) => key === 'act' ? values
      : movePhase(values, (key === 'left' ? -1 : 1) * (coarse ? .1 : .02) / span(values, frame)),
  },
};

export interface DitherEclipseProps extends Omit<DitherSceneProps, 'scene' | 'values'> {
  sun?: readonly [number, number];
  radius?: number;
  period?: number;
  values?: Partial<SceneValues>;
}

export function DitherEclipse({sun, radius, period, values, ...props}: DitherEclipseProps) {
  const overrides: Partial<SceneValues> = {...values};
  if (sun) overrides.sun = sun;
  if (radius !== undefined) overrides.radius = radius;
  if (period !== undefined) overrides.period = period;
  return <DitherScene scene={eclipseScene} values={overrides} {...props}/>;
}
