'use client';
import {useMemo, useRef, type RefObject} from 'react';
import {AskAbout, type AskAboutMoments, type AskAboutProps} from './ask-about';
import {blow} from './dither-dust';
import {dissolve, themed, type Colors, type Theme} from './dither-parts';

/* ─────────────────────────────────────────────────────────
 * ASK ABOUT, dithered: a copy of the selected words turns to dust, flies to
 * the prompt box and is the quote there. The words in the answer stay.
 * Spec: docs/components/ask-about.md
 * ───────────────────────────────────────────────────────── */

export type {AskAboutProps} from './ask-about';
export interface DitherAskAboutProps extends Omit<AskAboutProps, 'moments'> {
  /** What the prompt box is in. The words fly to its quote. */
  to?: RefObject<HTMLElement | null>;
  /** The colors of the dust, light and deep, as #rrggbb, or a palette's name. */
  colors?: Theme;
}
const DEFAULT: Colors = ['#ffb35c', '#e8590c'];

export function DitherAskAbout({to, colors = DEFAULT, ...props}: DitherAskAboutProps) {
  const now = useRef({to, colors: themed(colors)}); now.current = {to, colors: themed(colors)};
  const moments = useMemo<AskAboutMoments>(() => ({
    enter: button => { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) dissolve(button, 'in', {cell: 2, duration: 200}); },
    send: words => {
      const {to, colors} = now.current, box = to?.current, quote = box?.querySelector<HTMLElement>('.pb-quote>span'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!box || calm) return;
      quote?.animate([{opacity: 0}, {opacity: 1}], {duration: 320, delay: 460, fill: 'backwards', easing: 'ease'});
      void blow(words, {to: quote ?? box, colors});
    },
  }), []);
  return <AskAbout {...props} moments={moments}/>;
}
