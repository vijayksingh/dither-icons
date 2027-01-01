'use client';
import {Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type ReactNode} from 'react';

/* ─────────────────────────────────────────────────────────
 * CODE DIFF: what an edit changes in a file, and yes or no.
 *
 * Give it the text before and after. It finds the lines that changed, folds
 * the ones that didn't, and marks the part of a line that is different. When
 * the edit is applied the old lines leave and the new ones are the file.
 *
 * Needs only React. Spec: docs/components/code-diff.md
 * ───────────────────────────────────────────────────────── */

export type DiffState = 'proposed' | 'applied' | 'rejected';
export interface DiffScene {
  kind: 'add' | 'del';
  state: DiffState;
}
export interface DiffMoments {
  /** Drawn behind the lines that were added, or taken out, in one piece. */
  behind?: ComponentType<DiffScene>;
  /** These lines leave. */
  leave?: (lines: HTMLElement) => void;
}
export interface CodeDiffProps {
  /** The name of the file. */
  file: string;
  before: string;
  after: string;
  state?: DiffState;
  onApply?: () => void;
  onReject?: () => void;
  /** Goes back to where it was only proposed. */
  onUndo?: () => void;
  /** How many lines to show around a change. */
  context?: number;
  moments?: DiffMoments;
  className?: string;
  style?: CSSProperties;
}

const STYLES = `
.cd{--cd-add:#30a46c;--cd-del:#e5484d;--cd-line:color-mix(in oklab,currentColor 13%,transparent);--cd-fill:color-mix(in oklab,currentColor 6%,transparent);--cd-quiet:color-mix(in oklab,currentColor 62%,transparent);--cd-ease:cubic-bezier(.32,.72,0,1);width:100%;min-width:0;overflow:hidden;border:1px solid var(--cd-line);border-radius:14px;font-size:14px;line-height:20px;text-align:left}
.cd *{box-sizing:border-box}
.cd button{margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cd button:focus-visible{outline:2px solid color-mix(in oklab,currentColor 70%,transparent);outline-offset:-2px}
.cd-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px;min-height:50px;padding:8px 8px 8px 16px;border-bottom:1px solid var(--cd-line)}
.cd-top>b{min-width:0;font-weight:500;overflow-wrap:anywhere}
.cd-count{color:var(--cd-quiet);font-size:13px;font-variant-numeric:tabular-nums}
.cd-acts{display:flex;align-items:center;gap:6px;min-height:34px;margin-left:auto}
.cd-acts>span{padding-right:4px;color:var(--cd-quiet);font-size:13px}
.cd .cd-acts button{height:34px;padding:0 13px;border-radius:10px;font-size:13.5px;font-weight:500;transition:background-color 150ms ease,transform 150ms ease}
.cd-acts button:active{transform:scale(.97)}
.cd .cd-acts .cd-yes{background:var(--foreground,CanvasText);color:var(--popover,Canvas)}
.cd-code{margin:0;padding:8px 0;font:12.5px/21px ui-monospace,SFMono-Regular,Menlo,monospace}
.cd-row{position:relative;display:grid;grid-template-columns:36px 30px minmax(0,1fr);padding-right:16px;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2}
.cd-row>i{padding-left:16px;color:var(--cd-quiet);font-style:normal;text-align:center;user-select:none;-webkit-user-select:none}
.cd-row>small{padding-right:12px;color:color-mix(in oklab,currentColor 44%,transparent);font-size:11px;font-variant-numeric:tabular-nums;text-align:right;user-select:none;-webkit-user-select:none}
.cd-part{position:relative;display:grid;grid-template-rows:minmax(0,1fr);transition:grid-template-rows 420ms var(--cd-ease),background-color 500ms ease}
.cd-part>div{position:relative;min-height:0}
.cd-part[data-kind=add]{background:color-mix(in oklab,var(--cd-add) 10%,transparent)}
.cd-part[data-kind=del]{background:color-mix(in oklab,var(--cd-del) 9%,transparent)}
.cd-part mark{border-radius:4px;background:none;color:inherit;transition:background-color 500ms ease}
.cd-part[data-kind=add] mark{background:color-mix(in oklab,var(--cd-add) 26%,transparent)}
.cd-part[data-kind=del] mark{background:color-mix(in oklab,var(--cd-del) 24%,transparent)}
.cd-part[data-gone]{grid-template-rows:minmax(0,0fr);background:none}
.cd-part[data-gone]>div{overflow:hidden;visibility:hidden;transition:visibility 0s linear 420ms}
/* The lines leave first, when the look has a way to do that. */
.cd-part[data-slow]{transition-delay:440ms,0s}
.cd-part[data-slow]>div{transition-delay:900ms}
.cd-part[data-kept],.cd .cd-part[data-kept] mark{background:none}
.cd-part[data-kept] i{opacity:0;transition:opacity 300ms ease}
.cd .cd-more{display:block;width:100%;min-height:30px;padding:0 16px 0 66px;color:var(--cd-quiet);font-family:inherit;font-size:12.5px;line-height:20px;text-align:left}
.cd .cd-more{background:var(--cd-fill)}
@media (hover:hover) and (pointer:fine){.cd-acts button:hover{background:var(--cd-fill)}.cd .cd-acts .cd-yes:hover{background:color-mix(in oklab,var(--foreground,CanvasText) 86%,var(--popover,Canvas))}.cd .cd-more:hover{color:inherit}}
@media (pointer:coarse){.cd .cd-acts button{height:42px}.cd .cd-more{min-height:40px}}
@media (max-width:480px){.cd-row{grid-template-columns:30px 22px minmax(0,1fr);padding-right:10px}.cd-row>small{padding-right:8px}.cd .cd-more{padding-left:52px}}
@media (prefers-reduced-motion:reduce){.cd *{transition-duration:0s!important;transition-delay:0s!important}}
`;

/* ── What changed ─────────────────────────────────────── */

type Row = {kind: 'same' | 'add' | 'del'; text: string; /** Its number after the edit, or before it for a line that goes. */ at: number; /** Its number before the edit. */ from?: number};
/** A file that isn't there yet has no lines, not one that is empty. */
const linesOf = (text: string) => text ? text.replace(/\n$/, '').split('\n') : [];
/** The lines of both texts in order, with the fewest marked as changed. */
export function compare(before: string, after: string): Row[] {
  const a = linesOf(before), b = linesOf(after); let head = 0, tail = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
  const n = a.length - head - tail, m = b.length - head - tail, rows: Row[] = a.slice(0, head).map((text, i) => ({kind: 'same', text, at: i + 1, from: i + 1}));
  // Two long texts that have little in common would take too long, so they are shown as one change.
  const fits = n * m < 4e6, wide = m + 1, most = new Uint32Array(fits ? (n + 1) * wide : 0);
  if (fits) for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) most[i * wide + j] = a[head + i] === b[head + j] ? most[(i + 1) * wide + j + 1] + 1 : Math.max(most[(i + 1) * wide + j], most[i * wide + j + 1]);
  for (let i = 0, j = 0; i < n || j < m;) {
    if (fits && i < n && j < m && a[head + i] === b[head + j]) { rows.push({kind: 'same', text: b[head + j], from: head + ++i, at: head + ++j}); }
    else if (i < n && (j >= m || !fits || most[(i + 1) * wide + j] >= most[i * wide + j + 1])) rows.push({kind: 'del', text: a[head + i], at: head + ++i});
    else rows.push({kind: 'add', text: b[head + j], at: head + ++j});
  }
  for (let i = 0; i < tail; i++) rows.push({kind: 'same', text: b[b.length - tail + i], at: b.length - tail + i + 1, from: a.length - tail + i + 1});
  return rows;
}
type Part = {kind: 'same'; rows: Row[]} | {kind: 'change'; del: Row[]; add: Row[]};
function parts(rows: Row[]): Part[] {
  const out: Part[] = [];
  for (const row of rows) {
    const last = out[out.length - 1];
    if (row.kind === 'same') { if (last?.kind === 'same') last.rows.push(row); else out.push({kind: 'same', rows: [row]}); }
    else { const change = last?.kind === 'change' ? last : {kind: 'change' as const, del: [], add: []} as Extract<Part, {kind: 'change'}>; if (change !== last) out.push(change); change[row.kind].push(row); }
  }
  return out;
}
/** A line with the part marked that its other half doesn't have. A line that is mostly different is left as it is. */
function marked(text: string, other?: string): ReactNode {
  if (other === undefined) return text;
  let from = 0, to = 0; const most = Math.min(text.length, other.length);
  while (from < most && text[from] === other[from]) from++;
  while (to < most - from && text[text.length - 1 - to] === other[other.length - 1 - to]) to++;
  // Whole words, so that nobody has to read half of one.
  while (from > 0 && /\w/.test(text[from - 1]) && /\w/.test(text[from] ?? other[from] ?? '')) from--;
  while (to > 0 && /\w/.test(text[text.length - to]) && /\w/.test(text[text.length - to - 1] ?? '')) to--;
  const end = Math.max(from, text.length - to);
  return end === from || end - from > text.trim().length * 0.75 ? text : <>{text.slice(0, from)}<mark>{text.slice(from, end)}</mark>{text.slice(end)}</>;
}

/* ── The diff ─────────────────────────────────────────── */

const useBeforePaint = typeof document === 'undefined' ? useEffect : useLayoutEffect;
const NAMES = {add: 'Added', del: 'Removed'};
function Lines({rows, others, kind, state, moments}: {rows: Row[]; others: Row[]; kind: 'add' | 'del'; state: DiffState; moments: DiffMoments}) {
  const inner = useRef<HTMLDivElement>(null), was = useRef(state), gone = (state === 'applied' && kind === 'del') || (state === 'rejected' && kind === 'add'), Behind = moments.behind;
  useBeforePaint(() => { const el = inner.current; if (el) { el.style.visibility = el.style.opacity = ''; const part = el.parentElement!; delete part.dataset.slow; if (gone && was.current === 'proposed' && moments.leave) { part.dataset.slow = ''; moments.leave(el); } } was.current = state; }, [state]);
  return <div className="cd-part" role="group" aria-label={NAMES[kind]} data-kind={kind} data-gone={gone || undefined} data-kept={(state !== 'proposed' && !gone) || undefined} aria-hidden={gone || undefined}>
    {Behind && <Behind kind={kind} state={state}/>}
    <div ref={inner}>{rows.map((row, i) => <div key={i} className="cd-row"><i aria-hidden="true">{kind === 'add' ? '+' : '−'}</i><small aria-hidden="true">{row.at}</small><span>{marked(row.text, others[i]?.text) || ' '}</span></div>)}</div>
  </div>;
}

export function CodeDiff({file, before, after, state = 'proposed', onApply, onReject, onUndo, context = 3, moments = {}, className, style}: CodeDiffProps) {
  const rows = useMemo(() => compare(before, after), [before, after]), all = useMemo(() => parts(rows), [rows]), [shown, setShown] = useState<readonly number[]>([]);
  useEffect(() => setShown([]), [before, after]);
  const count = (kind: Row['kind']) => rows.filter(row => row.kind === kind).length, same = (row: Row) => <div key={row.at} className="cd-row"><i/><small aria-hidden="true">{state === 'rejected' ? row.from : row.at}</small><span>{row.text || ' '}</span></div>;
  return <section className={className ? `cd ${className}` : 'cd'} style={style} aria-label={`Changes to ${file}`} data-state={state}>
    <style>{STYLES}</style>
    <div className="cd-top"><b>{file}</b><span className="cd-count"><span aria-label={`${count('add')} lines added`}>+{count('add')}</span> <span aria-label={`${count('del')} lines removed`}>−{count('del')}</span></span>
      <div className="cd-acts">
        {state === 'proposed' ? <>{onReject && <button type="button" onClick={onReject}>Reject</button>}{onApply && <button type="button" className="cd-yes" onClick={onApply}>Apply</button>}</>
          : <><span role="status">{state === 'applied' ? 'Applied' : 'Rejected'}</span>{onUndo && <button type="button" onClick={onUndo}>Undo</button>}</>}
      </div>
    </div>
    <div className="cd-code">{all.map((part, i) => {
      if (part.kind === 'change') return <Fragment key={i}>{part.del.length > 0 && <Lines rows={part.del} others={part.add} kind="del" state={state} moments={moments}/>}{part.add.length > 0 && <Lines rows={part.add} others={part.del} kind="add" state={state} moments={moments}/>}</Fragment>;
      // Lines next to a change stay. The rest folds, when that saves more than one line.
      const top = i ? context : 0, end = i < all.length - 1 ? context : 0, hidden = part.rows.length - top - end;
      return hidden < 2 || shown.includes(i) ? <Fragment key={i}>{part.rows.map(same)}</Fragment> : <Fragment key={i}>{part.rows.slice(0, top).map(same)}<button type="button" className="cd-more" onClick={() => setShown(now => [...now, i])}>{hidden} unchanged lines</button>{end > 0 && part.rows.slice(-end).map(same)}</Fragment>;
    })}</div>
  </section>;
}
