import {useLayoutEffect, useRef, type CSSProperties, type ReactNode} from 'react';

/* Poster-grade text (docs/studio/EDITOR-DESIGN.md): a template places each
   slot in the scene's calm zones, sizes it with the artboard, and colours it
   from the palette's light stops. People edit the words, not the layout. */

export type SlotRole = 'headline' | 'label' | 'accent' | 'data';
export type Slot = {label: string; role: SlotRole; text: string};
export type TextTemplate = {
  id: string;
  name: string;
  note: string;
  slots: Record<string, Slot>;
  layout: (slot: (id: string) => ReactNode) => ReactNode;
};

const MISSION_FONTS = {
  display: '"Archivo Narrow", "Arial Narrow", "Roboto Condensed", sans-serif',
  mono: '"IBM Plex Mono", ui-monospace, Menlo, monospace',
};

export const TEMPLATES: TextTemplate[] = [
  {
    id: 'none',
    name: 'No text',
    note: 'The scene alone',
    slots: {},
    layout: () => null,
  },
  {
    id: 'mission-poster',
    name: 'Mission poster',
    note: 'Labels, headline, data column',
    slots: {
      mission: {label: 'Top-left label', role: 'label', text: 'Mission 07\nObservation'},
      window: {label: 'Top-right label', role: 'accent', text: 'Window\n02 h 34 m'},
      title: {label: 'Headline', role: 'headline', text: 'Eclipse Window'},
      data: {label: 'Data column', role: 'data', text: 'C1   14:02:11\nC2   15:18:40\nMAX  15:19:52\nC3   15:21:04\nC4   16:36:30'},
    },
    layout: slot => <div className="tt-mission">
      <div className="tt-row">{slot('mission')}{slot('window')}</div>
      <div className="tt-foot">{slot('title')}{slot('data')}</div>
    </div>,
  },
  {
    id: 'mission-headline',
    name: 'Headline',
    note: 'One label and a headline',
    slots: {
      label: {label: 'Label', role: 'label', text: 'Dithered scenes'},
      title: {label: 'Headline', role: 'headline', text: 'Low light'},
    },
    layout: slot => <div className="tt-mission">
      <div className="tt-row">{slot('label')}</div>
      <div className="tt-foot tt-foot-single">{slot('title')}</div>
    </div>,
  },
];

export const templateOf = (id: string) => TEMPLATES.find(template => template.id === id) ?? TEMPLATES[0];
export const defaultTexts = (template: TextTemplate) =>
  Object.fromEntries(Object.entries(template.slots).map(([id, slot]) => [id, slot.text]));

/**
 * The words as typed: text nodes plus line breaks. Not `innerText`, which
 * applies CSS text-transform and would store a styled uppercase as the words.
 */
function wordsOf(element: HTMLElement) {
  let words = '';
  element.childNodes.forEach(node => { words += node.nodeName === 'BR' ? '\n' : node.textContent ?? ''; });
  return words.replace(/\n$/, '');
}

/**
 * The DOM owns the words while you type, so the caret never jumps; outside
 * changes (undo, a template switch) are written back in.
 */
function EditableText({value, label, className, style, onEdit}: {
  value: string; label: string; className: string; style: CSSProperties; onEdit: (text: string) => void;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const pointer = useRef(false);
  useLayoutEffect(() => {
    if (ref.current && wordsOf(ref.current) !== value) ref.current.textContent = value;
  }, [value]);
  return <span ref={ref} className={className} style={style} contentEditable="plaintext-only" suppressContentEditableWarning
    role="textbox" aria-multiline="true" aria-label={label} spellCheck={false}
    onInput={event => onEdit(wordsOf(event.currentTarget))}
    // Pressing on text edits it; it never starts a drag on the scene beneath.
    onPointerDown={event => { event.stopPropagation(); pointer.current = true; }}
    // Arriving by keyboard selects the words, as form fields do; a click places the caret.
    onFocus={event => {
      // The browser places its caret after focus; select once that has happened.
      const element = event.currentTarget;
      if (!pointer.current) setTimeout(() => getSelection()?.selectAllChildren(element));
      pointer.current = false;
    }}
    onKeyDown={event => { if (event.key === 'Escape') event.currentTarget.blur(); }}/>;
}

export function TextLayer({template, texts, colors, onEdit}: {
  template: TextTemplate; texts: Record<string, string>; colors: readonly string[]; onEdit: (id: string, text: string) => void;
}) {
  if (template.id === 'none') return null;
  // Lightest stop for primary text, the next for accents: both clear 10:1 on stop 0.
  const colour: Record<SlotRole, string> = {headline: colors[4], label: colors[4], accent: colors[3], data: colors[3]};
  const slot = (id: string) => {
    const definition = template.slots[id];
    return <EditableText key={`${template.id}:${id}`} value={texts[id] ?? definition.text} label={definition.label}
      className={`tt-slot tt-${definition.role}`}
      style={{color: colour[definition.role], fontFamily: definition.role === 'headline' ? MISSION_FONTS.display : MISSION_FONTS.mono}}
      onEdit={text => onEdit(id, text)}/>;
  };
  return <div className="tt-layer">{template.layout(slot)}</div>;
}

/** The template as JSX children, with the same type sizes and palette colours as the artboard. */
export function templateCode(template: TextTemplate, texts: Record<string, string>, colors: readonly string[]) {
  if (template.id === 'none') return '';
  const colour: Record<SlotRole, string> = {headline: colors[4], label: colors[4], accent: colors[3], data: colors[3]};
  const slot = (id: string) => {
    const {role, text} = template.slots[id];
    const words = `{${JSON.stringify(texts[id] ?? text)}}`;
    if (role === 'headline') return `<h2 style={{margin: 0, color: '${colour[role]}', font: '600 min(15cqi, 17cqh)/.86 ${MISSION_FONTS.display}', letterSpacing: '-.01em', textTransform: 'uppercase', textWrap: 'balance'}}>${words}</h2>`;
    return `<p style={{margin: 0, color: '${colour[role]}', font: '500 max(9px, min(2.2cqi, 3.2cqh))/1.5 ${MISSION_FONTS.mono}', letterSpacing: '.08em', textTransform: 'uppercase', whiteSpace: '${role === 'data' ? 'pre' : 'pre-line'}'${role === 'accent' ? ", textAlign: 'right'" : ''}}}>${words}</p>`;
  };
  const row = (ids: string[]) => `    <div style={{display: 'flex', justifyContent: 'space-between', gap: '4cqi'}}>\n${ids.map(id => `      ${slot(id)}`).join('\n')}\n    </div>`;
  const foot = (ids: string[]) => `    <div style={{display: 'grid', gridTemplateColumns: '${ids.length > 1 ? '1fr auto' : '1fr'}', alignItems: 'end', gap: '3cqi'}}>\n${ids.map(id => `      ${slot(id)}`).join('\n')}\n    </div>`;
  const ids = Object.keys(template.slots);
  const head = ids.filter(id => template.slots[id].role !== 'headline' && template.slots[id].role !== 'data');
  const tail = ids.filter(id => !head.includes(id));
  return `  <div style={{position: 'absolute', inset: 0, padding: '6cqmin', display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>\n${row(head)}\n${foot(tail)}\n  </div>`;
}
