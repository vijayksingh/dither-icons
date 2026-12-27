'use client';
import {DitherScene, type DitherSceneProps, type SceneDefinition, type SceneValues} from './dither-scene';

/* ─────────────────────────────────────────────────────────
 * ANIMATION STORYBOARD · Moon over water (docs/themes/LIVE-WALLPAPERS.md)
 *
 * One loop of `period` seconds. Crescent and horizon never move;
 * only the swell on the water does.
 *
 *   0.00  reflection column under the crescent, bands evenly spaced
 *   0→1   swell crests travel toward the viewer, spacing out with
 *         perspective; a slower cross-swell sways each band's width
 *   1.00  identical to 0.00 (swell cycles are whole numbers per loop)
 *
 * Tap: a ripple spreads from the touch, flattened by perspective; it
 * breaks the reflection where it crosses it and fades over ~3s.
 * Still (reduced motion, static export): 0.00.
 * ───────────────────────────────────────────────────────── */

const SOURCE = `
uniform vec2 u_moon;
uniform float u_r;
uniform float u_horizon;
uniform float u_period;
uniform float u_crests;
uniform float u_density;
uniform float u_column;
uniform float u_peak;
uniform float u_glow;
uniform float u_earthshine;
uniform float u_horizonGlow;
uniform vec2 u_tap;
uniform float u_tapTime;
const float RIPPLE_SPEED=.22,RIPPLE_LIFE=3.2,RIPPLE_RINGS=34.;
float tone(vec2 uv,float t){
  float unit=min(u_css.x,u_css.y);
  vec2 frame=u_css/unit,P=uv*frame,C=u_moon*frame;
  float r=u_r,H=u_horizon*frame.y;
  float above=H-P.y;
  // Horizon light comes from the moon: a thin line, brightest beneath it.
  float beneath=exp(-pow((P.x-C.x)/.7,2.));

  if(above>0.){
    float h=1.-clamp(above/.025,0.,1.);
    float dm=length(P-C)/r;
    float g=1.-clamp((dm-1.)/1.3,0.,1.);
    float v=max(u_horizonGlow*h*h*beneath,u_glow*g*g*g);
    if(dm<1.){
      // The shadow disc sits up and left, so the lit edge faces right.
      bool shade=length(P-(C+vec2(-.38,-.12)*r))<.93*r;
      v=shade?u_earthshine:.97;
    }
    return v;
  }

  // Water: crests at even world spacing compress toward the horizon.
  float depth=-above,shore=depth/(frame.y-H);
  float z=.04/(depth+.012);
  float tau=6.2831853*t/u_period;

  // A tap ripple: rings in the water plane, flattened by perspective.
  float age=t-u_tapTime;
  float ripple=0.;
  if(age>0.&&age<RIPPLE_LIFE&&u_tap.y>H){
    float squash=1.+2.5*(1.-clamp((u_tap.y-H)/(frame.y-H),0.,1.));
    float d=length(vec2(P.x-u_tap.x,(P.y-u_tap.y)*squash*2.));
    float front=RIPPLE_SPEED*age;
    float env=exp(-abs(d-front)*9.)*(1.-age/RIPPLE_LIFE);
    ripple=sin((d-front)*RIPPLE_RINGS)*env;
  }

  float band=.5+.5*sin(z*u_density+tau*u_crests+ripple*2.4);
  float sway=.5+.5*sin(z*7.-tau+1.3);
  float half_=r*mix(.35,u_column,shore)*(.75+.5*sway)*(1.+.6*abs(ripple));
  float col=1.-smoothstep(half_*.6,half_,abs(P.x-C.x));
  float lit=col*smoothstep(.35,.75,band);
  float mirror=1.-clamp(depth/.012,0.,1.);
  // Ripple crests catch faint sky light even away from the reflection.
  float sheen=.2*max(ripple,0.);
  return max(max(u_peak*lit*(1.-.35*shore),.75*u_horizonGlow*mirror*mirror*beneath),sheen);
}`;

const NO_TAP = -1e4; // a tap time far in the past: no ripple

export const moonWaterScene: SceneDefinition = {
  id: 'moon-water',
  title: 'Moon over water',
  source: SOURCE,
  palette: 'arcana',
  period: 'period',
  still: 0,
  fps: 30,
  params: {
    moon:       {kind: 'point', label: 'Moon', group: 'Composition', uniform: 'u_moon', default: [.5, .3], shuffle: [[.3, .7], [.2, .35]]},
    radius:     {kind: 'range', label: 'Moon size', group: 'Composition', uniform: 'u_r', min: .05, max: .35, step: .005, default: .16, shuffle: [.1, .2]},
    horizon:    {kind: 'range', label: 'Horizon', group: 'Composition', uniform: 'u_horizon', min: .35, max: .85, step: .005, default: .62, shuffle: [.55, .7]},
    period:     {kind: 'range', label: 'Loop length', group: 'Water', uniform: 'u_period', min: 6, max: 60, step: 1, default: 16, unit: 's'},
    crests:     {kind: 'range', label: 'Swells per loop', group: 'Water', uniform: 'u_crests', min: 1, max: 6, step: 1, default: 2, shuffle: [1, 3]},
    density:    {kind: 'range', label: 'Swell spacing', group: 'Water', uniform: 'u_density', min: 6, max: 40, step: .5, default: 18, shuffle: [12, 26]},
    column:     {kind: 'range', label: 'Reflection spread', group: 'Water', uniform: 'u_column', min: .6, max: 3, step: .05, default: 1.5, shuffle: [1, 2.2]},
    peak:       {kind: 'range', label: 'Reflection', group: 'Light', uniform: 'u_peak', min: .3, max: 1, step: .01, default: .9, shuffle: [.75, .95]},
    glow:       {kind: 'range', label: 'Moon glow', group: 'Light', uniform: 'u_glow', min: 0, max: .5, step: .01, default: .28, shuffle: [.18, .34]},
    horizonGlow: {kind: 'range', label: 'Horizon light', group: 'Light', uniform: 'u_horizonGlow', min: 0, max: .5, step: .01, default: .22, shuffle: [.14, .3]},
    earthshine: {kind: 'range', label: 'Earthshine', group: 'Light', uniform: 'u_earthshine', min: 0, max: .3, step: .01, default: .09, shuffle: [.05, .14]},
    tap:        {kind: 'point', label: 'Ripple origin', group: 'Water', uniform: 'u_tap', default: [0, 0], hidden: true},
    tapTime:    {kind: 'range', label: 'Ripple time', group: 'Water', uniform: 'u_tapTime', min: NO_TAP, max: 1e6, step: .01, default: NO_TAP, hidden: true},
  },
  gesture: {
    label: 'Tap the water to send a ripple',
    keys: 'Enter or Space sends a ripple.',
    pointer: ({phase, x, y, time}, values) => phase === 'start' ? {...values, tap: [x, y], tapTime: time} : values,
    key: ({key, frame, time}, values) => {
      if (key !== 'act') return values;
      // Keyboard ripple: start it in the reflection, a third of the way to shore.
      const [mx] = values.moon as readonly [number, number];
      const horizon = (values.horizon as number) * frame.height;
      return {...values, tap: [mx * frame.width, horizon + (frame.height - horizon) / 3], tapTime: time};
    },
  },
};

export interface DitherMoonWaterProps extends Omit<DitherSceneProps, 'scene' | 'values'> {
  values?: Partial<SceneValues>;
}

export function DitherMoonWater({values, ...props}: DitherMoonWaterProps) {
  return <DitherScene scene={moonWaterScene} values={values} {...props}/>;
}
