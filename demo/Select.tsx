import { Fragment, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Glyph } from './ui';

export type Choice<V> = { value: V; label: string; note?: string | number; dot?: string };
export type ChoiceGroup<V> = { title?: string; choices: Choice<V>[] };
const TYPING = 700;

/**
 * The site's own dropdown, one value from a list, in the look of the color menu. The browser's own can't be set in the
 * site's type, puts its arrow against the edge, and covers the page with a long list. The keyboard works as in the
 * browser's: arrows, Home, End, typing the first letters, Enter or Space to choose, Escape to leave it as it was.
 */
export function Select<V extends string | number>({ label, value, groups, onChange }: { label: string; value: V; groups: ChoiceGroup<V>[]; onChange: (value: V) => void }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null), button = useRef<HTMLButtonElement>(null), list = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: '', at: 0 });
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const choices = groups.flatMap(group => group.choices);
  const chosen = Math.max(0, choices.findIndex(choice => choice.value === value));

  function show() { setActive(chosen); setOpen(true); }
  function choose(index: number) { setOpen(false); button.current?.focus({ preventScroll: true }); if (choices[index].value !== value) onChange(choices[index].value); }

  // The list opens where there is room for it, and is never taller than that room.
  useLayoutEffect(() => {
    const panel = list.current, box = button.current?.getBoundingClientRect();
    if (!open || !panel || !box) return;
    const below = innerHeight - box.bottom - 20, above = box.top - 20, wanted = Math.min(panel.scrollHeight + 2, 420), up = below < wanted && above > below;
    panel.toggleAttribute('data-up', up);
    panel.style.maxHeight = `${Math.max(140, Math.min(420, up ? above : below))}px`;
    panel.toggleAttribute('data-end', box.left + panel.offsetWidth > document.documentElement.clientWidth - 12);
  }, [open]);
  useLayoutEffect(() => {
    const panel = list.current, option = panel?.querySelector<HTMLElement>('[role=option][data-active]');
    if (!open || !panel || !option) return;
    const top = option.offsetTop - 34, bottom = option.offsetTop + option.offsetHeight + 8;
    if (top < panel.scrollTop) panel.scrollTop = top;
    else if (bottom > panel.scrollTop + panel.clientHeight) panel.scrollTop = bottom - panel.clientHeight;
  }, [open, active]);
  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  function find(letter: string) {
    const now = Date.now();
    typed.current = { text: (now - typed.current.at < TYPING ? typed.current.text : '') + letter.toLowerCase(), at: now };
    const { text } = typed.current, from = open ? active : chosen;
    // One letter again and again steps through what starts with it. More letters narrow it down.
    const same = [...text].every(item => item === text[0]), start = same ? from + 1 : from;
    for (let step = 0; step < choices.length; step++) {
      const at = (start + step) % choices.length;
      if (choices[at].label.toLowerCase().startsWith(same ? text[0] : text)) { setActive(at); setOpen(true); return; }
    }
  }
  function keys(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const last = choices.length - 1, { key } = event;
    if (key === 'Tab') { setOpen(false); return; }
    if (key === 'Escape') { if (open) { event.preventDefault(); event.stopPropagation(); setOpen(false); } return; }
    if (key === 'Enter' || key === ' ') { event.preventDefault(); if (open) choose(active); else show(); return; }
    if (key === 'ArrowDown' || key === 'ArrowUp') { event.preventDefault(); if (open) setActive(at => Math.min(last, Math.max(0, at + (key === 'ArrowDown' ? 1 : -1)))); else show(); return; }
    if (key === 'Home' || key === 'End') { event.preventDefault(); setOpen(true); setActive(key === 'Home' ? 0 : last); return; }
    if (key.length === 1) { event.preventDefault(); find(key); }
  }

  let index = -1;
  return <div className="select" ref={root} data-open={open || undefined}>
    <button ref={button} type="button" role="combobox" aria-label={label} aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined} aria-activedescendant={open ? `${id}${active}` : undefined} onClick={() => open ? setOpen(false) : show()} onKeyDown={keys}>
      {choices[chosen]?.dot && <span className="color-dot" style={{ background: choices[chosen].dot }} />}<span>{choices[chosen]?.label}</span><Glyph name="chevron" size={14} />
    </button>
    {/* Pressing the list leaves the focus on the button, where the keys are read. */}
    {open && <div id={id} ref={list} className="select-list" role="listbox" aria-label={label} onMouseDown={event => event.preventDefault()}>
      {groups.map((group, at) => {
        const options = group.choices.map(choice => {
          const mine = ++index;
          return <div key={choice.value} id={`${id}${mine}`} role="option" aria-selected={mine === chosen} data-active={mine === active || undefined} onPointerMove={() => setActive(mine)} onClick={() => choose(mine)}>{choice.dot && <span className="color-dot" style={{ background: choice.dot }} />}<span>{choice.label}</span>{choice.note !== undefined && <small>{choice.note}</small>}</div>;
        });
        return group.title ? <div key={group.title} role="group" aria-labelledby={`${id}g${at}`}><span id={`${id}g${at}`} className="select-heading">{group.title}</span>{options}</div> : <Fragment key={at}>{options}</Fragment>;
      })}
    </div>}
  </div>;
}

/** Two or three choices need no list: they stay in view, side by side. */
export function SpeedChoice({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  return <div className="segmented speed-choice" role="group" aria-label="Playback speed">{[[1, 'Full speed'], [0.5, 'Half speed']].map(([speed, name]) => <button key={speed} type="button" aria-pressed={speed === value} onClick={() => onChange(Number(speed))}>{name}</button>)}</div>;
}
