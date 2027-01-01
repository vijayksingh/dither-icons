'use client';
import {createContext, memo, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type ReactNode} from 'react';

/* ─────────────────────────────────────────────────────────
 * STREAMING REPLY: what a model answers, while it is being written.
 *
 * Give it the text so far. It waits, writes at an even pace however unevenly
 * the text comes in, and then offers copy, rate, try again, the sources and
 * what to ask next. Each part appears only when it is given.
 *
 * Ported from Streaming Text in Beautiful UI (https://www.beautifului.dev).
 * MIT License, Copyright (c) 2026 Shane Levine. The full notice is in
 * docs/licenses/beautiful-ui.txt.
 *
 * Needs only React. Spec: docs/components/streaming-reply.md
 * ───────────────────────────────────────────────────────── */

export interface ReplySource {
  title: string;
  href: string;
  /** Shown where the text cites it, such as the name of the site. The title if left out. */
  name?: string;
}
/** Something someone said while the answer was being written. */
export interface ReplyNote {
  id: string;
  text: string;
  /** The model has read it. */
  read?: boolean;
}
/** Whether someone or something has looked at the work. */
export interface ReplyCheck {
  state: 'none' | 'running' | 'passed' | 'failed';
  /** In a few words: '29 tests passed'. */
  label?: string;
}
/** What is going on, for a look that draws behind the text. */
export interface ReplyScene {
  phase: 'waiting' | 'writing' | 'done';
  /** The text that can be seen by now. */
  shown: string;
  status?: string;
  /** Something went wrong. */
  failed?: boolean;
  /** It has stopped, and can go on. */
  ready?: boolean;
  notes?: readonly ReplyNote[];
  check?: ReplyCheck['state'];
  stopped?: boolean;
}
/** The small moments that another look can draw in its own way. */
export interface ReplyMoments {
  /** Drawn inside the reply, behind its text. */
  behind?: ComponentType<ReplyScene>;
  /** Draws words that change, such as the status. */
  word?: ComponentType<{children: string}>;
  /** The text goes away, because it was undone. */
  leave?: (body: HTMLElement) => Promise<unknown>;
  /** A whole text is there at once, where there was none, because it was brought back. */
  arrive?: (body: HTMLElement) => void;
  /** Something arrives after the last word, such as the buttons. */
  enter?: (element: HTMLElement) => void;
}
export interface StreamingReplyProps {
  /** The whole text so far, in Markdown. Add to it as more comes in. */
  text: string;
  /** What comes before the text, such as the tool calls. */
  children?: ReactNode;
  /** More is coming. */
  streaming?: boolean;
  /** What it is doing before the next words, such as "Reading 2 pages". */
  status?: string;
  /** Someone stopped it. */
  stopped?: boolean;
  /** What went wrong. The text that did arrive stays. */
  error?: string;
  /** What [1] and [2] in the text stand for, in order. */
  sources?: readonly ReplySource[];
  /** What could be asked next. */
  suggestions?: readonly string[];
  onSuggest?: (text: string) => void;
  onRetry?: () => void;
  /** There is more to do. Shows Go on when the answer has stopped. */
  onContinue?: () => void;
  /** Takes the answer back, with what it changed. The text goes first, and then this is called. If its promise fails, the text comes back. */
  onUndo?: () => void | Promise<unknown>;
  /** Says whether the work was checked, once the answer is done. */
  check?: ReplyCheck;
  /** Offers to check it, or to check again. */
  onCheck?: () => void;
  /** What someone said meanwhile. A note says whether it has been read. */
  notes?: readonly ReplyNote[];
  /** The rating, if you keep it yourself. */
  rating?: 'good' | 'bad' | null;
  /** Gets null when a rating is taken back. */
  onRate?: (rating: 'good' | 'bad' | null) => void;
  copy?: boolean;
  /** Draws the text with your own Markdown component. */
  render?: (text: string) => ReactNode;
  moments?: ReplyMoments;
  className?: string;
  style?: CSSProperties;
}

const STYLES = `
.rp{--rp-line:color-mix(in oklab,currentColor 13%,transparent);--rp-fill:color-mix(in oklab,currentColor 6%,transparent);--rp-quiet:color-mix(in oklab,currentColor 62%,transparent);--rp-ease:cubic-bezier(.23,1,.32,1);position:relative;width:100%;min-width:0;font-size:15px;line-height:26px;text-align:left}
.rp *{box-sizing:border-box}
.rp button{margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.rp :is(button,a,pre):focus-visible{outline:2px solid color-mix(in oklab,currentColor 70%,transparent);outline-offset:1px}
.rp-lead,.rp-body,.rp-foot,.rp-status{position:relative}
.rp-lead+.rp-body:not(:empty),.rp-lead~.rp-status{margin-top:12px}
.rp-body{overflow-wrap:anywhere}
.rp-body :is(p,ul,ol,pre,blockquote,h3,h4,table,hr){margin:0}
.rp .rp-body>*+*,.rp .rp-body blockquote>*+*{margin-top:14px}
.rp-body p{white-space:pre-line}
.rp-body :is(h3,h4){font-size:1.08em;font-weight:600;line-height:26px}
.rp .rp-body>*+:is(h3,h4){margin-top:22px}
.rp .rp-body>:is(h3,h4)+*{margin-top:6px}
.rp-body strong{font-weight:600}
.rp-body a{color:inherit;text-decoration:underline;text-decoration-color:color-mix(in oklab,currentColor 36%,transparent);text-underline-offset:3px}
.rp-body :is(ul,ol){padding:0 0 0 22px}
.rp-body ul{list-style:disc}
.rp-body ol{list-style:decimal}
.rp-body li{padding-left:4px}
.rp-body li::marker{color:var(--rp-quiet)}
.rp .rp-body li+li,.rp .rp-body li>*+*{margin-top:5px}
.rp-body blockquote{padding-left:14px;border-left:2px solid var(--rp-line);color:var(--rp-quiet)}
.rp-body hr{height:1px;border:0;background:var(--rp-line)}
.rp-body code{padding:2px 5px;border-radius:5px;background:var(--rp-fill);font:.88em/1.5 ui-monospace,SFMono-Regular,Menlo,monospace}
.rp-code{position:relative;border-radius:12px;background:var(--rp-fill)}
.rp-code pre{min-height:49px;overflow-x:auto;padding:14px 56px 14px 16px;border-radius:12px;scrollbar-width:thin}
.rp-code pre code{padding:0;background:none;font-size:13px;line-height:21px;white-space:pre;overflow-wrap:normal}
.rp-code::after{content:'';position:absolute;top:0;right:0;width:76px;height:49px;border-radius:0 12px 12px 0;background:linear-gradient(90deg,transparent,color-mix(in oklab,currentColor 6%,var(--popover,Canvas)) 34%);pointer-events:none}
.rp .rp-code .rp-tool{z-index:1;position:absolute;top:7px;right:7px;background:color-mix(in oklab,currentColor 9%,var(--popover,Canvas))}
.rp-table{overflow-x:auto}
.rp-body table{border-collapse:collapse;font-size:14px;line-height:22px}
.rp-body :is(th,td){padding:7px 22px 7px 0;border-bottom:1px solid var(--rp-line);text-align:left;vertical-align:top;overflow-wrap:normal}
.rp-body th{font-weight:600}
.rp-body .rp-cite{display:inline-block;max-width:18ch;margin:0 2px;padding:0 6px;overflow:hidden;border-radius:6px;background:var(--rp-fill);color:var(--rp-quiet);font-size:12px;line-height:19px;text-decoration:none;text-overflow:ellipsis;white-space:nowrap;vertical-align:-4px;transition:background-color 150ms ease,color 150ms ease}
.rp-status{width:fit-content;color:var(--rp-quiet)}
.rp-body:not(:empty)+.rp-status{margin-top:10px}
.rp[data-bare] .rp-status{animation:rp-breathe 1.6s ease-in-out infinite}
.rp[data-bare] .rp-body[data-writing]>:is(p,h3,h4):last-child::after,.rp[data-bare] .rp-body[data-writing]>:is(ul,ol):last-child>li:last-child::after,.rp[data-bare] .rp-body[data-writing]>.rp-code:last-child code::after{content:'';display:inline-block;width:2px;height:1.05em;margin-left:3px;border-radius:1px;background:currentColor;vertical-align:-.16em}
.rp-foot{min-height:42px;padding-top:8px}
.rp-foot[data-none]{min-height:0;padding:0}
.rp-acts{display:flex;flex-wrap:wrap;align-items:center;gap:2px;margin-left:-8px}
.rp .rp-tool{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:9px;color:var(--rp-quiet);transition:background-color 150ms ease,color 150ms ease,transform 150ms var(--rp-ease)}
.rp .rp-tool[aria-pressed=true]{color:inherit}
.rp-tool[aria-pressed=true] svg{fill:color-mix(in oklab,currentColor 22%,transparent)}
.rp-tool:active{transform:scale(.95)}
.rp .rp-from{display:flex;align-items:center;gap:5px;height:32px;padding:0 9px;border-radius:9px;color:var(--rp-quiet);font-size:13px;font-weight:500;transition:background-color 150ms ease,color 150ms ease}
.rp-from svg{transition:transform 180ms var(--rp-ease)}
.rp-from[aria-expanded=true] svg{transform:rotate(180deg)}
.rp .rp-more{height:32px;margin:0 6px 0 8px;padding:0 13px;border:1px solid var(--rp-line);border-radius:10px;font-size:13.5px;font-weight:500;transition:background-color 150ms ease}
.rp-orb{display:none}
.rp-check{display:flex;align-items:center;gap:5px;padding:0 4px 0 10px;color:var(--rp-quiet);font-size:13px;line-height:32px}
.rp-check[data-state=failed]{color:#e5484d}
.rp[data-leaving] .rp-foot{opacity:0;pointer-events:none;transition:opacity 160ms ease}
::highlight(rp-cited){background-color:color-mix(in oklab,var(--rp-ink,currentColor) 17%,transparent)}
.rp-cited:hover .rp-cite{background:var(--rp-line);color:inherit}
.rp-notes{position:relative;display:grid;gap:6px;margin:16px 0 0;padding:0;list-style:none;font-size:14px;line-height:22px}
.rp-notes li{display:flex;align-items:center;gap:9px;min-width:0;animation:rp-in 260ms var(--rp-ease)}
.rp-notes span{min-width:0;overflow-wrap:anywhere}
.rp-notes [data-read] span,.rp-notes small{color:var(--rp-quiet)}
.rp-notes small{flex:none;font-size:12.5px}
.rp-bead{display:grid;place-items:center;flex:none;width:12px;height:12px;color:var(--rp-quiet)}
.rp-bead:empty::before{content:'';width:7px;height:7px;border:1.5px solid currentColor;border-radius:50%}
.rp-note{padding:0 8px;color:var(--rp-quiet);font-size:13px;line-height:32px}
.rp-sources{margin:4px 0 0;padding:0;list-style:none;animation:rp-in 200ms var(--rp-ease)}
.rp-sources a{display:flex;gap:10px;align-items:baseline;min-height:36px;padding:6px 0;color:inherit;font-size:13.5px;line-height:24px;text-decoration:none}
.rp-sources a>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rp-sources small{flex:none;min-width:1ch;color:var(--rp-quiet);font-size:12px;font-variant-numeric:tabular-nums}
.rp-sources small:last-child{margin-left:auto}
.rp-asks{margin-top:12px;border-top:1px solid var(--rp-line)}
.rp .rp-ask{display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:9px 2px;border-bottom:1px solid var(--rp-line);font-size:14px;line-height:22px;text-align:left}
.rp-ask svg{flex:none;margin-left:auto;color:var(--rp-quiet);transition:transform 180ms var(--rp-ease)}
.rp-wrong{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;color:#e5484d;font-size:14px}
.rp .rp-wrong button{min-height:32px;color:CanvasText;color:var(--foreground,inherit);font-weight:500;text-decoration:underline;text-underline-offset:3px}
@media (hover:hover) and (pointer:fine){.rp .rp-more:hover{background:var(--rp-fill)}.rp .rp-tool:hover,.rp .rp-from:hover,.rp-body .rp-cite:hover{background:var(--rp-line);color:inherit}.rp-sources a:hover>span{text-decoration:underline;text-underline-offset:3px}.rp-ask:hover svg{transform:translateX(3px)}}
@media (pointer:coarse){.rp .rp-tool{width:40px;height:40px}.rp .rp-more{height:40px}.rp .rp-from{height:40px}.rp-sources a{min-height:44px;padding:10px 0}.rp-foot{min-height:50px}.rp-foot[data-none]{min-height:0}}
@media (prefers-reduced-motion:reduce){.rp *{transition-duration:0s!important;animation:none!important}}
@keyframes rp-breathe{50%{opacity:.45}}
@keyframes rp-in{from{opacity:0;transform:translateY(-4px)}}
`;

const Line = ({d, size = 16, weight = 1.6}: {d: string; size?: number; weight?: number}) => <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={weight} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
const COPY = 'M5.5 7A1.5 1.5 0 017 5.5h5A1.5 1.5 0 0113.5 7v5a1.5 1.5 0 01-1.5 1.5H7A1.5 1.5 0 015.5 12zM10.5 5.5V4A1.5 1.5 0 009 2.5H4A1.5 1.5 0 002.5 4v5A1.5 1.5 0 004 10.5h1.5', CHECK = 'M3.5 8.5l3 3 6-7', CROSS = 'M4.5 4.5l7 7M11.5 4.5l-7 7', DOWN = 'M4.5 6.5L8 10l3.5-3.5', GO = 'M3.5 8h9M8.5 4l4 4-4 4', BACK = 'M5.5 3L2.5 6l3 3M2.5 6H10a3.5 3.5 0 010 7H6', AGAIN = 'M13 8a5 5 0 11-1.5-3.55M13 2.5v3h-3';
const UP = 'M5 7.2v6M5 7.2L7.6 2.4c.9 0 1.6.7 1.6 1.6v2.4h3a1.3 1.3 0 011.27 1.6l-1.03 4.2a1.3 1.3 0 01-1.27 1H3.8a1.3 1.3 0 01-1.3-1.3V8.5a1.3 1.3 0 011.3-1.3z';
const Same = ({children}: {children: string}) => <>{children}</>;
const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── An even pace ─────────────────────────────────────── */

const WORD = /\s*\S{1,24}/y;
/**
 * How much of the text to show. Text comes in uneven pieces, and this lets it
 * out a word at a time. The further it is behind, the faster it goes, so it is
 * never more than about half a second late.
 */
function useSteady(text: string, streaming: boolean): number {
  const [shown, setShown] = useState(streaming ? 0 : text.length), at = useRef(shown), live = useRef({text, streaming}), frame = useRef(0);
  useBeforePaint(() => {
    const before = live.current; live.current = {text, streaming};
    // Another answer in the place of this one starts from its first word.
    if (!text.startsWith(before.text.slice(0, at.current))) at.current = 0;
    if ((!streaming && !before.streaming && !frame.current) || still()) at.current = text.length;
    setShown(at.current);
    if (frame.current || at.current >= text.length) return;
    let last = performance.now(), due = 0;
    const step = (now: number) => {
      const {text, streaming} = live.current, left = text.length - at.current, dt = (now - last) / 1000; last = now;
      // Someone who was in another tab isn't made to watch what they missed.
      if (dt > 1) at.current = text.length;
      due += dt * Math.max(streaming ? 60 : 200, left / (streaming ? 0.55 : 0.25));
      while (at.current < text.length) { WORD.lastIndex = at.current; const size = WORD.exec(text)?.[0].length ?? text.length - at.current; if (due < size) break; due -= size; at.current += size; }
      setShown(at.current);
      frame.current = at.current < text.length ? requestAnimationFrame(step) : 0;
    };
    frame.current = requestAnimationFrame(step);
  }, [text, streaming]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); frame.current = 0; }, []);
  // A text that nobody is writing is there at once.
  return !streaming && !live.current.streaming && !frame.current ? text.length : Math.min(shown, text.length);
}

/* ── Markdown ─────────────────────────────────────────── */

const FENCE = /^ {0,3}(`{3,}|~{3,})\s*([^\s`]*)/, ITEM = /^( *)([-*+]|\d{1,9}[.)]) +/, HEAD = /^#{1,6} +/, RULE = /^ {0,3}([-*_])( *\1){2,} *$/, QUOTE = /^ {0,3}> ?/, SPLIT = /^[\s:|-]*-[\s:|-]*$/;
type Kind = 'code' | 'head' | 'rule' | 'quote' | 'list' | 'table' | 'text';
const kindOf = (line: string, next = ''): Kind => FENCE.test(line) ? 'code' : HEAD.test(line) ? 'head' : RULE.test(line) ? 'rule' : QUOTE.test(line) ? 'quote' : ITEM.test(line) ? 'list' : line.includes('|') && next.includes('|') && SPLIT.test(next) ? 'table' : 'text';
/** The parts of a text: a paragraph, a list, a piece of code. */
function split(text: string): {kind: Kind; raw: string}[] {
  const lines = text.split('\n'), parts: {kind: Kind; raw: string}[] = [], blank = (line = '') => !line.trim(), inside = (line = '') => ITEM.test(line) || /^ {2,}\S/.test(line);
  for (let i = 0; i < lines.length;) {
    if (blank(lines[i])) { i++; continue; }
    const from = i, kind = kindOf(lines[i], lines[i + 1]); i++;
    if (kind === 'code') { const mark = FENCE.exec(lines[from])![1]; while (i < lines.length && !(lines[i].trim().startsWith(mark) && !/[^`~]/.test(lines[i].trim()))) i++; i++; }
    if (kind === 'quote') while (i < lines.length && QUOTE.test(lines[i])) i++;
    if (kind === 'table') while (i < lines.length && lines[i].includes('|')) i++;
    if (kind === 'list') while (i < lines.length && (inside(lines[i]) || (blank(lines[i]) ? inside(lines[i + 1]) : !blank(lines[i - 1]) && kindOf(lines[i]) === 'text'))) i++;
    if (kind === 'text') while (i < lines.length && !blank(lines[i]) && kindOf(lines[i], lines[i + 1]) === 'text') i++;
    parts.push({kind, raw: lines.slice(from, i).join('\n')});
  }
  return parts;
}
/** Marks that are only half written yet are closed or held back, so nobody sees them. */
function closed(text: string): string {
  const parts = split(text), last = parts[parts.length - 1];
  if (!last || last.kind === 'code') return text;
  const lines = text.split('\n'), end = lines.length - 1, row = lines[end];
  if (/^\s*([-*+]|\d{1,9}[.)]|#{1,6}|>|[`~]{1,2}|\*\*)\s*$/.test(row) || (/^\s*\|/.test(row) && last.kind !== 'table')) return lines.slice(0, end).join('\n');
  let tail = last.raw;
  const start = text.lastIndexOf(tail), count = (mark: RegExp) => tail.match(mark)?.length ?? 0;
  if (count(/`/g) % 2) tail = tail.endsWith('`') ? tail.slice(0, -1) : `${tail}\``;
  else {
    tail = tail.replace(/!?\[([^\]]*)(\](\([^)]*)?)?$/, (all, label: string, more?: string) => more === ']' || /^\d*$/.test(label) ? more ? all : '' : label);
    if (count(/\*\*/g) % 2) tail = tail.endsWith('**') ? tail.slice(0, -2) : `${tail.replace(/\*$/, '')}**`;
  }
  return text.slice(0, start) + tail;
}

const Sources = createContext<readonly ReplySource[]>([]);
/** Links that a model writes can only open pages and mail. */
const safe = (href: string) => /^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(href) ? href : undefined;
const Out = ({href, children, ...rest}: {href: string; children: ReactNode; className?: string; title?: string}) => <a href={href} {...(/^https?:/i.test(href) ? {target: '_blank', rel: 'noopener noreferrer'} : {})} {...rest}>{children}</a>;
function Cite({number}: {number: number}) {
  const source = useContext(Sources)[number - 1], href = source && safe(source.href);
  return href ? <span className="rp-cited" data-cite={number}><Out href={href} className="rp-cite" title={source.title}>{source.name ?? source.title}</Out></span> : <>{`[${number}]`}</>;
}
const INLINE = /\\([\\`*_[\]()#+.!|~>-])|(`+)([\s\S]*?[^`])\2(?!`)|\*\*([\s\S]+?)\*\*(?!\*)|~~([\s\S]+?)~~|([*_])(?![\s*_])([^*_\n]*?[^\s*_])\6(?!\w)|!?\[([^\]]+)\]\(\s*<?([^\s)>]+)>?[^)]*\)|\[(\d{1,3})\]|(https?:\/\/[^\s<>()*`]*[^\s<>()*`.,;:!?'"])/g;
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []; let at = 0;
  for (const found of Array.from(text.matchAll(INLINE))) {
    const [all, mark, , code, bold, gone, , slant, label, href, cite, bare] = found, place = found.index!;
    // A star or a line inside a word, as in some_name, is part of the word.
    if (slant && /\w/.test(text[place - 1] ?? '')) continue;
    if (place > at) out.push(text.slice(at, place));
    at = place + all.length;
    out.push(mark ? mark : code ? <code key={place}>{code.trim() || code}</code> : bold ? <strong key={place}>{inline(bold)}</strong> : gone ? <s key={place}>{inline(gone)}</s> : slant ? <em key={place}>{inline(slant)}</em> : cite ? <Cite key={place} number={+cite}/> : label ? safe(href) ? <Out key={place} href={href}>{inline(label)}</Out> : label : <Out key={place} href={bare}>{bare}</Out>);
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}
const cells = (line: string) => line.trim().replace(/\\\|/g, '\u0000').replace(/^\||\|$/g, '').split('|').map(cell => cell.replace(/\u0000/g, '|').trim());

/** One part of the text. Only the last one changes while an answer is written, so only that one is drawn again. */
const Part = memo(function Part({kind, raw}: {kind: Kind; raw: string}) {
  const lines = raw.split('\n');
  if (kind === 'rule') return <hr/>;
  if (kind === 'head') { const text = inline(raw.replace(HEAD, '').replace(/ +#+ *$/, '')); return raw.startsWith('###') ? <h4>{text}</h4> : <h3>{text}</h3>; }
  if (kind === 'quote') return <blockquote><Parts text={lines.map(line => line.replace(QUOTE, '')).join('\n')}/></blockquote>;
  if (kind === 'code') {
    const mark = FENCE.exec(lines[0])!, ended = lines.length > 1 && lines[lines.length - 1].trim().startsWith(mark[1]), code = lines.slice(1, ended ? -1 : undefined).join('\n');
    return <div className="rp-code"><pre tabIndex={0} aria-label={mark[2] ? `Code, ${mark[2]}` : 'Code'}><code>{code}</code></pre><Copy text={code} label="Copy the code"/></div>;
  }
  if (kind === 'table') return <div className="rp-table"><table><thead><tr>{cells(lines[0]).map((cell, i) => <th key={i}>{inline(cell)}</th>)}</tr></thead><tbody>{lines.slice(2).map((line, y) => <tr key={y}>{cells(line).map((cell, i) => <td key={i}>{inline(cell)}</td>)}</tr>)}</tbody></table></div>;
  if (kind === 'list') {
    const [, indent, first] = ITEM.exec(lines[0])!, items: string[][] = [];
    for (const line of lines) { const item = ITEM.exec(line); if (item && item[1].length <= indent.length + 1) items.push([line.slice(item[0].length)]); else items[items.length - 1].push(line.replace(/^ {1,4}/, '')); }
    const rows = items.map((item, i) => { const parts = split(item.join('\n')); return <li key={i}>{parts.map((part, at) => part.kind === 'text' ? <span key={at} style={at ? {display: 'block'} : undefined}>{inline(part.raw)}</span> : <Part key={at} {...part}/>)}</li>; });
    return /\d/.test(first) ? <ol start={parseInt(first, 10)}>{rows}</ol> : <ul>{rows}</ul>;
  }
  return <p>{inline(raw)}</p>;
});
const Parts = ({text}: {text: string}) => <>{split(text).map((part, i) => <Part key={i} {...part}/>)}</>;

/* ── Where it came from ───────────────────────────────── */

type Ranges = {add(range: Range): unknown; clear(): void};
let light: Ranges | null | undefined;
/** Marks the sentences that end in a citation of this source, and takes the marks off without one. */
function cited(root: HTMLElement | null, number?: string) {
  if (light === undefined) { const all = (CSS as unknown as {highlights?: {set(name: string, to: Ranges): unknown}}).highlights, Kind = (window as unknown as {Highlight?: new () => Ranges}).Highlight; light = all && Kind ? new Kind() : null; if (light) all!.set('rp-cited', light); }
  light?.clear(); if (!root || !number || !light) return;
  for (const chip of Array.from(root.querySelectorAll('.rp-body .rp-cited'))) {
    if ((chip as HTMLElement).dataset.cite !== number) continue;
    const block = chip.closest('p,li,td,h3,h4,blockquote'); if (!block) continue;
    const range = document.createRange(); range.setStart(block, 0); range.setEndBefore(chip);
    // From the end of the sentence before it, or of the citation before it.
    const text = range.toString(), before = Math.max(0, ...Array.from(text.trimEnd().slice(0, -1).matchAll(/[.!?]\s+/g), found => found.index! + found[0].length)), walk = document.createTreeWalker(block, NodeFilter.SHOW_TEXT); let at = 0;
    for (let node = walk.nextNode() as Text | null; node; node = walk.nextNode() as Text | null) { if (at + node.length > before) { range.setStart(node, before - at); break; } at += node.length; }
    light.add(range);
  }
}

/* ── The reply ────────────────────────────────────────── */

function Copy({text, label}: {text: string; label: string}) {
  const [state, setState] = useState<'' | 'done' | 'failed'>(''), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('done'); } catch { setState('failed'); }
    clearTimeout(timer.current); timer.current = setTimeout(() => setState(''), 1600);
  };
  const says = state === 'done' ? 'Copied' : state ? 'Couldn’t copy. Select the text instead' : label;
  return <button type="button" className="rp-tool" aria-label={says} title={says} onClick={copy}><Line key={state} d={state === 'done' ? CHECK : state ? CROSS : COPY}/></button>;
}

export function StreamingReply({text, children, streaming = false, status, stopped = false, error, sources, suggestions, onSuggest, onRetry, onContinue, onUndo, check, onCheck, notes, rating, onRate, copy = true, render, moments = {}, className, style}: StreamingReplyProps) {
  const id = useId(), foot = useRef<HTMLDivElement>(null), count = useSteady(text, streaming), writing = streaming || count < text.length;
  const [open, setOpen] = useState(false), [own, setRated] = useState<'good' | 'bad' | null>(null), rated = rating === undefined ? own : rating, [stuck, setStuck] = useState(false), wrote = useRef(writing), root = useRef<HTMLDivElement>(null), [leaving, setLeaving] = useState(false);
  const raw = text.slice(0, count), cut = writing || stopped || !!error, shown = useMemo(() => cut ? closed(raw) : raw, [raw, cut]), empty = !shown.trim(), phase = !writing ? 'done' : empty ? 'waiting' : 'writing';
  // Words that are still on their way out come before what happens next.
  const doing = writing && (empty || (streaming && count >= text.length)) ? status ?? (empty && !children ? 'Thinking' : undefined) : undefined;
  const Behind = moments.behind, Word = moments.word ?? Same, done = phase === 'done', go = done && !error ? onContinue : undefined, has = !empty || !!children, acts = !!go || (has && (onRetry || check)) || (!empty && (copy || onRate || onUndo || sources?.length)), asks = done && !error && onSuggest && suggestions?.length ? suggestions : undefined;
  useBeforePaint(() => { if (done && wrote.current) for (const each of Array.from(foot.current?.children ?? [])) moments.enter?.(each as HTMLElement); wrote.current = !done; }, [done]);
  useEffect(() => { if (writing) { setRated(null); setOpen(false); } }, [writing]);
  const before = useRef({done, empty});
  useBeforePaint(() => { const body = root.current?.querySelector<HTMLElement>('.rp-body'); if (body && done && !empty && before.current.done && before.current.empty) moments.arrive?.(body); before.current = {done, empty}; }, [done, empty]);
  const rate = (to: 'good' | 'bad') => { const next = rated === to ? null : to; setRated(next); onRate?.(next); };

  const undo = () => {
    const body = root.current?.querySelector<HTMLElement>('.rp-body'); if (!body || leaving) return;
    setLeaving(true); setStuck(false); void Promise.resolve(moments.leave?.(body)).catch(() => undefined).then(() => onUndo!()).catch(() => setStuck(true)).then(() => { requestAnimationFrame(() => { setLeaving(false); body.style.visibility = ''; }); });
  };
  // Pointing at a source shows the sentences that came from it.
  const point = (event: {target: EventTarget}) => cited(root.current, (event.target as Element).closest?.<HTMLElement>('[data-cite]')?.dataset.cite);

  return <Sources.Provider value={sources ?? NONE}><div className={className ? `rp ${className}` : 'rp'} ref={root} style={style} data-bare={Behind ? undefined : ''} data-leaving={leaving || undefined} aria-busy={writing} {...(sources?.length && {onPointerOver: point, onPointerLeave: () => cited(root.current), onFocus: point, onBlur: () => cited(root.current)})}>
    <style>{STYLES}</style>
    {Behind && <Behind stopped={stopped} phase={phase} shown={shown} status={doing} failed={done && !!error} ready={!!go} notes={notes} check={done && !error && !stopped && has ? check?.state : undefined}/>}
    {/* The shape is a button too. The one in words is for everyone else. */}
    {Behind && go && <button type="button" className="rp-orb" tabIndex={-1} aria-hidden="true" title="Go on" onClick={go}/>}
    {children && <div className="rp-lead">{children}</div>}
    <div className="rp-body" data-writing={(phase === 'writing' && !doing) || undefined}>{empty ? null : render ? render(shown) : <Parts text={shown}/>}</div>
    {doing && <div className="rp-status" role="status"><Word>{doing}</Word></div>}
    {!!notes?.length && <ul className="rp-notes" aria-label="What you said meanwhile">{notes.map(note => <li key={note.id} data-note={note.id} data-read={note.read || undefined}><i className="rp-bead">{note.read && <Line d={CHECK} size={12}/>}</i><span>{note.text}</span><small role="status">{note.read ? 'Read' : 'Not read yet'}</small></li>)}</ul>}
    {/* Room for the buttons is kept from the start, so nothing below moves when they come. */}
    <div ref={foot} className="rp-foot" data-none={(done && !acts && !error && !stopped) || undefined}>
      {done && error && <div className="rp-wrong" role="alert"><span>{error}</span>{onRetry && <button type="button" onClick={onRetry}>Try again</button>}</div>}
      {done && !error && (acts || stopped) && <div className="rp-acts">
        {go && <button type="button" className="rp-more" onClick={go}>Go on</button>}
        {!empty && copy && <Copy text={text} label="Copy"/>}
        {!empty && onRate && <><button type="button" className="rp-tool" aria-label="Good answer" title="Good answer" aria-pressed={rated === 'good'} onClick={() => rate('good')}><Line d={UP}/></button><button type="button" className="rp-tool" aria-label="Bad answer" title="Bad answer" aria-pressed={rated === 'bad'} onClick={() => rate('bad')}><span style={{display: 'grid', transform: 'rotate(180deg)'}}><Line d={UP}/></span></button></>}
        {onRetry && <button type="button" className="rp-tool" aria-label="Try again" title="Try again" onClick={onRetry}><Line d={AGAIN}/></button>}
        {!empty && onUndo && <button type="button" className="rp-tool" aria-label="Undo" title="Undo" onClick={undo}><Line d={BACK}/></button>}
        {!empty && !!sources?.length && <button type="button" className="rp-from" aria-expanded={open} aria-controls={open ? `${id}-from` : undefined} onClick={() => setOpen(!open)}>{sources.length} {sources.length === 1 ? 'source' : 'sources'}<Line d={DOWN} size={13}/></button>}
        {stopped && <span className="rp-note">Stopped</span>}
        {stuck && <span className="rp-check" data-state="failed" role="alert">That didn’t undo. Try again.</span>}
        {has && check && !stopped && <span className="rp-check" data-state={check.state} role="status">{check.state === 'passed' ? <Line d={CHECK} size={14}/> : null}{check.label ?? {none: 'Not checked', running: 'Checking', passed: 'Checked', failed: 'The check failed'}[check.state]}</span>}
        {has && check && !stopped && onCheck && (check.state === 'none' || check.state === 'failed') && <button type="button" className="rp-more" onClick={onCheck}>{check.state === 'none' ? 'Check it' : 'Check again'}</button>}
      </div>}
      {done && open && !!sources?.length && <ol id={`${id}-from`} className="rp-sources">{sources.map((source, i) => <li key={i} data-cite={i + 1}><Out href={safe(source.href) ?? '#'}><small>{i + 1}</small><span>{source.title}</span>{source.name && <small>{source.name}</small>}</Out></li>)}</ol>}
      {asks && <div className="rp-asks" role="group" aria-label="Ask next">{asks.map(each => <button key={each} type="button" className="rp-ask" onClick={() => onSuggest!(each)}><span>{each}</span><Line d={GO} size={15}/></button>)}</div>}
    </div>
  </div></Sources.Provider>;
}
const NONE: readonly ReplySource[] = [];
