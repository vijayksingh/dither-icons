'use client';
import {useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentType, type CSSProperties, type ReactNode} from 'react';

/* ─────────────────────────────────────────────────────────
 * TOOL CALLS: what an agent does before it answers, and what came of it.
 *
 * Give it the calls so far. Each is a line: the tool, what it is used on, and
 * the result. A line opens to show what the tool wrote. When all are done they
 * fold into one line that says how many there were.
 *
 * Ported from Tool Chips in Beautiful UI (https://www.beautifului.dev).
 * MIT License, Copyright (c) 2026 Shane Levine. The full notice is in
 * docs/licenses/beautiful-ui.txt.
 *
 * Needs only React. Spec: docs/components/tool-calls.md
 * ───────────────────────────────────────────────────────── */

export interface ToolCall {
  id: string;
  /** The tool, as people would say it: 'Read', 'Run', 'Search'. */
  name: string;
  /** What it is used on: a file, a command, a question. */
  detail?: string;
  /** 'asking' waits for someone, and shows `ask`. 'denied' was not allowed, and 'stopped' was cut short by someone. */
  state: 'asking' | 'running' | 'done' | 'failed' | 'denied' | 'stopped';
  /** What stands under the line while it asks, such as a Permission. */
  ask?: ReactNode;
  /** What came of it, in a few words: '6 errors', '+4 −4'. */
  result?: string;
  /** What it wrote. Shown as plain text when the line is opened, so take out keys and passwords first. */
  output?: string;
  /** Another agent does it. `name` is who, and `detail` is what it does right now. Its colors are light and deep, as #rrggbb. `icon` names one of the agent icons, for the dithered look. */
  agent?: {colors?: readonly [light: string, deep: string]; icon?: string};
  /** A picture of your own for it. */
  icon?: ReactNode;
  /** When it began and ended, for the time it took. */
  start?: Date | number;
  /** How long it usually takes, in ms. Past that the line says so, and offers to stop it. */
  usual?: number;
  end?: Date | number;
}
/** What a look that draws behind the lines gets to know. */
export interface ToolScene {
  calls: readonly ToolCall[];
  /** The lines can be seen. */
  open: boolean;
  /** The ids of calls that take longer than they usually do. */
  slow: readonly string[];
}
export interface ToolCallsProps {
  calls: readonly ToolCall[];
  /** Whether the lines can be seen, if you keep that yourself. Otherwise they fold once all are done, unless the last one failed. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Stops a call. Offered for one that takes longer than usual. */
  onStop?: (id: string) => void;
  /** Said while calls are running, and while one is asking. */
  label?: string;
  asking?: string;
  /** The picture beside a line, such as the icon of its tool. Without it there is a ring, a check or a cross. */
  mark?: (call: ToolCall, slow: boolean) => ReactNode;
  /** Drawn behind the lines. */
  behind?: ComponentType<ToolScene>;
  className?: string;
  style?: CSSProperties;
}

const STYLES = `
.tc{--tc-gutter:32px;--tc-line:color-mix(in oklab,currentColor 13%,transparent);--tc-fill:color-mix(in oklab,currentColor 6%,transparent);--tc-quiet:color-mix(in oklab,currentColor 62%,transparent);--tc-ease:cubic-bezier(.22,1,.36,1);position:relative;min-width:0;font-size:14px;line-height:22px;text-align:left}
.tc *{box-sizing:border-box}
.tc button{display:flex;align-items:center;width:100%;margin:0;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;-webkit-tap-highlight-color:transparent}
.tc button:focus-visible{outline:2px solid color-mix(in oklab,currentColor 70%,transparent);outline-offset:-1px;border-radius:8px}
.tc button:disabled{cursor:default}
.tc .tc-head{gap:6px;width:fit-content;max-width:100%;min-height:26px;padding-left:var(--tc-gutter);color:var(--tc-quiet)}
.tc[data-bare] .tc-head{transition:padding 420ms var(--tc-ease)}
.tc[data-bare]:not([data-open]) .tc-head{padding-left:0}
.tc-head svg,.tc-line svg.tc-more{flex:none;transition:transform 200ms var(--tc-ease)}
.tc-head[aria-expanded=false] svg{transform:rotate(-90deg)}
.tc-head b,.tc-end b{color:#e5484d;font-weight:500}
.tc-fold{display:grid;grid-template-rows:0fr;visibility:hidden;transition:grid-template-rows 420ms var(--tc-ease),visibility 0s 420ms}
.tc[data-open] .tc-fold{grid-template-rows:1fr;visibility:visible;transition:grid-template-rows 420ms var(--tc-ease)}
.tc-fold>div{min-height:0;overflow:hidden}
.tc[data-open][data-busy] .tc-fold>div{overflow:visible}
.tc ol{margin:0;padding:4px 0 0;list-style:none}
.tc li{margin:0;animation:tc-in 260ms var(--tc-ease)}
.tc .tc-line{min-height:34px;padding:6px 0;gap:8px}
.tc-mark{display:grid;place-items:center;flex:none;width:34px;height:22px;margin-right:calc(var(--tc-gutter) - 42px);color:var(--tc-quiet)}
.tc-ring{width:13px;height:13px;border:1.5px solid var(--tc-line);border-top-color:currentColor;border-radius:50%;animation:tc-turn 800ms linear infinite}
.tc-name{flex:none;font-weight:500}
.tc-what{min-width:0;overflow:hidden;color:var(--tc-quiet);font:12.5px/22px ui-monospace,SFMono-Regular,Menlo,monospace;text-overflow:ellipsis;white-space:nowrap}
.tc-what[data-agent]{font:inherit}
.tc-end{display:flex;align-items:center;gap:8px;flex:none;margin-left:auto;padding-left:8px;color:var(--tc-quiet);font-size:13px;font-variant-numeric:tabular-nums}
.tc-more{opacity:.7}
.tc li[data-slow] .tc-end{color:#c2540a;color:color-mix(in oklab,#f76b15 78%,currentColor)}
.tc-slow{display:flex;align-items:center;gap:12px;margin:-4px 0 8px var(--tc-gutter);color:var(--tc-quiet);font-size:13px;animation:tc-in 300ms ease}
.tc .tc-slow button{width:auto;min-height:28px;padding:0 11px;border:1px solid var(--tc-line);border-radius:9px;font-size:13px;font-weight:500}
@media (hover:hover){.tc .tc-slow button:hover{background:var(--tc-fill)}}
.tc-ask{margin:0 0 12px var(--tc-gutter)}
.tc li[data-state=asking] .tc-line{align-items:flex-start}
.tc li[data-state=asking] .tc-what{color:inherit;white-space:normal;overflow-wrap:anywhere}
.tc li[data-state=denied] :is(.tc-name,.tc-what){opacity:.6}
.tc-line[aria-expanded=false] .tc-more{transform:rotate(-90deg)}
.tc pre{max-height:190px;margin:2px 0 8px var(--tc-gutter);padding:10px 14px;overflow:auto;border-radius:10px;background:var(--tc-fill);color:var(--tc-quiet);font:12px/19px ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;overflow-wrap:anywhere;scrollbar-width:thin}
.tc-news{position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@media (hover:hover) and (pointer:fine){.tc-head:hover,.tc-line:not(:disabled):hover .tc-what{color:inherit}}
@media (pointer:coarse){.tc .tc-head{min-height:40px}.tc .tc-line{min-height:44px}}
@media (prefers-reduced-motion:reduce){.tc *{transition-duration:0s!important;transition-delay:0s!important}.tc li{animation:none}.tc-ring{animation-duration:2.4s}}
@keyframes tc-in{from{opacity:0}}
@keyframes tc-turn{to{transform:rotate(1turn)}}
`;
const Line = ({d, size = 14, className}: {d: string; size?: number; className?: string}) => <svg className={className} width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d}/></svg>;
const DOWN = 'M4.5 6.5L8 10l3.5-3.5', CHECK = 'M3.5 8.5l3 3 6-7', CROSS = 'M4.5 4.5l7 7M11.5 4.5l-7 7';
const spell = (ms: number) => { const s = Math.max(0, ms) / 1000; return s < 9.95 ? `${s.toFixed(1)} s` : s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} m ${String(Math.floor(s % 60)).padStart(2, '0')} s`; };

/** Time that goes on, a second at a time. It starts to show after two, so quick calls don't flicker. */
function Going({since, usual, onSlow}: {since: number; usual?: number; onSlow: () => void}) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(timer); }, []);
  const s = Math.floor((now - since) / 1000), slow = usual !== undefined && now - since > Math.max(usual * 1.5, usual + 1000);
  useEffect(() => { if (slow) onSlow(); }, [slow]);
  return s < 2 ? null : <>{s < 60 ? `${s} s` : spell(now - since)}</>;
}

/** The end of what a tool writes stays in view while more comes in, unless someone has scrolled up. What is finished is read from the top. */
function Output({text, label, live}: {text: string; label: string; live: boolean}) {
  const box = useRef<HTMLPreElement>(null), stay = useRef(live);
  (typeof document === 'undefined' ? useEffect : useLayoutEffect)(() => { const el = box.current; if (el && live && stay.current) el.scrollTop = el.scrollHeight; }, [text]);
  return <pre ref={box} tabIndex={0} aria-label={label} onScroll={event => { const el = event.currentTarget; stay.current = el.scrollHeight - el.scrollTop - el.clientHeight < 8; }}>{text}</pre>;
}

export function ToolCalls({calls, open: given, onOpenChange, label = 'Working', asking = 'Waiting for you', mark, onStop, behind: Behind, className, style}: ToolCallsProps) {
  const held = calls.some(call => call.state === 'asking'), running = held || calls.some(call => call.state === 'running'), used = calls.filter(call => call.state !== 'denied').length, denied = calls.length - used, failed = calls.filter(call => call.state === 'failed').length, cut = calls.filter(call => call.state === 'stopped').length, bad = calls[calls.length - 1]?.state === 'failed';
  const [own, setOwn] = useState<boolean | null>(null), [rested, setRested] = useState(!running), [shown, setShown] = useState<Record<string, boolean>>({}), [late, setLate] = useState<readonly string[]>([]), slow = useMemo(() => late.filter(id => calls.some(call => call.id === id && call.state === 'running' && call.usual !== undefined)), [late, calls]), open = given ?? own ?? (!rested || bad);
  // A new question opens the list, even if someone folded it before.
  useEffect(() => { if (held) setOwn(null); }, [held]);
  // Calls end in any order, and each is said when it does.
  const known = useRef(new Map<string, ToolCall['state']>()), [news, setNews] = useState('');
  useEffect(() => {
    const first = !known.current.size, said = calls.filter(call => { const was = known.current.get(call.id); known.current.set(call.id, call.state); return !first && was !== call.state && call.state !== 'running' && call.state !== 'asking'; });
    if (said.length) setNews(said.map(call => `${call.name} ${call.detail ?? ''}: ${call.result ?? call.state}`).join('. '));
  }, [calls]);
  // They stay a moment after the last one ends, so its result can be read.
  useEffect(() => { if (running) { setRested(false); return; } const timer = setTimeout(() => setRested(true), 1100); return () => clearTimeout(timer); }, [running]);
  const starts = calls.flatMap(call => call.start === undefined ? [] : [+call.start]), ends = calls.flatMap(call => call.end === undefined ? [] : [+call.end]);
  const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`, agents = calls.filter(call => call.agent && call.state !== 'denied').length, tools = used - agents, summary = !used ? 'Used no tools' : agents ? `${many(agents, 'agent')}${tools ? ` and ${many(tools, 'tool')}` : ''}` : `Used ${many(tools, 'tool')}`;
  if (!calls.length) return null;
  return <div className={className ? `tc ${className}` : 'tc'} style={style} data-open={open || undefined} data-busy={running || undefined} data-bare={Behind ? undefined : ''}>
    <style>{STYLES}</style>
    {Behind && <Behind calls={calls} open={open} slow={slow}/>}
    <button type="button" className="tc-head" aria-expanded={open} onClick={() => { if (given === undefined) setOwn(!open); onOpenChange?.(!open); }}>
      <span>{running ? held ? asking : label : <>{summary}{starts.length > 0 && ends.length > 0 && ` in ${spell(Math.max(...ends) - Math.min(...starts))}`}{failed > 0 && <>, <b>{failed} failed</b></>}{cut > 0 && `, ${cut} stopped`}{denied > 0 && `, ${denied} denied`}</>}</span><Line d={DOWN} size={13}/>
    </button>
    <div className="tc-fold"><div><ol>{calls.map(call => {
      const wide = !!shown[call.id] && !!call.output, took = call.start !== undefined && call.end !== undefined ? spell(+call.end - +call.start) : '';
      return <li key={call.id} data-call={call.id} data-state={call.state} data-slow={slow.includes(call.id) || undefined}>
        <button type="button" className="tc-line" disabled={!call.output} aria-expanded={call.output ? wide : undefined} onClick={() => setShown(all => ({...all, [call.id]: !wide}))}>
          <span className="tc-mark" data-state={call.state}>{mark ? mark(call, slow.includes(call.id)) : call.icon ?? (call.state === 'done' ? <Line d={CHECK}/> : call.state === 'failed' || call.state === 'denied' || call.state === 'stopped' ? <Line d={CROSS}/> : <span className="tc-ring" style={call.agent?.colors && {borderTopColor: call.agent.colors[1]}}/>)}</span>
          <span className="tc-name">{call.name}</span>{call.detail && <span className="tc-what" data-agent={call.agent ? '' : undefined} title={call.detail}>{call.detail}</span>}
          <span className="tc-end">{call.state === 'running' ? call.start !== undefined && <Going since={+call.start} usual={call.usual} onSlow={() => setLate(all => all.includes(call.id) ? all : [...all, call.id])}/> : call.state === 'asking' ? null : call.state === 'denied' ? call.result ?? 'Denied' : call.state === 'stopped' ? call.result ?? 'Stopped' : call.state === 'failed' ? <b>{call.result ?? 'Failed'}</b> : call.result ?? took}{call.output && <Line d={DOWN} size={13} className="tc-more"/>}</span>
        </button>
        {call.state === 'asking' && call.ask && <div className="tc-ask">{call.ask}</div>}
        {slow.includes(call.id) && <div className="tc-slow" role="status">Usually {spell(call.usual!).replace('.0 ', ' ')}{onStop && <button type="button" onClick={() => onStop(call.id)}>Stop it</button>}</div>}
        {wide && <Output text={call.output!} label={`What ${call.name} wrote`} live={call.state === 'running'}/>}
      </li>;
    })}</ol></div></div>
    <p className="tc-news" aria-live="polite">{news}</p>
  </div>;
}
