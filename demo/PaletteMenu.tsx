import { useEffect, useRef } from 'react';
import { palettes, type PaletteName } from '../registry/default/dither-palettes';
import { Glyph } from './ui';

export const paletteChoices: PaletteName[] = ['tide', 'ember', 'moss', 'iris', 'riso', 'phosphor'];
type Menu<V> = { label: string; value: V; onChange: (name: V) => void };
/** The icon gallery's color menu, showing each palette as its four tones. `mixed` adds a choice for no single palette. */
export function PaletteMenu(props: Menu<PaletteName> & { mixed?: false } | Menu<PaletteName | null> & { mixed: true }) {
  const { label, value, mixed } = props;
  const onChange = props.onChange as (name: PaletteName | null) => void;
  const menu = useRef<HTMLDetailsElement>(null);
  function close(focus: boolean) { if (!menu.current?.open) return; menu.current.open = false; if (focus) menu.current.querySelector('summary')?.focus(); }
  useEffect(() => {
    const key = (event: KeyboardEvent) => { if (event.key === 'Escape') close(true); };
    const outside = (event: PointerEvent) => { if (!menu.current?.contains(event.target as Node)) close(false); };
    document.addEventListener('keydown', key); document.addEventListener('pointerdown', outside);
    return () => { document.removeEventListener('keydown', key); document.removeEventListener('pointerdown', outside); };
  }, []);
  const tones = (name: PaletteName | null) => <span className="chart-tones" aria-hidden="true">{(name ? palettes[name].slice(1) : ['#ec8a4f', '#79c2d6', '#c69be4', '#b1bd6c']).map(stop => <i key={stop} style={{ background: stop }} />)}</span>;
  return <details className="palette-picker chart-palette" ref={menu}><summary aria-label={`${label}: ${value ?? 'mixed'}`}>{tones(value)}<span className="chart-palette-name">{value ?? 'mixed'}</span><Glyph name="chevron" size={15} /></summary>
    <div className="palette-popover"><span className="popover-label">{label}</span><div>{(mixed ? [null, ...paletteChoices] : paletteChoices).map(name => <button key={name ?? 'mixed'} aria-pressed={name === value} onClick={() => { onChange(name); close(true); }}>{tones(name)}<span className="chart-palette-name">{name ?? 'mixed'}</span>{name === value && <Glyph name="check" size={14} />}</button>)}</div></div></details>;
}
