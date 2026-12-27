'use client';
import {DitherScene, type DitherSceneProps, type SceneDefinition, type SceneValues} from './dither-scene';

/**
 * Orb (docs/scenes/orb.md): one lit sphere in a dark field. Light wraps the
 * form from the system light (M-4) through a soft terminator, a core shadow
 * and a bounced rim, so every palette stop appears where the form turns.
 * Drag: the light comes from where the pointer is.
 */
const SOURCE = `
uniform vec2 u_center;
uniform float u_radius;
uniform float u_light;
uniform float u_elevation;
uniform float u_wrap;
uniform float u_rim;
uniform float u_halo;
uniform float u_haloReach;
float tone(vec2 uv,float t){
  float unit=min(u_css.x,u_css.y);
  vec2 p=(uv-u_center)*u_css/unit;
  // System light: the icon ramp runs light-to-dark along (.35,.65).
  float a=atan(-.88,-.474)+radians(u_light);
  vec2 toLight=vec2(cos(a),sin(a));
  // Elevation .6 reproduces the approved still: (.8·dir, .6).
  vec3 L=normalize(vec3(toLight*sqrt(1.-u_elevation*u_elevation),u_elevation));

  float dist=length(p)-u_radius;
  float side=dot(normalize(p+1e-5),toLight)*.5+.5;
  // Open ground stays the pure deepest stop; dots gather only in the halo,
  // which already says where the light comes from.
  float h=1.-clamp(max(dist,0.)/(u_haloReach*u_radius),0.,1.);
  float ground=u_halo*h*h*h*(.35+.65*side);

  vec2 q=p/u_radius;
  vec3 n=vec3(q,sqrt(max(1.-dot(q,q),0.)));
  float ndl=dot(n,L);
  float lit=pow(clamp((ndl+u_wrap)/(1.+u_wrap),0.,1.),1.2);
  float rim=u_rim*pow(1.-n.z,3.)*(1.-smoothstep(-.1,.4,ndl));
  float body=.08+.89*lit+rim;

  return dist<0.?body:ground;
}`;

const SYSTEM_LIGHT = Math.atan2(-.88, -.474);
const wrapDegrees = (d: number) => ((d + 540) % 360) - 180;

/** Light direction (degrees from the system light) toward a point on the stage. */
function lightToward(values: SceneValues, x: number, y: number, frame: {width: number; height: number}) {
  const [cx, cy] = values.center as readonly [number, number];
  const angle = Math.atan2(y - cy * frame.height, x - cx * frame.width);
  return Math.round(wrapDegrees((angle - SYSTEM_LIGHT) * 180 / Math.PI));
}

export const orbScene: SceneDefinition = {
  id: 'orb',
  title: 'Orb',
  source: SOURCE,
  palette: 'ember',
  still: 0,
  params: {
    center:    {kind: 'point', label: 'Sphere', group: 'Composition', uniform: 'u_center', default: [.64, .56], shuffle: [[.35, .7], [.4, .62]]},
    radius:    {kind: 'range', label: 'Size', group: 'Composition', uniform: 'u_radius', min: .1, max: .6, step: .005, default: .42, shuffle: [.3, .46]},
    light:     {kind: 'range', label: 'Light direction', group: 'Light', uniform: 'u_light', min: -180, max: 180, step: 1, default: 0, unit: '°', shuffle: [-60, 60]},
    elevation: {kind: 'range', label: 'Light height', group: 'Light', uniform: 'u_elevation', min: .1, max: .95, step: .01, default: .6, shuffle: [.45, .75]},
    wrap:      {kind: 'range', label: 'Terminator softness', group: 'Light', uniform: 'u_wrap', min: 0, max: .8, step: .01, default: .2, shuffle: [.1, .4]},
    rim:       {kind: 'range', label: 'Bounced rim', group: 'Light', uniform: 'u_rim', min: 0, max: .5, step: .01, default: .22, shuffle: [.1, .3]},
    halo:      {kind: 'range', label: 'Halo', group: 'Atmosphere', uniform: 'u_halo', min: 0, max: .4, step: .01, default: .18, shuffle: [.1, .26]},
    haloReach: {kind: 'range', label: 'Halo reach', group: 'Atmosphere', uniform: 'u_haloReach', min: .1, max: 1.5, step: .05, default: .6, shuffle: [.4, .9]},
  },
  gesture: {
    label: 'Drag to move the light',
    keys: 'Arrow keys turn the light; Shift turns further.',
    pointer: ({x, y, frame}, values) => ({...values, light: lightToward(values, x, y, frame)}),
    key: ({key, coarse}, values) => key === 'act' ? values
      : {...values, light: wrapDegrees((values.light as number) + (key === 'left' ? -1 : 1) * (coarse ? 20 : 5))},
  },
};

export interface DitherOrbProps extends Omit<DitherSceneProps, 'scene' | 'values'> {
  center?: readonly [number, number];
  radius?: number;
  light?: number;
  values?: Partial<SceneValues>;
}

export function DitherOrb({center, radius, light, values, ...props}: DitherOrbProps) {
  const overrides: Partial<SceneValues> = {...values};
  if (center) overrides.center = center;
  if (radius !== undefined) overrides.radius = radius;
  if (light !== undefined) overrides.light = light;
  return <DitherScene scene={orbScene} values={overrides} {...props}/>;
}
