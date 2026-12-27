'use client';
import type {CSSProperties} from 'react';
import {DitherEclipse} from './dither-eclipse';
import {palettes} from './dither-palettes';

/**
 * Eclipse Window: a Mission-theme poster (docs/themes/THEMES.md).
 * Fills its container: a 4:5 poster, or a full-viewport live wallpaper with
 * `live`. Without `live`, and under reduced motion, it shows totality.
 */
const INK = palettes.mission;
const LAYOUT = {
  sun:    [.5, .43] as const, // sun centre, share of the frame
  radius: .17,                // share of the shorter side; corona needs room
  pad:    'clamp(20px, 6%, 56px)',
};
const TYPE = {
  title: '"Archivo Narrow", "Arial Narrow", "Roboto Condensed", sans-serif',
  mono:  '"IBM Plex Mono", ui-monospace, "SFMono-Regular", Menlo, monospace',
};
const CONTACTS = [
  ['C1', '14:02:11'],
  ['C2', '15:18:40'],
  ['MAX', '15:19:52'],
  ['C3', '15:21:04'],
  ['C4', '16:36:30'],
] as const;

export interface EclipseWindowProps {
  /** Animate as a live wallpaper; otherwise a still at totality. */
  live?: boolean;
  title?: string;
  className?: string;
  style?: CSSProperties;
}

const label: CSSProperties = {font: `500 11px/1.5 ${TYPE.mono}`, letterSpacing: '.08em', textTransform: 'uppercase', margin: 0};

export function EclipseWindow({live = false, title = 'Eclipse Window', className, style}: EclipseWindowProps) {
  return <DitherEclipse className={className} animate={live} sun={LAYOUT.sun} radius={LAYOUT.radius}
    style={{aspectRatio: '4 / 5', containerType: 'inline-size', overflow: 'hidden', background: INK[0], color: INK[4], ...style}}>
    <div style={{padding: LAYOUT.pad, display: 'grid', gridTemplateRows: 'auto 1fr auto', boxSizing: 'border-box', height: '100%'}}>
      <header style={{display: 'flex', justifyContent: 'space-between', gap: 16}}>
        <p style={label}>Mission 07<br/>Observation</p>
        <p style={{...label, textAlign: 'right', color: INK[3]}}>Window<br/>02 h 34 m</p>
      </header>
      <div/>
      <footer style={{display: 'grid', gridTemplateColumns: '1fr auto', alignItems: 'end', gap: 16}}>
        <h2 style={{margin: 0, font: `600 clamp(40px, 15cqi, 132px)/.86 ${TYPE.title}`, letterSpacing: '-.01em', textTransform: 'uppercase', textWrap: 'balance'}}>{title}</h2>
        <dl style={{...label, display: 'grid', gridTemplateColumns: 'auto auto', columnGap: 10, margin: 0, color: INK[3]}}>
          {CONTACTS.map(([contact, time]) => [<dt key={contact}>{contact}</dt>, <dd key={time} style={{margin: 0, color: INK[4]}}>{time}</dd>])}
        </dl>
      </footer>
    </div>
  </DitherEclipse>;
}
