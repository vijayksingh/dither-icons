'use client';
import {useEffect, useId, useLayoutEffect, useRef, useState, type ComponentType, type CSSProperties, type DragEvent, type KeyboardEvent, type ReactNode} from 'react';

/* ─────────────────────────────────────────────────────────
 * PROMPT BOX: where someone writes to a model.
 *
 * Type, attach files, name a source with @, run a command with /, pick a
 * model, send, and stop. Each part appears only when it is given.
 *
 * Ported from Prompt Bar in Beautiful UI (https://www.beautifului.dev).
 * MIT License, Copyright (c) 2026 Shane Levine. The full notice is in
 * docs/licenses/beautiful-ui.txt.
 *
 * Needs only React. Spec: docs/components/prompt-box.md
 * ───────────────────────────────────────────────────────── */

export interface PromptOption {
  id: string;
  name: string;
  detail?: string;
  icon?: ReactNode;
  /** Two colors, light and deep, for a look that shows which model is picked. */
  colors?: readonly [light: string, deep: string];
}
/** What was chosen from the list after @ or /. */
export interface PromptPick {
  kind: '@' | '/';
  id: string;
  name: string;
}
export interface PromptMessage {
  text: string;
  files: File[];
  /** The sources and commands in the text that were chosen from a list, with their ids. */
  picked?: PromptPick[];
  /** The words it is about. */
  quote?: string;
  /** The id of the model that is picked. */
  model?: string;
}
/** What is going on in the box, for a look that draws behind it. */
export interface PromptScene {
  text: string;
  busy: boolean;
  /** A file is held over the box. */
  over: boolean;
  model?: PromptOption;
}
/** The small moments that another look can draw in its own way. */
export interface PromptMoments {
  /** Drawn inside the box, behind the text. */
  behind?: ComponentType<PromptScene>;
  /** Draws a word that changes, such as the name of the model. */
  word?: ComponentType<{children: string}>;
  /** Turns around the stop button. */
  ring?: ReactNode;
  /** Something arrives, such as a file. */
  enter?: (element: HTMLElement) => void;
  /** The text that was sent goes away. */
  leave?: (element: HTMLElement) => Promise<unknown>;
}
export interface PromptBoxProps {
  /** Gets the message. If its promise fails, the message comes back into the box. */
  onSend: (message: PromptMessage) => void | Promise<unknown>;
  /** An answer is on its way. The send button is a stop button until it is done. */
  busy?: boolean;
  /** A message can be sent while it is busy, to steer the answer. With text in the box the button sends, and without it stops. */
  steer?: boolean;
  onStop?: () => void;
  /** The text, if you keep it yourself. */
  value?: string;
  onValueChange?: (value: string) => void;
  /** Words from the chat that the message is about. They show above the text until it is sent. */
  quote?: string;
  /** The quote was taken off, or sent. */
  onQuoteRemove?: () => void;
  placeholder?: string;
  models?: readonly PromptOption[];
  /** The id of the model, if you keep it yourself. */
  model?: string;
  onModelChange?: (id: string) => void;
  /** Lets someone attach files. A string limits the kinds, as in 'image/*,.pdf'. */
  files?: boolean | string;
  /** What @ offers. */
  mentions?: readonly PromptOption[];
  /** What / offers. */
  commands?: readonly PromptOption[];
  disabled?: boolean;
  autoFocus?: boolean;
  label?: string;
  moments?: PromptMoments;
  className?: string;
  style?: CSSProperties;
}

const STYLES = `
.pb{--pb-line:color-mix(in oklab,currentColor 13%,transparent);--pb-fill:color-mix(in oklab,currentColor 7%,transparent);--pb-quiet:color-mix(in oklab,currentColor 62%,transparent);--pb-ease:cubic-bezier(.23,1,.32,1);position:relative;width:100%;min-width:0;font-size:14px;line-height:20px}
.pb *{box-sizing:border-box}
.pb button{margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.pb button:focus-visible{outline:2px solid color-mix(in oklab,currentColor 70%,transparent);outline-offset:1px}
.pb-box{position:relative;border:1px solid var(--pb-line);border-radius:16px;background:var(--popover,Canvas);box-shadow:0 1px 2px rgb(0 0 0/.04),0 8px 24px -14px rgb(0 0 0/.16);transition:border-color 150ms ease}
.pb-box:focus-within,.pb-box[data-over]{border-color:color-mix(in oklab,currentColor 32%,transparent)}
.pb-box[data-over]{border-style:dashed}
.pb-box[data-off]{opacity:.55}
.pb-text{position:relative;padding:13px 16px 4px}
.pb textarea{display:block;width:100%;min-height:22px;max-height:220px;margin:0;padding:0;border:0;outline:0;background:none;color:inherit;font:inherit;font-size:15px;line-height:22px;resize:none;overflow-wrap:anywhere;field-sizing:content;transition:min-height 220ms var(--pb-ease)}
.pb textarea::placeholder{color:var(--pb-quiet);opacity:1}
.pb-gone{position:absolute;inset:13px 16px auto;max-height:220px;overflow:hidden;font-size:15px;line-height:22px;white-space:pre-wrap;overflow-wrap:anywhere;pointer-events:none}
.pb-bar{position:relative;display:flex;align-items:center;gap:4px;padding:4px 8px 8px}
.pb-bar .pb-tool{display:grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;color:var(--pb-quiet);transition:background-color 150ms ease,color 150ms ease,transform 150ms var(--pb-ease)}
.pb-bar .pb-model{display:flex;align-items:center;gap:5px;min-width:0;height:34px;padding:0 9px;border-radius:10px;color:var(--pb-quiet);font-size:13px;font-weight:500;white-space:nowrap;transition:background-color 150ms ease,color 150ms ease}
.pb-model svg{transition:transform 180ms var(--pb-ease)}
.pb-model[aria-expanded=true] svg{transform:rotate(180deg)}
.pb-tool:active,.pb-send:active:not(:disabled){transform:scale(.95)}
.pb-bar .pb-send{position:relative;display:grid;place-items:center;flex:none;width:34px;height:34px;margin-left:auto;border-radius:50%;transition:transform 150ms var(--pb-ease)}
.pb-send>i{position:absolute;inset:1px;border-radius:50%;background:currentColor;transition:opacity 150ms ease,transform 200ms var(--pb-ease)}
.pb-send:disabled{cursor:default}
.pb-send:disabled>i{background:color-mix(in oklab,currentColor 14%,var(--popover,Canvas))}
.pb-send[data-busy]>i{opacity:0;transform:scale(.6)}
.pb-send>svg{position:relative;color:var(--popover,Canvas)}
.pb-send:disabled>svg{color:var(--pb-quiet)}
.pb-stop{position:absolute;inset:0;display:grid;place-items:center}
.pb-stop>b{position:absolute;width:9px;height:9px;border-radius:2px;background:currentColor}
.pb-ring{width:30px;height:30px;border:2px solid var(--pb-line);border-top-color:currentColor;border-radius:50%;animation:pb-turn 800ms linear infinite}
.pb-files{position:relative;display:flex;flex-wrap:wrap;gap:6px;padding:10px 10px 0}
.pb-file{display:flex;align-items:center;gap:8px;max-width:100%;height:38px;padding:0 4px 0 5px;border-radius:10px;background:var(--pb-fill);font-size:12.5px}
.pb-file img,.pb-file>i{display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:6px;object-fit:cover;background:var(--pb-fill);color:var(--pb-quiet);font:500 9px/1 ui-monospace,Menlo,monospace;letter-spacing:.02em;text-transform:uppercase}
.pb-file>span{overflow:hidden;max-width:180px;text-overflow:ellipsis;white-space:nowrap}
.pb-file button{display:grid;place-items:center;flex:none;width:28px;height:28px;border-radius:8px;color:var(--pb-quiet)}
.pb-quote{position:relative;display:flex;align-items:flex-start;gap:8px;margin:10px 10px 0;padding:8px 4px 8px 12px;border-radius:10px;background:color-mix(in oklab,currentColor 6%,var(--popover,Canvas));font-size:13px;line-height:20px}
.pb-quote>span{flex:1;min-width:0;display:-webkit-box;overflow:hidden;-webkit-box-orient:vertical;-webkit-line-clamp:2;color:var(--pb-quiet);overflow-wrap:anywhere}
.pb-quote button{display:grid;place-items:center;flex:none;width:28px;height:28px;margin:-4px 0;border-radius:8px;color:var(--pb-quiet)}
.pb-menu{position:absolute;z-index:20;bottom:calc(100% + 8px);left:0;right:0;max-height:292px;padding:5px;overflow-y:auto;border:1px solid var(--pb-line);border-radius:14px;background:var(--popover,Canvas);box-shadow:0 2px 6px rgb(0 0 0/.05),0 18px 40px -18px rgb(0 0 0/.28);transform-origin:bottom center;animation:pb-pop 160ms var(--pb-ease)}
.pb-menu[data-below]{top:calc(100% + 8px);bottom:auto;transform-origin:top center}
.pb-menu.pb-models{right:auto;min-width:230px;max-width:100%;transform-origin:bottom left}
.pb .pb-row{display:flex;align-items:center;gap:10px;width:100%;min-height:38px;padding:7px 10px;border-radius:9px;text-align:left;scroll-margin:5px}
.pb .pb-row[data-on],.pb-models .pb-row:focus-visible{outline:0;background:var(--pb-fill)}
.pb-row>span{flex:none;max-width:70%;overflow:hidden;font-size:13.5px;font-weight:500;text-overflow:ellipsis;white-space:nowrap}
.pb-row>small{flex:1;min-width:0;overflow:hidden;color:var(--pb-quiet);font-size:12.5px;text-overflow:ellipsis;white-space:nowrap}
.pb-none{padding:9px 10px;color:var(--pb-quiet);font-size:13px}
.pb-wrong{margin:8px 4px 0;color:#e5484d;font-size:13px}
@media (hover:hover) and (pointer:fine){.pb-tool:hover,.pb-model:hover,.pb-file button:hover,.pb-quote button:hover{background:var(--pb-fill);color:inherit}.pb-bar .pb-tool:hover,.pb-bar .pb-model:hover{color:inherit;background:var(--pb-fill)}}
@media (pointer:coarse){.pb textarea,.pb-gone{font-size:16px}.pb-bar .pb-tool,.pb-bar .pb-send,.pb-bar .pb-model{height:40px}.pb-bar .pb-tool,.pb-bar .pb-send{width:40px}.pb .pb-row{min-height:44px}}
@media (prefers-reduced-motion:reduce){.pb *{transition-duration:0s!important}.pb-menu{animation:none}.pb-ring{animation-duration:2.4s}}
@keyframes pb-turn{to{transform:rotate(1turn)}}
@keyframes pb-pop{from{opacity:0;transform:translateY(4px) scale(.985)}}
`;

const Line = ({d, size = 16, weight = 1.75}: {d: string; size?: number; weight?: number}) => <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
const Same = ({children}: {children: string}) => <>{children}</>;
const sizesItself = () => typeof CSS !== 'undefined' && CSS.supports('field-sizing', 'content');
const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;

/** The @word or /word that is being typed right before the cursor. A command only starts a message. */
function typing(text: string, at: number): {kind: '@' | '/'; query: string; from: number} | null {
  const found = /(^|\s)([@/])([^\s@]*)$/.exec(text.slice(0, at));
  if (!found) return null;
  const from = found.index + found[1].length, kind = found[2] as '@' | '/';
  return kind === '/' && text.slice(0, from).trim() ? null : {kind, query: found[3].toLowerCase(), from};
}
/** Names that start with what was typed come first, then ones that have it anywhere. */
const matching = (options: readonly PromptOption[], query: string) => options.filter(each => each.name.toLowerCase().includes(query)).sort((a, b) => +b.name.toLowerCase().startsWith(query) - +a.name.toLowerCase().startsWith(query));

function Attached({file, enter, onRemove}: {file: File; enter?: PromptMoments['enter']; onRemove: () => void}) {
  const chip = useRef<HTMLDivElement>(null), [picture, setPicture] = useState('');
  useEffect(() => { if (!file.type.startsWith('image/')) return; const url = URL.createObjectURL(file); setPicture(url); return () => URL.revokeObjectURL(url); }, [file]);
  useBeforePaint(() => { if (chip.current) enter?.(chip.current); }, []);
  return <div ref={chip} className="pb-file" role="listitem">{picture ? <img src={picture} alt=""/> : <i aria-hidden="true">{file.name.includes('.') ? file.name.split('.').pop()!.slice(0, 4) : 'file'}</i>}<span title={file.name}>{file.name}</span><button type="button" aria-label={`Remove ${file.name}`} onClick={onRemove}><Line d="M4.5 4.5l7 7M11.5 4.5l-7 7" size={14}/></button></div>;
}

export function PromptBox({onSend, busy = false, steer = false, onStop, value, onValueChange, quote, onQuoteRemove, placeholder = 'Write a message', models, model, onModelChange, files = false, mentions, commands, disabled = false, autoFocus, label = 'Message', moments = {}, className, style}: PromptBoxProps) {
  const id = useId(), root = useRef<HTMLDivElement>(null), area = useRef<HTMLTextAreaElement>(null), picker = useRef<HTMLInputElement>(null), modelButton = useRef<HTMLButtonElement>(null), gone = useRef<HTMLDivElement>(null), picks = useRef<PromptPick[]>([]);
  const [own, setOwn] = useState(''), text = value ?? own, now = useRef(text); now.current = text;
  const [ownModel, setOwnModel] = useState(models?.[0]?.id), chosen = models?.find(each => each.id === (model ?? ownModel)) ?? models?.[0];
  const [kept, setKept] = useState<File[]>([]), [cursor, setCursor] = useState(0), [shut, setShut] = useState(false), [active, setActive] = useState(0), [picking, setPicking] = useState(false), [below, setBelow] = useState(false), [over, setOver] = useState(false), [leaving, setLeaving] = useState(''), [stood, setStood] = useState(0), [wrong, setWrong] = useState('');
  const write = (next: string) => { if (value === undefined) setOwn(next); onValueChange?.(next); };

  const word = shut || disabled ? null : typing(text, cursor), options = word?.kind === '@' ? mentions : word ? commands : undefined, rows = word && options ? matching(options, word.query) : [], open = !picking && !!word && !!options?.length && (rows.length > 0 || word.query.length < 12), at = Math.min(active, Math.max(0, rows.length - 1)), ready = !disabled && (text.trim().length > 0 || kept.length > 0);
  const Word = moments.word ?? Same, Behind = moments.behind;

  // The box grows with its text, up to ten lines. Newer browsers do it by themselves.
  const fit = () => { const el = area.current; if (!el || sizesItself()) return; el.style.height = '0'; const tall = el.scrollHeight; el.style.height = `${Math.min(tall, 220)}px`; el.style.overflowY = tall > 220 ? 'auto' : 'hidden'; };
  useBeforePaint(fit, [text]);
  // Fewer words fit on a line of a narrower box.
  useEffect(() => { let wide = 0; const watch = new ResizeObserver(([entry]) => { if (entry.contentRect.width !== wide) { wide = entry.contentRect.width; fit(); } }); watch.observe(root.current!); return () => watch.disconnect(); }, []);
  useEffect(() => setActive(0), [word?.kind, word?.query]);
  // Menus open upward, and downward if there is no room above.
  useBeforePaint(() => { if (open || picking) setBelow(root.current!.getBoundingClientRect().top < 300 && innerHeight - root.current!.getBoundingClientRect().bottom > 300); }, [open, picking]);
  useEffect(() => { if (open) document.getElementById(`${id}-${at}`)?.scrollIntoView({block: 'nearest'}); }, [open, at, id]);
  useEffect(() => {
    if (!picking && !open) return;
    const away = (event: Event) => { if (!root.current?.contains(event.target as Node)) { setPicking(false); setShut(true); } };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [picking, open]);
  useEffect(() => { if (picking) root.current?.querySelector<HTMLElement>('.pb-models [aria-checked=true]')?.focus({preventScroll: true}); }, [picking]);
  useBeforePaint(() => { if (!leaving || !gone.current) return; let on = true; void Promise.resolve().then(() => moments.leave!(gone.current!)).catch(() => undefined).then(() => { if (on) setLeaving(''); }); return () => { on = false; }; }, [leaving]);

  const add = (list: ArrayLike<File>) => { const more = Array.from(list); if (more.length && files && !disabled) { setKept(all => [...all, ...more]); area.current?.focus(); } };
  const put = (option: PromptOption) => {
    const name = option.name.replace(/^[@/]/, ''); picks.current.push({kind: word!.kind, id: option.id, name});
    const start = `${text.slice(0, word!.from)}${word!.kind}${name} `, place = start.length;
    write(start + text.slice(cursor)); setCursor(place);
    requestAnimationFrame(() => { area.current?.focus(); area.current?.setSelectionRange(place, place); });
  };
  const send = () => {
    if (!ready || (busy && !steer)) return;
    const said = text, sent = kept, picked = picks.current.filter(({kind, name}, i, all) => said.includes(kind + name) && all.findIndex(each => each.kind === kind && each.id === all[i].id) === i);
    picks.current = [];
    setWrong(''); setShut(true);
    if (moments.leave && said.trim() && !matchMedia('(prefers-reduced-motion: reduce)').matches) { setStood(Math.min(220, area.current?.offsetHeight ?? 0)); setLeaving(said); }
    write(''); setKept([]); setCursor(0);
    area.current?.focus();
    // What couldn't be sent comes back, unless something new is being written.
    Promise.resolve().then(() => onSend({text: said.trim(), files: sent, model: chosen?.id, ...(quote && {quote}), ...(picked.length > 0 && {picked})})).then(() => { if (quote) onQuoteRemove?.(); }).catch(() => { setLeaving(''); setWrong('That didn’t send. Try again.'); if (!now.current) { write(said); picks.current = picked; } setKept(all => [...sent, ...all]); });
  };
  const keys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (open && rows.length) {
      const way = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
      if (way) { event.preventDefault(); setActive((at + way + rows.length) % rows.length); return; }
      if (event.key === 'Tab' || (event.key === 'Enter' && !event.shiftKey)) { event.preventDefault(); put(rows[at]); return; }
    }
    if (event.key === 'Escape' && open) { event.preventDefault(); setShut(true); return; }
    if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); send(); }
  };
  const choose = (option: PromptOption) => { if (model === undefined) setOwnModel(option.id); onModelChange?.(option.id); setPicking(false); area.current?.focus(); };
  const modelKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' || event.key === 'Tab') { if (event.key === 'Escape') event.preventDefault(); setPicking(false); modelButton.current?.focus(); return; }
    const all = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role=menuitemradio]')), here = all.indexOf(document.activeElement as HTMLElement), to = event.key === 'ArrowDown' ? here + 1 : event.key === 'ArrowUp' ? here - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? all.length - 1 : null;
    if (to !== null) { event.preventDefault(); all[(to + all.length) % all.length].focus(); }
  };
  const carries = (event: DragEvent) => !!files && !disabled && event.dataTransfer.types.includes('Files');

  return <div ref={root} className={className ? `pb ${className}` : 'pb'} style={style}>
    <style>{STYLES}</style>
    {open && <div id={`${id}-menu`} role="listbox" aria-label={word!.kind === '@' ? 'Mention' : 'Commands'} className="pb-menu" data-below={below || undefined}>
      {rows.map((option, i) => <button key={option.id} id={`${id}-${i}`} type="button" role="option" aria-selected={i === at} tabIndex={-1} className="pb-row" data-on={i === at || undefined} onPointerDown={event => event.preventDefault()} onPointerMove={() => { if (i !== at) setActive(i); }} onClick={() => put(option)}>{option.icon}<span>{word!.kind === '/' ? `/${option.name.replace(/^\//, '')}` : option.name}</span><small>{option.detail}</small></button>)}
      {!rows.length && <div className="pb-none">Nothing is called “{word!.query}”</div>}
    </div>}
    {picking && models && <div role="menu" aria-label="Model" className="pb-menu pb-models" data-below={below || undefined} onKeyDown={modelKeys}>
      {models.map(option => <button key={option.id} type="button" role="menuitemradio" aria-checked={option.id === chosen?.id} tabIndex={-1} className="pb-row" onPointerMove={event => event.currentTarget.focus({preventScroll: true})} onClick={() => choose(option)}>{option.icon}<span>{option.name}</span><small>{option.detail}</small>{option.id === chosen?.id && <Line d="M3.5 8.5l3 3 6-7"/>}</button>)}
    </div>}
    <div className="pb-box" data-over={over || undefined} data-off={disabled || undefined} onDragOver={event => { if (carries(event)) { event.preventDefault(); setOver(true); } }} onDragLeave={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false); }} onDrop={event => { if (!carries(event)) return; event.preventDefault(); setOver(false); add(event.dataTransfer.files); }}>
      {Behind && <Behind text={text} busy={busy} over={over} model={chosen}/>}
      {quote && <div className="pb-quote" role="note" aria-label="About"><span>{quote}</span>{onQuoteRemove && <button type="button" aria-label="Remove the quote" onClick={() => { onQuoteRemove(); area.current?.focus(); }}><Line d="M4.5 4.5l7 7M11.5 4.5l-7 7" size={14}/></button>}</div>}
      {kept.length > 0 && <div className="pb-files" role="list" aria-label="Attached files">{kept.map((file, i) => <Attached key={`${file.name} ${file.size} ${file.lastModified} ${i}`} file={file} enter={moments.enter} onRemove={() => { setKept(all => all.filter(each => each !== file)); area.current?.focus(); }}/>)}</div>}
      <div className="pb-text" onClick={() => area.current?.focus()}>
        <textarea ref={area} rows={1} style={leaving ? {minHeight: stood, transition: 'none'} : undefined} value={text} disabled={disabled} autoFocus={autoFocus} placeholder={leaving ? '' : placeholder} aria-label={label} role={mentions || commands ? 'combobox' : undefined} aria-autocomplete={mentions || commands ? 'list' : undefined} aria-expanded={mentions || commands ? open : undefined} aria-controls={open ? `${id}-menu` : undefined} aria-activedescendant={open && rows.length ? `${id}-${at}` : undefined}
          onChange={event => { write(event.target.value); setCursor(event.target.selectionStart); setShut(false); setPicking(false); setWrong(''); }} onFocus={() => setPicking(false)} onSelect={event => setCursor(event.currentTarget.selectionStart)} onKeyDown={keys} onPaste={event => { if (files && event.clipboardData.files.length) { event.preventDefault(); add(event.clipboardData.files); } }}/>
        {leaving && <div ref={gone} className="pb-gone" aria-hidden="true">{leaving}</div>}
      </div>
      <div className="pb-bar">
        {files && <><button type="button" className="pb-tool" aria-label="Attach files" disabled={disabled} onClick={() => picker.current?.click()}><Line d="M8 3v10M3 8h10"/></button><input ref={picker} type="file" multiple hidden accept={typeof files === 'string' ? files : undefined} onChange={event => { add(event.target.files ?? []); event.target.value = ''; }}/></>}
        {chosen && (models!.length > 1 ? <button ref={modelButton} type="button" className="pb-model" aria-haspopup="menu" aria-expanded={picking} aria-label={`Model: ${chosen.name}`} disabled={disabled} onClick={() => { setShut(true); setPicking(!picking); }}><Word>{chosen.name}</Word><Line d="M4.5 6.5L8 10l3.5-3.5" size={13}/></button> : <span className="pb-model">{chosen.name}</span>)}
        {busy && onStop && !(steer && ready) ? <button key="go" type="button" className="pb-send" data-busy="" aria-label="Stop" onClick={onStop}><i/><span className="pb-stop">{moments.ring ?? <span className="pb-ring"/>}<b/></span></button>
          : <button key="go" type="button" className="pb-send" aria-label="Send" disabled={!ready || (busy && !steer)} onClick={send}><i/><Line d="M8 12.75v-9.5M3.75 7.25L8 3l4.25 4.25" weight={2}/></button>}
      </div>
    </div>
    {wrong && <div role="alert" className="pb-wrong">{wrong}</div>}
  </div>;
}
