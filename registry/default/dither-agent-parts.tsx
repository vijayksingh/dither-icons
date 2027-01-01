'use client';
import {Fragment, useEffect, useId, useMemo, useRef, useState, type ComponentType, type CSSProperties, type KeyboardEvent, type PointerEvent} from 'react';
import {Arrow, ASKS, clocked, EASE, Elapsed, Excerpt, FAILS, faint, Fold, HIDDEN, ink, lasted, linesOf, lookColor, looksFor, Mark, QUIET, RowList, STATES, useTime, useWidth, WARNS, type State} from './dither-parts';
import {Morph, useStill} from './dither-text';
import {AgentIcon, ToolIcon, type IconName} from './agent-icons';

/* ─────────────────────────────────────────────────────────
 * AGENT PARTS: what the dithered and the plain agent components share. Their
 * data, their props, and everything they know how to do. They only differ in
 * how they are drawn.
 * ───────────────────────────────────────────────────────── */

/* ── Inbox ────────────────────────────────────────────── */

export type InboxAnswer = string | {label: string; /** It can't be undone, so it takes two presses. */ risky?: boolean};

export interface InboxAgent {
  id: string;
  /** Its name gives it its mark, the same one in every component. */
  name: string;
  /** What it was asked to do. */
  task: string;
  state: State;
  /** When it got into this state, as a Date or in milliseconds. */
  since: Date | number;
  /** When it needs someone: what it wants to do, and it is asking to be allowed. Otherwise what it is doing now, or did last. */
  call?: {tool: string; /** The command, file or address, in full. */ name: string; result?: string};
  /** Its question, or a word about the call. Shown as plain text. */
  says?: string;
  /** Up to three show as buttons, the recommended one first. Without any, a call gets Allow and Deny. */
  answers?: readonly InboxAnswer[];
  /** The answer the agent would choose itself. It is said, so a filled button never has to be trusted blindly. */
  suggests?: string;
  /** How many other agents wait for this one. */
  blocks?: number;
  look?: number;
}

export interface AgentInboxProps {
  /** Leave it out while loading. */
  agents?: readonly InboxAgent[];
  /** Gets the button's label or the typed words. If it returns a promise that fails, the answer can be sent again. */
  onAnswer?: (id: string, answer: string) => void | Promise<unknown>;
  onOpen?: (id: string) => void;
  /** When you last heard from your server. After 30 seconds without news the list says so. */
  heard?: Date | number;
  /** The time, if you keep it yourself. */
  now?: Date | number;
  /** How many finished ones show at first. */
  done?: number;
  /** False holds it still. The numbers go on. */
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
}

export const ORDER: readonly State[] = ['needs-you', 'failed', 'stuck', 'not-checked', 'working', 'done'];
export const TINT: Partial<Record<State, string>> = {'needs-you': ASKS, failed: FAILS, stuck: WARNS, 'not-checked': WARNS};
export const OLD = 30_000;
const AGAIN = 4000;
const labelOf = (answer: InboxAnswer) => typeof answer === 'string' ? answer : answer.label;

export const button = (first: boolean): CSSProperties => ({minHeight: 32, padding: '0 12px', borderWidth: 1, borderStyle: 'solid', borderColor: first ? 'transparent' : faint(20), borderRadius: 8, background: first ? `color-mix(in oklab, ${ASKS} 20%, transparent)` : 'none', color: 'inherit', font: 'inherit', fontSize: 12, fontWeight: first ? 600 : 500, cursor: 'pointer'});
const withIcon: CSSProperties = {display: 'inline-flex', alignItems: 'center', gap: 7};
/** An answer that has an icon. Others are words alone, and one that can't be undone always has the warning sign. */
const ANSWERS: Readonly<Record<string, IconName>> = {Allow: 'approve', Deny: 'close'};
export const link: CSSProperties = {minHeight: 32, padding: '0 4px', border: 0, background: 'none', color: QUIET, font: 'inherit', fontSize: 12, cursor: 'pointer', textDecoration: 'underline', textDecorationColor: faint(25), textUnderlineOffset: 3};

/** Those that need someone first, then the others, and the newest finished ones last. */
export function inOrder(agents: readonly InboxAgent[]): InboxAgent[] {
  const rank = (agent: InboxAgent) => { const at = ORDER.indexOf(agent.state); return at < 0 ? ORDER.indexOf('working') : at; };
  return [...agents].sort((a, b) => rank(a) - rank(b) || (b.blocks ?? 0) - (a.blocks ?? 0) || (a.state === 'done' ? +b.since - +a.since : +a.since - +b.since));
}

type Sending = {answer: string; at: 'sending' | 'sent' | 'failed'};

/** The answers under a question: buttons, a box for words, and what happened to what was sent. */
export function Answers({agent, onAnswer, onTyping, onSaid, plain = false, still = false}: {plain?: boolean; still?: boolean; agent: InboxAgent; onAnswer: (id: string, answer: string) => void | Promise<unknown>; onTyping: (typing: boolean) => void; onSaid: (text: string) => void}) {
  const Say = plain ? Fragment : Morph;
  const [sending, setSending] = useState<Sending | null>(null);
  const [sure, setSure] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);
  const [words, setWords] = useState('');
  const box = useRef<HTMLInputElement>(null), opener = useRef<HTMLButtonElement>(null);
  const options = (agent.answers ?? []).slice(0, 3);
  // A new question starts over. Words that are being typed stay.
  useEffect(() => { setSending(null); setSure(null); }, [agent.says, agent.since]);
  useEffect(() => {
    if (!sure) return;
    const forget = setTimeout(() => setSure(null), AGAIN);
    return () => clearTimeout(forget);
  }, [sure]);
  const tell = useRef(onTyping);
  tell.current = onTyping;
  useEffect(() => { tell.current(typing); return () => tell.current(false); }, [typing]);

  const send = async (answer: string) => {
    if (!answer.trim() || sending?.at === 'sending' || sending?.at === 'sent') return;
    setSure(null);
    setSending({answer, at: 'sending'});
    try {
      await onAnswer(agent.id, answer);
      setSending({answer, at: 'sent'});
      setTyping(false);
      setWords('');
      onSaid(`Sent: ${answer}`);
    } catch {
      setSending({answer, at: 'failed'});
      onSaid(`${answer} didn’t send. Try again.`);
    }
  };
  if (sending && sending.at !== 'failed') return <div style={{display: 'flex', alignItems: 'center', minHeight: 32, color: QUIET}}><Say>{`${sending.at === 'sending' ? 'Sending' : 'Sent'}: ${sending.answer.length > 48 ? `${sending.answer.slice(0, 47)}…` : sending.answer}`}</Say></div>;
  return <div>
    {sending && <div style={{marginBottom: 8, color: ink(FAILS)}}>That didn’t send. Try again.</div>}
    {typing ? <form onSubmit={event => { event.preventDefault(); void send(words); }} style={{display: 'flex', gap: 8}}>
      <input ref={box} autoFocus value={words} onChange={event => setWords(event.target.value)} onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); setTyping(false); requestAnimationFrame(() => opener.current?.focus()); } }} aria-label={`Reply to ${agent.name}: ${agent.says ?? agent.task}`} placeholder="Reply" style={{flex: 1, minWidth: 0, height: 32, boxSizing: 'border-box', padding: '0 10px', border: `1px solid ${faint(24)}`, borderRadius: 8, background: 'none', color: 'inherit', font: 'inherit', fontSize: 13}}/>
      <button type="submit" className="di-trigger" disabled={!words.trim()} style={{...button(true), ...withIcon, opacity: words.trim() ? 1 : 0.5}}><AgentIcon name="send" still={still}/>Send</button>
    </form> : <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8}}>
      {options.map((answer, i) => {
        const label = labelOf(answer), risky = typeof answer !== 'string' && answer.risky, asked = sure === label, icon = risky ? 'warning' : ANSWERS[label];
        return <button key={label} type="button" className="di-trigger" title={label.length > 40 ? label : undefined} onClick={() => risky && !asked ? setSure(label) : void send(label)} style={{...button(i === 0 && !risky), ...withIcon, ...(asked ? {borderColor: FAILS, background: faint(16, FAILS)} : {})}}>{icon && <AgentIcon name={icon} play={asked} still={still}/>}<Say>{`${asked ? 'Press again: ' : ''}${label.length > 40 ? `${label.slice(0, 39)}…` : label}`}</Say></button>;
      })}
      <button ref={opener} type="button" onClick={() => setTyping(true)} className="di-trigger" style={options.length ? link : {...button(true), ...withIcon}}>{!options.length && <AgentIcon name="message" still={still}/>}{words ? 'Go on with your reply' : agent.state === 'needs-you' ? 'Reply' : 'Tell it what to do'}</button>
    </div>}
  </div>;
}

/** Says what is new, once, and several things as one. */
export function useNews(agents: readonly InboxAgent[] | undefined) {
  const [news, setNews] = useState('');
  const before = useRef<Map<string, string> | null>(null);
  const waiting = useRef<string[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    if (!agents) return;
    const was = before.current;
    before.current = new Map(agents.map(agent => [agent.id, `${agent.state} ${agent.says}`]));
    if (!was) return;
    for (const agent of agents) if ((agent.state === 'needs-you' || agent.state === 'failed') && was.get(agent.id) !== `${agent.state} ${agent.says}`) waiting.current.push(agent.state === 'failed' ? `${agent.task} failed` : `${agent.name} needs you: ${agent.call ? `it wants to use ${agent.call.tool}, ${agent.call.name}` : agent.says ?? 'it is waiting'}`);
    if (!waiting.current.length || timer.current) return;
    timer.current = setTimeout(() => {
      setNews(waiting.current.length > 1 ? `${waiting.current.length} agents need you` : waiting.current[0]);
      waiting.current = [];
      timer.current = undefined;
    }, 2000);
  }, [agents]);
  useEffect(() => () => clearTimeout(timer.current), []);
  return [news, setNews] as const;
}

const CODE = 'ui-monospace, SFMono-Regular, Menlo, monospace';
const PERMISSION: readonly InboxAnswer[] = ['Allow', 'Deny'];
/** What an agent asks for, in words. */
const wants: Readonly<Record<string, string>> = {Bash: 'wants to run', Edit: 'wants to edit', Write: 'wants to write', Read: 'wants to read', Browser: 'wants to open', Message: 'wants to message', Agent: 'wants to start'};

/** The inbox, for both looks. One ask is open at a time, and the rest are a row each. */
export function InboxView({dotted = false, agents, onAnswer, onOpen, heard, now: fixed, done: few = 0, animate = true, className, style}: AgentInboxProps & {dotted?: boolean}) {
  const [picked, setPicked] = useState<string | null>(null), [typing, setTyping] = useState(false), [all, setAll] = useState(false), [news, setNews] = useNews(agents), still = useStill() || !animate;
  const time = useTime(0, fixed, true, () => 5000), old = heard !== undefined && time !== null && time - +heard > OLD, Say = dotted ? Morph : Fragment;
  const list = agents ?? [], looks = looksFor(list.map(agent => agent.name)), byId = new Map(list.map(agent => [agent.id, agent]));
  const sorted = inOrder(list), finished = sorted.filter(agent => agent.state === 'done'), shown = sorted.filter(agent => all || agent.state !== 'done' || finished.indexOf(agent) < few);
  const asking = sorted.filter(agent => agent.state === 'needs-you'), working = list.filter(agent => agent.state === 'working').length;
  // The first one is open, until another is picked. When that is answered it is the first one's turn again.
  const halted = (agent: InboxAgent) => TINT[agent.state] !== undefined;
  const open = (list.find(agent => agent.id === picked && halted(agent)) ?? asking[0])?.id;

  const row = (id: string) => {
    const agent = byId.get(id);
    if (!agent) return null;
    const {state, call} = agent, look = agent.look ?? looks.get(agent.name)!, color = lookColor(look), asks = halted(agent), here = id === open, tint = TINT[state], over = state === 'done', ask = state === 'needs-you', allow = asks && !!call;
    const who = dotted ? <Mark look={look} state={over ? 'off' : state === 'working' && !old && !still ? 'working' : 'still'}/> : <span style={{display: 'block', width: 8, height: 8, margin: '3.5px', borderRadius: 4, background: over ? faint(30) : color}}/>;
    const act = call && <span style={{display: 'flex', alignItems: 'center', gap: 7, minWidth: 0}}><ToolIcon tool={call.tool} what={call.name} still={still} play={state === 'working'} opacity={over ? 0.6 : undefined}/><span style={HIDDEN}>{call.tool}</span><span title={call.name} style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{call.name}</span>{call.result && <span style={{flex: 'none', color: state === 'failed' ? ink(FAILS) : QUIET}}>{call.result}</span>}</span>;
    const head = <span style={{display: 'grid', gridTemplateColumns: '15px minmax(0, 1fr) auto', columnGap: 12, alignItems: 'start', width: '100%'}}>
      <span aria-hidden="true" style={{paddingTop: 2.5}}>{who}</span>
      <span style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}><b style={{color: over ? QUIET : ink(color), fontWeight: 600}}>{agent.name}</b> <span style={{color: QUIET}}>{here ? ask ? allow ? wants[call!.tool] ?? `wants to use ${call!.tool}` : 'asks' : state === 'failed' ? 'stopped after' : 'is stuck on' : halted(agent) ? agent.task : ''}</span>{!halted(agent) && call && <span style={{display: 'inline-flex', verticalAlign: 'top', maxWidth: '70%', marginLeft: 6}}>{act}</span>}<span style={{color: QUIET}}>{!halted(agent) && !call ? agent.task : ''}</span></span>
      <span style={{display: 'flex', gap: 10, fontSize: 12, lineHeight: '20px', whiteSpace: 'nowrap'}}><span style={tint && !here ? {color: ink(tint)} : HIDDEN}><Say>{STATES[state]?.word ?? 'Working'}</Say></span><span style={{color: QUIET}}><Elapsed since={agent.since} now={fixed} plain={!dotted}/></span></span>
      {!here && halted(agent) && (!call ? <span style={{display: 'flex', gap: 7, gridColumn: '2 / -1', minWidth: 0, overflowWrap: 'anywhere'}}>{ask && <span style={{flex: 'none', marginTop: 2}}><AgentIcon name="ask" still={still}/></span>}{agent.says}</span> : <span style={{gridColumn: '2 / -1', minWidth: 0, marginTop: 1, color: over ? QUIET : undefined}}>{act ?? agent.says}</span>)}
    </span>;
    const plain: CSSProperties = {display: 'block', width: '100%', margin: 0, padding: 0, border: 0, background: 'none', color: 'inherit', font: 'inherit', textAlign: 'start'}, press = asks ? here ? undefined : () => setPicked(id) : onOpen && (() => onOpen(id));
    return <div style={{padding: here ? '16px 24px' : halted(agent) ? '11px 24px' : '7px 24px', borderTop: halted(agent) ? `1px solid ${faint(here ? 9 : 7)}` : undefined}}>
      {press ? <button type="button" className="di-trigger" onClick={press} aria-expanded={asks ? false : undefined} style={{...plain, cursor: 'pointer'}}>{head}</button> : head}
      {asks && <Fold soft open={here} onOpenChange={to => { if (to) setPicked(id); }} summary={() => null}><div style={{padding: '10px 0 2px 27px'}}>
        {allow ? <div style={{display: 'flex', alignItems: 'flex-start', gap: 10, padding: '11px 13px', borderRadius: 10, background: faint(5)}}>
          <span style={{flex: 'none', marginTop: 1}}><ToolIcon tool={call!.tool} what={call!.name} still={still}/></span>
          <code style={{minWidth: 0, fontFamily: CODE, fontSize: 12.5, lineHeight: '18px', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere'}}>{call!.result && <span style={{float: 'right', marginLeft: 12, color: ink(FAILS)}}>{call!.result}</span>}{call!.name.split(/(\s+)/).map((part, i) => part.length < 32 && part.includes('-') ? <span key={i} style={{whiteSpace: 'nowrap'}}>{part}</span> : part)}</code>
        </div> : <p style={{margin: 0, fontSize: 15, fontWeight: 550, lineHeight: 1.45, overflowWrap: 'anywhere'}}>{agent.says ?? agent.task}</p>}
        {(allow && agent.says || agent.blocks) && <p style={{margin: '9px 0 0', color: QUIET, overflowWrap: 'anywhere'}}>{[allow && agent.says, agent.blocks && `${agent.blocks} ${agent.blocks === 1 ? 'other agent waits' : 'other agents wait'} for this.`].filter(Boolean).join(' ')}</p>}
        {agent.suggests && <p style={{margin: '7px 0 0', color: QUIET}}>It would choose: {agent.suggests}</p>}
        {onAnswer && <div style={{marginTop: 13, fontSize: 12}}><Answers key={id} plain={!dotted} still={still} agent={agent.answers || !call || !ask ? agent : {...agent, answers: PERMISSION}} onAnswer={onAnswer} onTyping={setTyping} onSaid={setNews}/></div>}
      </div></Fold>}
    </div>;
  };

  return <section aria-label="Agents" className={className} style={{width: '100%', boxSizing: 'border-box', overflow: 'hidden', border: `1px solid ${faint(12)}`, borderRadius: 20, fontSize: 13, lineHeight: 1.5, ...style}}>
    <header style={{display: 'flex', alignItems: 'baseline', gap: 16, padding: '18px 24px 14px'}}>
      <strong style={{flex: 1, fontSize: 15, fontWeight: 600}}><Say>{!agents ? 'Loading' : asking.length ? `${asking.length} ${asking.length === 1 ? 'needs' : 'need'} you` : list.length ? 'Nothing needs you' : 'No agents yet'}</Say></strong>
      {working > 0 && <span style={{color: QUIET}}><Say>{`${working} working`}</Say></span>}
    </header>
    {old && <p role="status" style={{margin: 0, display: 'flex', gap: 7, padding: '0 24px 12px', color: ink(WARNS)}}><span style={{flex: 'none', marginTop: 2}}><AgentIcon name="warning" still={still}/></span>Last heard from {lasted((time! - +heard!) / 1000)} ago. This may be out of date.</p>}
    {list.length > 0 && <RowList soft={!dotted} label="Agents, the ones that need you first" order={shown.map(agent => agent.id)} hold={typing}>{row}</RowList>}
    {finished.length > few ? <button type="button" aria-expanded={all} onClick={() => setAll(!all)} style={{...link, display: 'block', width: '100%', minHeight: 44, padding: '0 24px 2px 51px', borderTop: `1px solid ${faint(7)}`, textAlign: 'start', textDecoration: 'none'}}>{all ? 'Show fewer' : few ? `${finished.length - few} more done` : `${finished.length} done`}</button> : <div style={{height: 6}}/>}
    <p aria-live="polite" style={HIDDEN}>{news}</p>
  </section>;
}

/* ── Calls ────────────────────────────────────────────── */

export interface AgentCall {
  id: string;
  /** Which tool. It gives the call its icon, and so does the command in `what`. The default is 'Bash'. */
  tool?: string;
  /** What ran, in full: 'npx tsc --noEmit'. For another tool, what it was used on. */
  what: string;
  /** What came of it, in a few words: '3 errors', '+12 −3'. */
  result?: string;
  /** What to compare it with. The default is `what`. */
  kind?: string;
  start: Date | number;
  /** Leave it out while it runs. */
  end?: Date | number;
  failed?: boolean;
  /** What it wrote. Shown as plain text, so take out passwords and keys first. */
  output?: string;
}

export interface AgentCallsProps {
  /** Leave it out while loading. */
  calls?: readonly AgentCall[];
  /** How long earlier runs of each kind took, in milliseconds. */
  earlier?: Readonly<Record<string, readonly number[]>>;
  /** Shows Stop on a call that has passed every earlier run. If it returns a promise that fails, it can be pressed again. */
  onStop?: (id: string) => void | Promise<unknown>;
  /** The time, if you keep it yourself. */
  now?: Date | number;
  /** False holds it still. The numbers go on. */
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
}

const NONE: readonly number[] = [];
const ENOUGH = 20;
const REASON = /✖|\b(\w*error|exceeded|fatal|failed|failure|denied|refused|cannot|can't|could not|not found|no such|exception|timed out)\b/i;

/** The first line that reads like an error, or else the last one. */
export function reasonOf(output = ''): string {
  const lines = linesOf(output).map(line => line.trim()).filter(Boolean);
  return lines.find(line => REASON.test(line)) ?? lines[lines.length - 1] ?? '';
}

export function Stop({onStop, plain = false, still = false}: {plain?: boolean; still?: boolean; onStop: () => void | Promise<unknown>}) {
  const Say = plain ? Fragment : Morph;
  const [at, setAt] = useState<'rest' | 'stopping' | 'failed'>('rest');
  const press = async () => {
    if (at === 'stopping') return;
    setAt('stopping');
    try { await onStop(); } catch { setAt('failed'); }
  };
  return <span style={{display: 'flex', alignItems: 'center', gap: 10}}>
    <button type="button" className="di-trigger" aria-disabled={at === 'stopping'} onClick={press} style={{...withIcon, minHeight: 32, padding: '0 12px', border: `1px solid ${faint(20)}`, borderRadius: 8, background: 'none', color: 'inherit', font: 'inherit', fontSize: 12, fontWeight: 500, cursor: at === 'stopping' ? 'default' : 'pointer'}}><AgentIcon name="stop" still={still}/><Say>{at === 'stopping' ? 'Stopping' : at === 'failed' ? 'Try again' : 'Stop'}</Say></button>
    {at === 'failed' && <span role="status" style={HIDDEN}>That didn’t work. Try again.</span>}
  </span>;
}

/** 7.2 s, or 1:05 past a minute. */
const span = (ms: number) => ms < 59_950 ? `${(ms / 1000).toFixed(1)} s` : clocked(ms / 1000);
/** The same without the unit. */
export const spell = (ms: number) => ms < 59_950 ? `${(ms / 1000).toFixed(1)}` : clocked(ms / 1000);

const DOING: Readonly<Record<string, string>> = {Think: 'Thinking', Bash: 'Running commands', Read: 'Reading', Edit: 'Editing', Write: 'Writing', Search: 'Searching', Browser: 'Opening', Screenshot: 'Looking', Agent: 'Starting', Message: 'Sending'};
/** What the calls say: which one is late, what to write beside each, and what is new. */
export function useCalls({calls, earlier = {}, now: fixed}: AgentCallsProps) {
  const [news, setNews] = useState('');
  const list = calls ?? [], going = list.filter(call => call.end === undefined);
  const ended = useMemo(() => (calls ?? []).filter(call => call.end !== undefined).sort((a, b) => +a.end! - +b.end!), [calls]);
  const before = (call: AgentCall) => earlier[call.kind ?? call.what] ?? NONE;
  const limit = (call: AgentCall) => { const known = before(call); return known.length < ENOUGH ? Infinity : +call.start + Math.max(...known); };
  // It wakes when the next one passes its limit, and not before.
  const time = useTime(0, fixed, going.length > 0, now => Math.min(now + 60_000, ...going.map(limit).filter(each => each >= now).map(each => each + 1)));
  const late = (call: AgentCall) => call.end === undefined && time !== null && time > limit(call);
  const running = going.sort((a, b) => +late(b) - +late(a) || +a.start - +b.start), newest = ended[ended.length - 1];
  // Nothing running: the last one stays, so the picture is never empty.
  const stage = running.length ? running.slice(0, 3) : newest ? [newest] : [];
  const failsBefore = (call: AgentCall) => { let count = 0; for (let i = ended.length - 1; i >= 0; i--) if (ended[i].id !== call.id && ended[i].what === call.what && +ended[i].start < +call.start) { if (!ended[i].failed) break; count++; } return count; };
  const times = (count: number) => count === 1 ? 'once' : `${count} times`;
  const note = (call: AgentCall) => {
    const fails = failsBefore(call);
    if (call.end !== undefined) return call.failed ? fails ? `Failed ${times(fails + 1)} in a row` : 'Failed' : 'Done';
    return late(call) ? `Longer than all ${before(call).length} runs before it` : fails ? `Failed ${times(fails)} before this` : call.tool === undefined || call.tool === 'Bash' ? 'Running' : DOING[call.tool] ?? 'Running';
  };
  const share = (call: AgentCall) => { const known = before(call); return known.length < 10 ? 0 : known.filter(ms => ms < +call.end! - +call.start).length / known.length; };

  const told = useRef<Set<string> | null>(null), words = list.filter(call => call.failed || late(call)).map(call => `${call.what} ${call.failed ? 'failed' : 'is taking longer than ever'}\t${call.id}`).join('\n');
  useEffect(() => {
    if (!calls) return;
    const now = words ? words.split('\n') : [], was = told.current;
    told.current = new Set([...(was ?? []), ...now]);
    const fresh = was ? now.filter(each => !was.has(each)) : [];
    if (fresh.length) setNews(fresh.length > 1 ? `${fresh.length} calls need a look` : fresh[0].split('\t')[0]);
  }, [words, !calls]);
  return {list, ended, running, stage, before, late, note, share, news};
}

/** How far a call has come, next to the ones before it. All are shares of the width. */
export interface CallTrackProps { at: number; /** Where the longest one before it ended. */ longest: number; late: boolean; live: boolean; still: boolean }
const VIOLET = '#6e56cf';

/** One call that is running, or the last one that did. */
function Going({call, known, now: fixed, note, first, still, Track, onStop}: {call: AgentCall; known: readonly number[]; now?: Date | number; note: string; first: boolean; still: boolean; Track?: ComponentType<CallTrackProps>; onStop?: () => void | Promise<unknown>}) {
  const live = call.end === undefined, time = useTime(+call.start, fixed, live, () => still ? 1000 : 100), ms = Math.max(0, (live ? time ?? +call.start : +call.end!) - +call.start);
  const sorted = useMemo(() => known.filter(each => each > 0 && Number.isFinite(each)).sort((a, b) => a - b), [known]), enough = sorted.length >= 10;
  const most = enough ? sorted[sorted.length - 1] : 0, usual = enough ? sorted[sorted.length >> 1] : 0, far = Math.max(most * 1.3, ms * 1.12), late = enough && ms > most;
  const lines = linesOf(call.output ?? ''), code = (call.tool ?? 'Bash') === 'Bash', shown = lines.length === 1 && !lines[0] ? [] : lines.slice(-(first ? 6 : 2)), color = call.failed ? FAILS : late ? WARNS : VIOLET, tint = call.failed ? ink(FAILS) : note.startsWith('Longer') ? ink(WARNS) : QUIET;
  const [scale, wide] = useWidth<HTMLDivElement>();
  const mark = (at: number, text: string) => <span style={{position: 'absolute', left: `${(at / far) * 100}%`, transform: 'translateX(-50%)', whiteSpace: 'nowrap'}}><span aria-hidden="true" style={{position: 'absolute', bottom: '100%', left: '50%', width: 1, height: 15, background: faint(40)}}/>{text}</span>;
  return <div style={{padding: first ? '20px 24px 18px' : '14px 24px', borderTop: first ? undefined : `1px solid ${faint(7)}`}}>
    <div style={{display: 'flex', alignItems: 'flex-start', gap: 14}}>
      <span style={{flex: 'none', marginTop: 3}}><ToolIcon tool={call.tool ?? 'Bash'} what={call.what} still={still} play={live}/></span>
      <div style={{flex: 1, minWidth: 0}}>
        <div title={call.what} style={{overflow: 'hidden', fontFamily: code ? CODE : undefined, fontSize: code ? 13.5 : 15, fontWeight: 600, lineHeight: '22px', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{call.what}</div>
      </div>
      <span style={{color: late ? ink(WARNS) : QUIET, fontSize: late && first ? 28 : 15, fontWeight: 500, lineHeight: '22px', letterSpacing: late && first ? '-0.03em' : 0, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}} suppressHydrationWarning>{spell(ms)}{ms < 59_950 && <span style={{marginLeft: 3, fontSize: 13, letterSpacing: 0}}>s</span>}</span>
    </div>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 1, paddingLeft: 30, fontSize: 12.5}}><span style={{flex: 1, minWidth: 0, color: tint}}>{!live && call.result ? call.result : Track ? <Morph by="word">{note}</Morph> : note}</span>{onStop && <Stop plain={!Track} still={still} onStop={onStop}/>}</div>
    {enough && <div role="img" aria-label={`Usually ${span(usual)}, ${span(most)} at the longest`} style={{marginTop: 14}}>
      {Track ? <Track at={ms / far} longest={most / far} late={late} live={live} still={still}/> : <div style={{position: 'relative', height: 9, overflow: 'hidden', borderRadius: 4.5, background: faint(7)}}><div style={{width: `${(ms / far) * 100}%`, height: 9, borderRadius: 4.5, background: late ? `linear-gradient(90deg, ${VIOLET} ${(most / ms) * 100}%, ${WARNS} 0)` : color}}/></div>}
      <div ref={scale} aria-hidden="true" style={{position: 'relative', height: 17, marginTop: 5, color: QUIET, fontSize: 11}}>{mark(usual, `usually ${span(usual)}`)}{((most - usual) / far) * wide > 104 && mark(most, `longest ${span(most)}`)}</div>
    </div>}
    {((live && code) || shown.length > 0) && <div role="log" aria-live="off" aria-label={`Output of ${call.what}`} style={{marginTop: enough ? 10 : 14, padding: '11px 13px', borderRadius: 10, background: faint(5), fontFamily: CODE, fontSize: 12, lineHeight: '18px'}}>
      {shown.length ? shown.map((line, i) => <div key={i} title={line.length > 60 ? line : undefined} style={{overflow: 'hidden', minHeight: 18, color: REASON.test(line) ? ink(FAILS) : undefined, textOverflow: 'ellipsis', whiteSpace: 'pre'}}>{line}</div>) : <span style={{color: QUIET}}>No output yet</span>}
    </div>}
  </div>;
}

/** Calls, for both looks. What runs now is on top with what it writes, and the ones before it are a row each. */
export function CallsView({Track, ...props}: AgentCallsProps & {Track?: ComponentType<CallTrackProps>}) {
  const {calls, onStop, now: fixed, animate = true, className, style} = props, {list, ended, running, stage, before, late, note, news} = useCalls(props), still = useStill() || !animate;
  const [open, setOpen] = useState<string | null>(null), [more, setMore] = useState(0), byId = new Map(list.map(call => [call.id, call]));
  // Red is for what is still broken. A failure that the same command has since got past steps back.
  const fixed_ = (call: AgentCall) => ended.some(each => each.what === call.what && !each.failed && +each.start > +call.start);
  // Edits in a row are one line: they are why the next check came out differently.
  const edits = (call: AgentCall) => call.tool === 'Edit' || call.tool === 'Write', joined = new Map<string, AgentCall[]>();
  for (const call of ended) if (!stage.includes(call)) { const before = [...joined.values()].pop(); if (before && edits(call) && edits(before[0])) before.push(call); else joined.set(call.id, [call]); }
  const broken = [...new Map(ended.map(call => [call.what, call])).values()].filter(call => call.failed);
  const past = [...joined.values()].map(group => group[0]).reverse(), shown = past.slice(0, 5 + more), rest = past.length - shown.length;
  const row = (id: string) => {
    const call = byId.get(id);
    if (!call || call.end === undefined) return null;
    const took = Math.max(0, +call.end - +call.start), known = before(call), slow = known.length >= ENOUGH && took > Math.max(...known), code = (call.tool ?? 'Bash') === 'Bash', group = joined.get(id) ?? [call], since = !!call.failed && fixed_(call), said = call.failed && !since ? reasonOf(call.output) : '', here = open === id, name = [...new Set(group.map(each => each.what))].join(', ');
    const head = <span style={{display: 'grid', gridTemplateColumns: '16px minmax(0, 1fr) auto', columnGap: 12, alignItems: 'center', width: '100%'}}>
      <ToolIcon tool={call.tool ?? 'Bash'} what={call.what} still={still}/>
      <span style={{display: 'flex', alignItems: 'baseline', gap: 10, minWidth: 0}}><span style={HIDDEN}>{call.tool ?? 'Bash'}</span><span title={name} style={{overflow: 'hidden', color: edits(call) ? QUIET : undefined, fontFamily: code ? CODE : undefined, fontSize: code ? 12.5 : undefined, textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{edits(call) ? 'Changed ' : ''}{name}</span><span style={{flex: 'none', color: call.failed && !since ? ink(FAILS) : QUIET}}>{call.result ?? (call.failed ? 'Failed' : '')}{since ? ', fixed since' : ''}</span></span>
      <span style={{color: slow ? ink(WARNS) : QUIET, fontSize: 12, fontVariantNumeric: 'tabular-nums'}}>{edits(call) ? '' : span(took)}</span>
      {said && !here && <span style={{gridColumn: '2 / -1', overflow: 'hidden', color: QUIET, fontFamily: CODE, fontSize: 11.5, lineHeight: '18px', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{said}</span>}
    </span>;
    const plain: CSSProperties = {display: 'block', width: '100%', boxSizing: 'border-box', margin: 0, padding: '10px 24px', border: 0, background: 'none', color: 'inherit', font: 'inherit', textAlign: 'start'};
    return <div style={{borderTop: `1px solid ${faint(7)}`}}>
      {call.output ? <Fold soft open={here} onOpenChange={to => setOpen(to ? id : null)} summary={({open: on, toggle}) => <button type="button" className="di-trigger" aria-expanded={on} onClick={toggle} style={{...plain, cursor: 'pointer'}}>{head}</button>}><div style={{padding: '2px 24px 14px 52px'}}><Excerpt soft={!Track} label={`Output of ${call.what}`}>{call.output}</Excerpt></div></Fold> : <div style={plain}>{head}</div>}
    </div>;
  };
  return <section aria-label="Calls" className={className} style={{width: '100%', boxSizing: 'border-box', overflow: 'hidden', border: `1px solid ${faint(12)}`, borderRadius: 20, fontSize: 13, lineHeight: 1.5, ...style}}>
    {ended.length > 0 && <header style={{display: 'flex', alignItems: 'baseline', gap: 10, padding: '16px 24px 0', fontSize: 15, fontWeight: 600}}>{broken.length ? <><span style={{color: ink(FAILS)}}>Still failing</span><span style={{overflow: 'hidden', fontFamily: CODE, fontSize: 13.5, textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{broken.map(call => call.what).join(', ')}</span></> : 'Nothing is failing'}</header>}
    {stage.length ? stage.map((call, i) => <Going key={running.length ? call.id : 'last'} call={call} known={before(call)} now={fixed} note={note(call)} first={i === 0} still={still} Track={Track} onStop={late(call) && onStop ? () => onStop(call.id) : undefined}/>)
      : <div style={{padding: '20px 24px', color: QUIET}}>{calls ? 'No calls yet' : 'Loading'}</div>}
    {running.length > 3 && <p style={{margin: 0, padding: '0 24px 12px', color: QUIET}}>{running.length - 3} more running</p>}
    {shown.length > 0 && <RowList free soft={!Track} label="Earlier calls, the newest first" order={shown.map(call => call.id)}>{row}</RowList>}
    {rest > 0 ? <button type="button" onClick={() => setMore(more + 20)} style={{...link, display: 'block', width: '100%', minHeight: 44, padding: '0 24px 2px 52px', borderTop: `1px solid ${faint(7)}`, textAlign: 'start', textDecoration: 'none'}}>{rest} earlier</button> : <div style={{height: 6}}/>}
    <p aria-live="polite" style={HIDDEN}>{news}</p>
  </section>;
}

/* ── Run ──────────────────────────────────────────────── */

export interface AgentStep {
  id: string;
  /** Whose step it is. Each agent has a lane, in the order they first appear. */
  agent: string;
  /** What it uses: 'Read', 'Edit', 'Bash'. It gives the step its icon, and so does the command in `name`. Any word works. */
  tool?: string;
  /** What it does, or what the tool is used on: 'line.html'. */
  name: string;
  /** How it came out, in a few words: '+12 −3'. */
  result?: string;
  /** Seconds from the start of the run. A start still to come is a planned step. */
  start: number;
  /** Leave it out while the step is running. */
  end?: number;
  /** The agent is waiting, not working. Its `name` says for whom: 'for Donut'. */
  waiting?: boolean;
  failed?: boolean;
  /** The id of the step that handed this one its work. */
  from?: string;
}

export interface AgentRunProps {
  title: string;
  steps: readonly AgentStep[];
  /** When the run started, as a Date or in milliseconds. Leave it out once the run is over. */
  startedAt?: Date | number;
  /** Seconds into the run, if you keep the time yourself. */
  now?: number;
  /** Whether it goes on. The default is whether a step has no end yet. Set it when there can be a moment between two steps. */
  running?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Seconds of the run in view. A narrow card shows fewer. */
  window?: number;
  /** Which mark an agent has, 0 to 29, if your app has one for it. The default comes from its name. */
  looks?: Readonly<Record<string, number>>;
  /** False holds it still. The numbers go on. */
  animate?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** 'Edit line.html' */
const sayStep = (step: AgentStep) => [step.tool, step.name].filter(Boolean).join(' ');

/** Px. All of it is in threes, so dots fit it whole. */
const BAR = 27, ROWS = 8, CHAR = 6.6, ICON = 16;
const f = (n: number) => +n.toFixed(1);

/** `value` eased from wherever it is. */
function useEased(value: number, still: boolean) {
  const [shown, setShown] = useState(value), at = useRef(value);
  useEffect(() => {
    const from = at.current, set = (to: number) => { at.current = to; setShown(to); };
    if (still || from === value) return set(value);
    const start = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const p = Math.min(1, Math.max(0, (now - start) / 600));
      set(p === 1 ? value : from + (value - from) * (1 - (1 - p) ** 4));
      if (p < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, still]);
  return shown;
}

/** One step, where it is drawn. */
export interface RunBar { id: string; from: number; to: number; /** How far it has come. */ head: number; y: number; began: boolean; live: boolean; /** It is one of the steps that decided how long the run took. */ lit: boolean; waiting: boolean; failed: boolean; color: string; dim: boolean; /** Where its name is. */ name: readonly [number, number] | null }
/** A handoff. It leaves a step at the first point and goes into the next one at the last. */
export interface RunLink { id: string; path: readonly (readonly [number, number])[]; done: boolean; color: string; dim: boolean }
export interface RunLayerProps { width: number; height: number; left: number; bars: readonly RunBar[]; links: readonly RunLink[]; t: number; still: boolean; /** Whether the run goes on past the left and the right of the view. */ more: readonly [boolean, boolean] }

/**
 * The steps that decided how long a run took. From the last one it goes back
 * to whatever ended last before it could begin: the agent's own step before,
 * or the one that handed it over. Making any other step faster saves nothing.
 */
export function pathOf(steps: readonly AgentStep[]): AgentStep[] {
  const ended = steps.filter(step => step.end !== undefined && !step.waiting), byId = new Map(ended.map(step => [step.id, step])), path: AgentStep[] = [], seen = new Set<string>();
  const latest = (list: readonly AgentStep[]) => list.reduce<AgentStep | undefined>((last, step) => !last || step.end! > last.end! ? step : last, undefined);
  let step = latest(ended);
  while (step && !seen.has(step.id)) {
    const here: AgentStep = step, source = here.from === undefined ? undefined : byId.get(here.from);
    seen.add(here.id);
    path.unshift(here);
    const before = latest(steps.filter(each => each.agent === here.agent && each !== here && each.end !== undefined && each.end <= here.start + 0.05));
    step = latest([before && !before.waiting ? before : undefined, source].filter((each): each is AgentStep => each !== undefined));
  }
  return path;
}

/** The run, for both looks. `Layer` draws the bars and handoffs. Without it they are smooth. */
export function RunView({Layer, title, steps, startedAt, now: fixed, running: going, open: openProp, defaultOpen = false, onOpenChange, window: near = 60, looks: given, animate = true, className, style}: AgentRunProps & {Layer?: ComponentType<RunLayerProps>}) {
  const id = useId(), still = useStill() || !animate, [box, width] = useWidth<HTMLDivElement>();
  const [ownOpen, setOwnOpen] = useState(defaultOpen), open = openProp ?? ownOpen;
  const toggle = () => { if (openProp === undefined) setOwnOpen(!open); onOpenChange?.(!open); };

  // ── Time ──
  const sorted = [...steps].sort((a, b) => a.start - b.start), byId = new Map(steps.map(step => [step.id, step])), agents = [...new Set(steps.map(step => step.agent))];
  const last = Math.max(0, ...steps.map(step => step.end ?? step.start)), running = going ?? steps.some(step => step.end === undefined), begun = startedAt === undefined ? null : +startedAt;
  const [clock, setClock] = useState(0), [seen, setSeen] = useState(true), ticking = fixed === undefined && begun !== null && (running || clock < last);
  useEffect(() => {
    if (!box.current) return;
    const watch = new IntersectionObserver(([entry]) => setSeen(entry.isIntersecting));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [box]);
  useEffect(() => {
    if (!ticking || !seen || begun === null) return;
    const read = () => setClock(Math.max(0, (Date.now() - begun) / 1000));
    read();
    if (still) { const timer = setInterval(read, 1000); return () => clearInterval(timer); }
    let frame = requestAnimationFrame(function step() { read(); frame = requestAnimationFrame(step); });
    return () => cancelAnimationFrame(frame);
  }, [ticking, seen, begun, still]);
  // Once it is over the time stands at its end.
  const time = fixed ?? (begun === null ? last : clock), over = !running && time >= last, t = over ? last : time, endOf = (step: AgentStep) => step.end ?? Math.max(t, step.start);
  const looks = looksFor(agents), hue = (agent: string) => lookColor(given?.[agent] ?? looks.get(agent)!);
  const doing = (agent: string) => over ? undefined : sorted.filter(step => step.agent === agent && step.start <= t && t < (step.end ?? Infinity)).pop();
  const at = agents.map(doing), works = at.filter(step => step && !step.waiting).length, waits = at.filter(step => step?.waiting).length, alone = agents.length < 2;

  // ── What decided how long it took ──
  const path = useMemo(() => over && !alone ? pathOf(steps) : [], [over, alone, steps]), onPath = new Set(path.map(step => step.id));
  const clock_ = (seconds: number) => seconds < 60 ? lasted(seconds) : clocked(seconds);
  const pace = (() => {
    const list = path.length ? path : over ? steps.filter(step => !step.waiting) : [];
    if (!list.length) return null;
    const spent = new Map<string, number>(), key = (step: AgentStep) => path.length ? step.agent : step.tool ?? step.name;
    for (const step of list) spent.set(key(step), (spent.get(key(step)) ?? 0) + endOf(step) - step.start);
    const [who, long] = [...spent].sort((a, b) => b[1] - a[1])[0], most = list.reduce((a, b) => endOf(b) - b.start > endOf(a) - a.start ? b : a), idle = agents.filter(agent => !path.some(step => step.agent === agent));
    return {who, long, most, idle};
  })();

  // ── Rows ──
  const slim = width < 520, left = alone ? slim ? 134 : 178 : slim ? 0 : 108, plot = Math.max(60, width - left), lane = alone ? BAR + 6 : slim ? 54 : BAR + 15, top = (!alone && slim ? 21 : 3) + 24;
  const reached = Math.max(0, sorted.filter(step => step.start <= t).length - 1), rows = alone ? over ? Math.min(ROWS, sorted.length) : ROWS : agents.length;
  const scroll = useEased(alone && !over ? Math.max(0, Math.min(sorted.length - rows, reached - ROWS + 3)) : 0, still);
  const yOf = (step: AgentStep) => top + (alone ? sorted.indexOf(step) - scroll : agents.indexOf(step.agent)) * lane, high = rows * lane + 27, tall = alone && over ? sorted.length * lane + 27 : high;

  // ── What part of the run is in view ──
  const [held, setHeld] = useState<number | null>(null), [chosen, setChosen] = useState<string | null>(null), whole = useEased(over ? 1 : 0, still);
  const front = !steps.some(step => step.start > t) || alone ? 0.8 : 0.64, span = Math.max(1, near * Math.min(1, Math.max(0.35, width / 900))), furthest = Math.max(0, t - front * span), begin = (held === null ? furthest : Math.max(0, Math.min(held, furthest))) * (1 - whole);
  const shown = span + (Math.max(span, last) - span) * whole, x = (seconds: number) => left + ((seconds - begin) / shown) * plot, visible = (step: AgentStep) => x(endOf(step)) > left - 2 && x(step.start) < width + 2 && yOf(step) > -lane && yOf(step) < tall;
  useEffect(() => { if (over) setHeld(null); }, [over]);
  const look = (from: number | null) => setHeld(from === null || from >= furthest - 0.5 ? null : Math.max(0, from)), looking = held !== null && !over;
  const drag = useRef<{x: number; from: number; moved: boolean} | null>(null);
  const picture = {
    onPointerDown: (event: PointerEvent) => { if (!over) drag.current = {x: event.clientX, from: begin, moved: false}; },
    onPointerMove: (event: PointerEvent) => {
      const d = drag.current, by = d ? event.clientX - d.x : 0;
      if (!d || (!d.moved && Math.abs(by) < 4)) return;
      if (!d.moved) { d.moved = true; event.currentTarget.setPointerCapture(event.pointerId); setChosen(null); }
      look(d.from - (by / plot) * shown);
    },
    onPointerUp: () => { drag.current = null; },
    onPointerCancel: () => { drag.current = null; },
    onPointerLeave: () => setChosen(null),
    onBlur: () => setChosen(null),
    onKeyDown: (event: KeyboardEvent) => {
      const past = sorted.filter(step => step.start <= t), from = chosen === null ? undefined : byId.get(chosen), own = past.filter(step => step.agent === (from?.agent ?? past[past.length - 1]?.agent)), i = from ? own.indexOf(from) : own.length;
      const go = (step?: AgentStep) => { if (!step) return; setChosen(step.id); if (!over) look(step.end === undefined || step.end > t ? null : (step.start + step.end) / 2 - span / 2); };
      if (event.key === 'ArrowLeft') go(own[Math.max(0, i - 1)]);
      else if (event.key === 'ArrowRight') go(own[Math.min(own.length - 1, i + 1)]);
      else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') { const agent = agents[Math.max(0, Math.min(agents.length - 1, agents.indexOf(from?.agent ?? agents[0]) + (event.key === 'ArrowUp' ? -1 : 1)))]; go(past.filter(step => step.agent === agent && step.start <= (from?.start ?? t)).pop()); }
      else if (event.key === 'Escape' && (chosen !== null || looking)) { setChosen(null); look(null); }
      else return;
      event.preventDefault();
    },
  };

  // ── Words ──
  const pointed = chosen === null ? undefined : byId.get(chosen), took = (step: AgentStep) => { const seconds = Math.max(0, Math.min(t, endOf(step)) - step.start); return seconds < 60 ? lasted(seconds) : clocked(seconds); };
  const held_ = at.filter((step): step is AgentStep => !!step?.waiting && !!step.name), note = over ? 'Done' : alone ? at[0] ? sayStep(at[0]) : 'Waiting' : held_.length === 1 ? `${held_[0].agent} waits ${held_[0].name}` : [works && `${works} working`, waits && `${waits} waiting`].filter(Boolean).join(', ') || 'Waiting';
  const begunSteps = steps.filter(step => step.start <= t && !step.waiting).length, bad = steps.filter(step => step.failed && step.end !== undefined && step.end <= t), newest = bad[bad.length - 1];
  const cut = (text: string, room: number) => text.length * CHAR <= room ? text : room > 34 ? `${text.slice(0, Math.floor(room / CHAR) - 1).trimEnd()}…` : '';
  /** What fits in a bar: its icon, then what it is used on, then how it came out. */
  const labels = new Map<string, {at: number; icon: boolean; text: string; result: string}>();

  const bars: RunBar[] = sorted.filter(visible).map(step => {
    const from = x(step.start), to = Math.max(from + 3, x(endOf(step)) - 2), began = step.start <= t, live = began && !over && (step.end === undefined || t < step.end), start = Math.max(from, left + (begin > 0.5 ? 34 : 0)) + 7, room = (live ? width : to) - start - 6;
    const spent = live && t - step.start >= 10 && !alone ? clocked(t - step.start) : '';
    const icon = !!step.tool && room >= ICON - 3, text = cut(step.name || step.tool || '', room - (step.tool ? ICON + 6 : 0)), used = (icon ? ICON + (text ? 6 : 0) : 0) + text.length * CHAR, result = step.result && step.end !== undefined && t >= step.end && text === step.name && used + 10 + step.result.length * CHAR <= room ? step.result : spent;
    if (!alone && (!step.waiting || (step.name && room > 60)) && (icon || text)) labels.set(step.id, {at: start, icon, text, result});
    return {id: step.id, from, to, head: began ? Math.max(from + 3, Math.min(to, x(t))) : from, y: yOf(step), began, live, lit: onPath.has(step.id), waiting: !!step.waiting, failed: !!step.failed, color: hue(step.agent), dim: chosen !== null ? chosen !== step.id : path.length > 0 && !onPath.has(step.id), name: labels.has(step.id) ? [start, start + used + (result ? 10 + result.length * CHAR : 0)] : null};
  });
  /** When each handoff was first seen, so that what is handed over can be watched on its way. */
  const sent = useRef(new Map<string, number>()), clockWas = useRef(t), clockNow = typeof performance === 'undefined' ? 0 : performance.now();
  if (t < clockWas.current) sent.current.clear();
  const handed = alone ? [] : sorted.flatMap(step => {
    const source = step.from === undefined ? undefined : byId.get(step.from);
    return source && source.agent !== step.agent ? [{step, source}] : [];
  });
  const links: (RunLink & {tool?: string; what: string; p: number})[] = handed.flatMap(({step, source}) => {
    const into = x(step.start), out = Math.min(x(endOf(source)) - 2, into - 15), turn = into - 15, down = yOf(step) > yOf(source), done = step.start <= t;
    if (into < left - 20 || out > width + 20) return [];
    if (done && !still && step.start > clockWas.current && clockWas.current > 0) sent.current.set(step.id, clockNow);
    // Picked up at once, it leaves from the edge of the bar. Picked up later, it waits in its own lane, unless the one who gave it has gone on working there.
    const gone = turn - out > 4, busy = gone && sorted.some(each => each.agent === source.agent && !each.waiting && each !== source && each.start < step.start && endOf(each) > endOf(source) + 0.01), late = gone && !busy, leaves = busy ? out - 6 : out, y0 = yOf(source) + (late ? BAR / 2 : down ? BAR : 0), y1 = yOf(step) + BAR / 2, born = sent.current.get(step.id);
    return [{id: step.id, path: [[leaves, y0], ...(late ? [[turn, y0] as const] : []), [late ? turn : leaves, y1], [into - 1, y1]], done, color: done ? hue(source.agent) : '', dim: chosen !== null ? chosen !== step.id && chosen !== source.id : path.length > 0 && !(onPath.has(step.id) && path[path.indexOf(step) - 1] === source), tool: source.tool, what: source.name, p: born === undefined ? 1 : Math.min(1, (clockNow - born) / 900)}];
  });
  clockWas.current = t;
  const along = (path: RunLink['path'], p: number) => {
    const long = path.slice(1).map((to, i) => Math.abs(to[0] - path[i][0]) + Math.abs(to[1] - path[i][1]));
    let rest = long.reduce((sum, each) => sum + each, 0) * p, i = 0;
    while (i < long.length - 1 && rest > long[i]) rest -= long[i++];
    const share = long[i] ? rest / long[i] : 0;
    return [path[i][0] + (path[i + 1][0] - path[i][0]) * share, path[i][1] + (path[i + 1][1] - path[i][1]) * share] as const;
  };
  const every = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 21600, 86400].find(each => (each / shown) * plot >= 74) ?? 86400, ticks = Array.from({length: Math.ceil(shown / every) + 1}, (_, i) => (Math.ceil(begin / every) + i) * every).filter(tick => tick <= begin + shown);
  const chevron = Layer ? <Arrow open={open}/> : <svg width={12} height={12} viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{flex: 'none', opacity: 0.6, transform: open ? 'rotate(180deg)' : undefined, transition: still ? undefined : `transform 260ms ${EASE}`}}><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>;

  return <section aria-label={title} className={className} style={{width: '100%', boxSizing: 'border-box', overflow: 'hidden', border: `1px solid ${faint(12)}`, borderRadius: 20, fontSize: 13, lineHeight: 1.5, ...style}}>
    <button type="button" aria-expanded={open} aria-controls={`${id}run`} onClick={toggle} style={{display: 'flex', alignItems: 'flex-start', gap: 16, width: '100%', margin: 0, padding: '20px 24px 0', border: 0, background: 'none', color: 'inherit', font: 'inherit', textAlign: 'start', cursor: 'pointer'}}>
      <span style={{flex: 1, minWidth: 0}}>
        <span style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 550}}><span style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{title}</span>{chevron}</span>
        <span style={{display: 'block', overflow: 'hidden', color: QUIET, fontSize: 12.5, textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{Layer ? <Morph by="word">{note}</Morph> : note}</span>
      </span>
      <span suppressHydrationWarning style={{fontSize: slim ? 32 : 44, fontWeight: 500, lineHeight: 1, letterSpacing: '-0.03em', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}>{clocked(t)}</span>
    </button>
    {pace && open && <p style={{margin: 0, padding: '12px 24px 0', fontSize: 14, lineHeight: 1.5}}>
      {path.length ? <><b style={{color: ink(hue(pace.who)), fontWeight: 600}}>{pace.who}</b> set the pace: <b style={{fontWeight: 600}}>{clock_(pace.long)}</b> of {clocked(t)}. {pace.most.agent === pace.who ? 'Its' : `${pace.most.agent}’s`} longest step was {(DOING[pace.most.tool ?? ''] ?? pace.most.name).toLowerCase()}, {clock_(endOf(pace.most) - pace.most.start)}.</> : <><b style={{fontWeight: 600}}>{DOING[pace.who] ?? pace.who}</b> took <b style={{fontWeight: 600}}>{clock_(pace.long)}</b> of {clocked(t)}.</>}
      {pace.idle.length > 0 && path.length > 0 && <span style={{color: QUIET}}> Making {pace.idle.length > 1 ? `${pace.idle.slice(0, -1).join(', ')} or ${pace.idle[pace.idle.length - 1]}` : pace.idle[0]} faster would have saved nothing.</span>}
    </p>}
    <div id={`${id}run`} style={{padding: '14px 24px 0'}}>
      <div ref={box} tabIndex={open ? 0 : -1} role="slider" aria-hidden={!open} aria-label={`Steps. Left and right go along one agent${alone ? '' : ', up and down change agent'}`} aria-valuemin={0} aria-valuemax={begunSteps} aria-valuenow={pointed ? sorted.indexOf(pointed) : begunSteps} aria-valuetext={pointed ? `${alone ? '' : `${pointed.agent}: `}${sayStep(pointed)}, ${pointed.failed ? 'failed after ' : ''}${took(pointed)}` : note} {...picture} style={{height: open ? high : 0, overflow: alone && over && open ? 'hidden auto' : 'hidden', borderRadius: 4, outlineOffset: 4, cursor: over ? 'default' : 'grab', touchAction: 'pan-y', userSelect: 'none', transition: still ? undefined : `height 360ms ${EASE}`}}>
        {width > 0 && <div style={{position: 'relative', height: tall}}>
          {Layer && <Layer width={width} height={tall} left={left} bars={bars} links={links} t={t} still={still} more={[begin > 0.5, !over]}/>}
          {Layer && !alone && agents.map((agent, i) => <span key={agent} style={{position: 'absolute', top: slim ? i * lane + 27 : top + i * lane + 6, left: 0}}><Mark look={given?.[agent] ?? looks.get(agent)!} state={over ? 'still' : at[i] && !at[i]!.waiting ? still ? 'still' : 'working' : 'off'}/></span>)}
          <svg width={width} height={tall} aria-hidden="true" style={{position: 'absolute', inset: 0, display: 'block'}}>
          <defs>
            <linearGradient id={`${id}fade`} gradientUnits="userSpaceOnUse" x1={left} x2={width}><stop stopColor="#fff" stopOpacity={begin > 0.5 ? 0 : 1}/><stop offset={0.04} stopColor="#fff"/><stop offset={0.9} stopColor="#fff"/><stop offset={1} stopColor="#fff" stopOpacity={whole}/></linearGradient>
            <mask id={`${id}view`} maskUnits="userSpaceOnUse" x={left} y={0} width={plot} height={tall}><rect x={left} width={plot} height={tall} fill={`url(#${id}fade)`}/></mask>
          </defs>
          {!alone && agents.map((agent, i) => <g key={agent}>{!Layer && <circle cx={4} cy={slim ? i * lane + 34 : top + i * lane + BAR / 2} r={4} fill={hue(agent)} opacity={at[i] && !at[i]!.waiting || over ? 1 : 0.35}/>}<text x={Layer ? 24 : 16} y={slim ? i * lane + 38 : top + i * lane + BAR / 2 + 4} fill={ink(hue(agent))} style={{fontSize: 12, fontWeight: 600}}>{agent}</text></g>)}
          {alone && sorted.map(step => yOf(step) > 24 - lane / 2 && yOf(step) < tall && <g key={step.id} opacity={step.start > t ? 0.45 : 1}>{step.tool && <ToolIcon tool={step.tool} what={step.name} y={yOf(step) + 5} still={still} play={step.start <= t && t < endOf(step) && !over}/>}<text x={step.tool ? ICON + 8 : 0} y={yOf(step) + BAR / 2 + 4} fill={step.start <= t && t < endOf(step) && !over ? ink(hue(step.agent)) : 'currentColor'} style={{fontSize: 12, fontWeight: t < endOf(step) && step.start <= t && !over ? 600 : 400}}>{cut(sayStep(step), left - ICON - 20)}</text></g>)}
          <g mask={`url(#${id}view)`}>
            {ticks.map(tick => <g key={tick}><path d={`M${f(x(tick))} 4V${tall}`} stroke={faint(8)}/><text x={f(x(tick) + 6)} y={13} fill={QUIET} style={{fontSize: 11, fontVariantNumeric: 'tabular-nums'}}>{clocked(tick)}</text></g>)}
            {!over && <><path d={`M${f(x(t))} 20V${tall}`} stroke={faint(38)}/>{Layer ? <rect x={Math.round(x(t)) - 3} y={17} width={6} height={6} fill="currentColor"/> : <circle cx={f(x(t))} cy={20} r={3.5} fill="currentColor"/>}</>}
            {bars.map(({id, from, to, head, y, began, live, lit, waiting, failed, color, dim, name: at}) => {
              const step = byId.get(id)!, inset = failed ? 0.75 : 0;
              return <g key={id} opacity={dim ? 0.4 : 1} style={{transition: still ? undefined : 'opacity 140ms ease'}} onPointerEnter={() => { if (!drag.current?.moved) setChosen(id); }}>
                <rect x={f(from)} y={y} width={f(to - from)} height={BAR} fill="transparent"/>
                {!Layer && (waiting ? <path d={`M${f(at ? at[1] + 8 : from)} ${y + BAR / 2}H${f(Math.max(to, at ? at[1] + 9 : to))}`} stroke={faint(began ? 40 : 20, began ? color : undefined)} strokeWidth={2} strokeDasharray="1 6" strokeLinecap="round"/> : <>
                  {head < to && <rect x={f(from)} y={y} width={f(to - from)} height={BAR} rx={Math.min(7, (to - from) / 2)} fill={faint(6)}/>}
                  {began && <rect x={f(from + inset)} y={y + inset} width={f(Math.max(1, head - from - 2 * inset))} height={BAR - 2 * inset} rx={Math.min(7, (head - from) / 2)} fill={faint(failed ? 12 : live ? 50 : lit ? 62 : 32, failed ? FAILS : color)} stroke={failed ? FAILS : undefined} strokeWidth={1.5}/>}
                </>)}
                {at && (label => <>{label.icon && <ToolIcon tool={step.tool} what={step.name} x={label.at} y={y + 5} on={waiting ? 'page' : 'bar'} opacity={began ? undefined : 0.6} still={still} play={live && !waiting}/>}<text x={f(label.at + (label.icon ? ICON + 6 : 0))} y={y + BAR / 2 + 4} fill={!began || waiting ? QUIET : Layer ? 'currentColor' : ink(failed ? FAILS : color)} style={{fontSize: 12, fontWeight: 500}}>{label.text}{label.result && <tspan dx={10} opacity={0.7}>{label.result}</tspan>}</text></>)(labels.get(id)!)}
                {alone && step.result && step.end !== undefined && t >= step.end && to + 12 + step.result.length * CHAR < width && <text x={f(to + 9)} y={y + BAR / 2 + 4} fill={failed ? ink(FAILS) : QUIET} style={{fontSize: 12}}>{step.result}</text>}
              </g>;
            })}
            {links.map(({id, path, done, color, dim, tool, what, p}) => {
              const [[ox, oy]] = path, [px, py] = along(path, 1 - (1 - p) ** 3);
              return <g key={id} opacity={dim ? 0.25 : 1}>
                {!Layer && <g fill="none" stroke={done ? color : faint(24)} strokeWidth={1.75}><path d={path.map(([a, b], i) => {
                  if (!i) return `M${f(a)} ${f(b)}`;
                  const next = path[i + 1];
                  if (!next) return `L${f(a)} ${f(b)}`;
                  const [wx, wy] = path[i - 1], turn = Math.min(6, Math.abs(a - wx) + Math.abs(b - wy), Math.abs(next[0] - a) + Math.abs(next[1] - b));
                  return `L${f(a - Math.sign(a - wx) * turn)} ${f(b - Math.sign(b - wy) * turn)}Q${f(a)} ${f(b)} ${f(a + Math.sign(next[0] - a) * turn)} ${f(b + Math.sign(next[1] - b) * turn)}`;
                }).join('')}/><circle cx={f(ox)} cy={f(oy)} r={3.5} fill="Canvas"/></g>}
                {/* What is handed over, on its way. */}
                {done && p < 1 && <g><circle cx={f(px)} cy={f(py)} r={13} fill={color}/><ToolIcon tool={tool} what={what} x={px - 8} y={py - 8} on="color" still/></g>}
              </g>;
            })}
          </g>
        </svg></div>}
      </div>
    </div>
    <div style={{display: 'flex', justifyContent: 'space-between', gap: 16, minHeight: 20, padding: '9px 24px 16px', color: QUIET, fontVariantNumeric: 'tabular-nums'}}>
      {pointed ? <><span style={{overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{!alone && <b style={{marginRight: 8, color: ink(hue(pointed.agent)), fontWeight: 600}}>{pointed.agent}</b>}{sayStep(pointed)}{pointed.result && t >= endOf(pointed) && <span style={{marginLeft: 8, opacity: 0.8}}>{pointed.result}</span>}</span><span style={{whiteSpace: 'nowrap', color: pointed.failed ? ink(FAILS) : undefined}}>{pointed.start > t ? 'Next' : `${pointed.failed ? 'Failed after ' : ''}${took(pointed)}`}</span></>
        : <><span/>{looking ? <button type="button" onClick={() => look(null)} style={{margin: 0, padding: 0, border: 0, background: 'none', color: 'inherit', font: 'inherit', textDecoration: 'underline', textUnderlineOffset: 3, cursor: 'pointer'}}>Back to now</button> : null}</>}
    </div>
    <p aria-live="polite" style={HIDDEN}>{over ? `${title}: done` : newest ? `${newest.agent}: ${sayStep(newest)} failed` : ''}</p>
  </section>;
}
