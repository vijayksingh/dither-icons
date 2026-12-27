import {useId, useRef, type KeyboardEvent, type PointerEvent} from 'react';
import {palettes, type PaletteName} from '../../registry/default/dither-palettes';

/* Studio controls. Each one is generated from a scene param and writes a
   single value; none of them knows which scene it belongs to. */

const decimals = (step: number) => Math.max(0, -Math.floor(Math.log10(step)));
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function RangeControl({label, value, min, max, step, unit, isDefault, onChange, onReset}: {
  label: string; value: number; min: number; max: number; step: number; unit?: string;
  isDefault: boolean; onChange: (value: number) => void; onReset: () => void;
}) {
  const id = useId();
  const fill = (value - min) / (max - min);
  return <div className="studio-control">
    <div className="studio-control-head">
      <label htmlFor={id}>{label}</label>
      <button type="button" className="studio-value" onClick={onReset} disabled={isDefault}
        aria-label={isDefault ? `${label} is at its default` : `Reset ${label}`} title={isDefault ? undefined : 'Reset'}>
        {value.toFixed(decimals(step))}{unit}
      </button>
    </div>
    <input id={id} className="studio-range" type="range" min={min} max={max} step={step} value={value}
      style={{'--fill': fill} as React.CSSProperties} onChange={event => onChange(Number(event.target.value))}/>
  </div>;
}

/** A 2D position pad: drag the handle, or use arrow keys (Shift for larger steps). */
export function PointControl({label, value, isDefault, onChange, onReset}: {
  label: string; value: readonly [number, number]; isDefault: boolean;
  onChange: (value: [number, number]) => void; onReset: () => void;
}) {
  const pad = useRef<HTMLDivElement>(null);
  const move = (event: PointerEvent) => {
    const box = pad.current!.getBoundingClientRect();
    onChange([clamp((event.clientX - box.left) / box.width, 0, 1), clamp((event.clientY - box.top) / box.height, 0, 1)]);
  };
  const keys = (event: KeyboardEvent) => {
    const step = event.shiftKey ? .05 : .01;
    const [x, y] = value;
    const next: Record<string, [number, number]> = {
      ArrowLeft: [x - step, y], ArrowRight: [x + step, y], ArrowUp: [x, y - step], ArrowDown: [x, y + step],
    };
    if (!next[event.key]) return;
    event.preventDefault();
    onChange([clamp(next[event.key][0], 0, 1), clamp(next[event.key][1], 0, 1)]);
  };
  return <div className="studio-control">
    <div className="studio-control-head">
      <span>{label}</span>
      <button type="button" className="studio-value" onClick={onReset} disabled={isDefault}
        aria-label={isDefault ? `${label} is at its default` : `Reset ${label}`}>
        {value[0].toFixed(2)}, {value[1].toFixed(2)}
      </button>
    </div>
    <div ref={pad} className="studio-pad" role="slider" tabIndex={0} aria-label={`${label} position`}
      aria-valuetext={`${Math.round(value[0] * 100)}% across, ${Math.round(value[1] * 100)}% down`}
      onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); move(event); }}
      onPointerMove={event => { if (event.currentTarget.hasPointerCapture(event.pointerId)) move(event); }}
      onKeyDown={keys}>
      <span className="studio-pad-handle" style={{left: `${value[0] * 100}%`, top: `${value[1] * 100}%`}}/>
    </div>
  </div>;
}

export function PaletteControl({value, onChange}: {value: PaletteName; onChange: (name: PaletteName) => void}) {
  return <fieldset className="studio-control studio-palettes">
    <legend>Palette</legend>
    <div className="studio-swatches">
      {(Object.keys(palettes) as PaletteName[]).map(name => <label key={name} className="studio-swatch" title={name}>
        <input type="radio" name="studio-palette" value={name} checked={value === name} onChange={() => onChange(name)}/>
        <span className="studio-swatch-strip" aria-hidden="true">{palettes[name].map(color => <i key={color} style={{background: color}}/>)}</span>
        <span className="studio-swatch-name">{name}</span>
      </label>)}
    </div>
  </fieldset>;
}

export function SegmentedControl<T extends string>({label, options, value, onChange}: {
  label: string; options: readonly {value: T; label: string}[]; value: T; onChange: (value: T) => void;
}) {
  const name = useId();
  return <fieldset className="studio-segmented">
    <legend className="studio-visually-hidden">{label}</legend>
    {options.map(option => <label key={option.value}>
      <input type="radio" name={name} value={option.value} checked={value === option.value} onChange={() => onChange(option.value)}/>
      <span>{option.label}</span>
    </label>)}
  </fieldset>;
}
