'use client';
import {useMemo, useRef} from 'react';
import {blow} from './dither-dust';
import {DitherMark, orb} from './dither-marks';
import {themed, type Colors, type Theme} from './dither-parts';
import {Earlier, type EarlierMoments, type EarlierProps} from './earlier';

/* ─────────────────────────────────────────────────────────
 * EARLIER, dithered: the messages turn to dust and go into a small sphere,
 * and the space they had closes. Spec: docs/components/earlier.md
 * ───────────────────────────────────────────────────────── */

export type {EarlierProps} from './earlier';
export interface DitherEarlierProps extends Omit<EarlierProps, 'moments'> {
  /** The colors of the sphere, light and deep, as #rrggbb, or a palette's name. */
  colors?: Theme;
}
const DEFAULT: Colors = ['#ffb35c', '#e8590c'];

export function DitherEarlier({colors = DEFAULT, ...props}: DitherEarlierProps) {
  const [light, deep] = themed(colors), now = useRef<Colors>([light, deep]); now.current = [light, deep];
  const moments = useMemo<EarlierMoments>(() => ({
    mark: <DitherMark mark={orb} state="idle" colors={[light, deep]} size={30}/>,
    fold: (messages, mark) => {
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      let fade: Animation | undefined;
      const show = () => { fade?.cancel(); messages.style.visibility = ''; };
      messages.style.visibility = 'visible';
      void blow(messages, {to: mark, round: 8.5, colors: now.current, onBegin: () => { fade = messages.animate([{opacity: 1}, {opacity: 0}], {duration: 140, fill: 'forwards'}); }}).then(show, show);
    },
  }), [light, deep]);
  return <Earlier {...props} moments={moments}/>;
}
