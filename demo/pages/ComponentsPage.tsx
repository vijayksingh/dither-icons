import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { DitherProgress, DitherSkeleton, DitherSpinner, type LoaderState, type ProgressVariant, type SpinnerVariant } from '../../registry/default/dither-loader';
import { useTask } from '../../registry/default/use-task';
import { PromptBox, type PromptMessage, type PromptOption } from '../../registry/default/prompt-box';
import { DitherPromptBox } from '../../registry/default/dither-prompt-box';
import { StreamingReply, type ReplyNote } from '../../registry/default/streaming-reply';
import { DitherStreamingReply } from '../../registry/default/dither-streaming-reply';
import { Thinking, type ThinkingState } from '../../registry/default/thinking';
import { DitherThinking } from '../../registry/default/dither-thinking';
import { alive, creatures } from '../../registry/default/dither-creatures';
import { DitherMark, marks, type ThinkingMark } from '../../registry/default/dither-marks';
import { ToolCalls, type ToolCall } from '../../registry/default/tool-calls';
import { DitherToolCalls } from '../../registry/default/dither-tool-calls';
import { Permission, type PermissionAnswer } from '../../registry/default/permission';
import { DitherPermission } from '../../registry/default/dither-permission';
import { AskAbout } from '../../registry/default/ask-about';
import { DitherAskAbout } from '../../registry/default/dither-ask-about';
import { Earlier } from '../../registry/default/earlier';
import { DitherEarlier } from '../../registry/default/dither-earlier';
import { CodeDiff, type DiffState } from '../../registry/default/code-diff';
import { DitherCodeDiff } from '../../registry/default/dither-code-diff';
import { ToolIcon } from '../../registry/default/agent-icons';
import { AgentCalls } from '../../registry/default/agent-calls';
import { AgentInbox } from '../../registry/default/agent-inbox';
import { AgentRun } from '../../registry/default/agent-run';
import { DitherAgentRun, type AgentStep } from '../../registry/default/dither-agent-run';
import { DitherAgentCalls, type AgentCall } from '../../registry/default/dither-agent-calls';
import { DitherAgentInbox, type InboxAgent } from '../../registry/default/dither-agent-inbox';
import { Morph, crumble, dust, halftone, liquid, rearrange, resolution } from '../../registry/default/dither-text';
import { DitherImage } from '../../registry/default/dither-image';
import type { PaletteName } from '../../registry/default/dither-palettes';
import { themed, type Theme } from '../../registry/default/dither-parts';
import sunrise from '../assets/sunrise.jpg';
import { addCommand, componentCode, componentExamples, componentGroups, componentOf, componentPath, componentSlug, defaultPitch, pagedComponents, styled, themedComponents, type ComponentEntry } from '../content/components';
import { ANSWERS, pieces } from '../content/reply';
import { ASKED, SAID, STEPS } from '../content/tool-calls';
import { DIFF_AFTER, DIFF_BEFORE, DIFF_FILE } from '../content/code-diff';
import { ONE_AGENT, TEAM } from '../content/agent-run';
import { CardHeader } from '../CardHeader';
import { CodeBlock } from '../PageParts';
import { PaletteMenu } from '../PaletteMenu';
import { Link, useRouter } from '../routing';
import { SectionMenu, usePlace, type MenuSection } from '../SectionMenu';
import { useSite } from '../settings';
import { CopyButton, Glyph, ShuffleButton } from '../ui';
import './charts.css';
import './components.css';

/** The colors that are picked for the whole page. Until then the agent's are those of its model. */
const Themed = createContext<Theme>(['#ffc044', '#ea5a1f']);
const PICTURE = { src: sunrise, alt: 'The sun rising over misty mountains and a line of pine trees', name: 'sunrise.jpg' };
const dotSizes = [2, 3, 4, 6];
type Look = { palette: PaletteName; pitch: number };
type Demo = Look & { motion: boolean };
/** A demo whose style is chosen in it. The page keeps it, so the code to copy has it too. */
type Styled<V> = Demo & { variant: V; onVariant: (variant: V) => void; solid: boolean; onSolid: (solid: boolean) => void };
/** Flat as a print, or a thing in space. */
function Depth({ solid, onSolid, of }: { solid: boolean; onSolid: (solid: boolean) => void; of: string }) {
  return <div className="segmented demo-styles" role="group" aria-label={`Depth of the ${of}`}><button aria-pressed={!solid} onClick={() => onSolid(false)}>Flat</button><button aria-pressed={solid} onClick={() => onSolid(true)}>Solid</button></div>;
}
const bars: [ProgressVariant, string][] = [['bar', 'Bar'], ['steps', 'Steps'], ['wave', 'Wave'], ['dust', 'Dust'], ['ring', 'Ring']];
const rounds: [SpinnerVariant, string][] = [['ring', 'Ring'], ['ripple', 'Ripple'], ['grid', 'Grid'], ['helix', 'Helix'], ['globe', 'Globe'], ['loop', 'Loop']];
const paletteNames: PaletteName[] = ['iris', 'tide', 'ember', 'moss', 'riso', 'phosphor'];
/** The dot sizes shuffle steps through. A spinner is too small for more than one. */
const pitches: Record<ComponentEntry['id'], number[]> = { text: [], thinking: [], handoff: [], steer: [], check: [], slow: [], about: [], earlier: [], diff: [], prompt: [], reply: [], tools: [], ask: [], inbox: [], calls: [], agents: [], image: dotSizes, progress: [3, 4, 5], skeleton: [5, 6, 8], spinner: [2], task: [] };

const changes = [rearrange, crumble, dust, liquid, halftone, resolution];
const words = ['Sending', 'Sent', '2 need you', 'Nothing needs you', '$1,204.50', '$1,310.75'];
const states: [ThinkingState, string][] = [['thinking', 'Thinking'], ['waiting', 'Waiting'], ['done', 'Done'], ['failed', 'Failed']];
/** What it says it is doing, and from which second. */
const doing: [number, string][] = [[0, 'Thinking'], [3, 'Reading the error'], [6.5, 'Searching for the same mistake'], [10, 'Choosing a fix']];
const THOUGHTS = `Six errors, and all of them are about lists that come from the page. The code spreads them with [...list].

That works in the browser. It fails in the check because this project leaves DOM.Iterable out of its settings, so TypeScript doesn’t know that these lists can be spread.

I could add the setting. But people copy this component into their own projects, and theirs may leave it out too. Array.from works with both, so I’ll change the code and not the settings.`;
/** One thought from beginning to end. The shape is large on one side, and on the other it is as an app would show it. */
function Thoughts({ plain, motion }: { plain: boolean; motion: boolean }) {
  const theme = useContext(Themed);
  const stage = useRef<HTMLDivElement>(null), begun = useRef(0), [mark, setMark] = useState<ThinkingMark>(alive), [state, setState] = useState<ThinkingState>('thinking'), [at, setAt] = useState(0), [run, setRun] = useState(0), [open, setOpen] = useState(true);
  const LONG = 14, words = THOUGHTS.split(/(?<=\s)/), going = state === 'thinking';
  useEffect(() => {
    let timer = 0;
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watch.disconnect(); setState(motion ? 'thinking' : 'done'); setAt(motion ? 0 : LONG); begun.current = Date.now() - (motion ? 0 : LONG * 1000);
      if (motion) timer = window.setInterval(() => { const seconds = (Date.now() - begun.current) / 1000; setAt(Math.min(LONG, seconds)); if (seconds >= LONG) { clearInterval(timer); setState(was => was === 'thinking' ? 'done' : was); } }, 100);
    }, { threshold: 0.3 });
    watch.observe(stage.current!);
    return () => { watch.disconnect(); clearInterval(timer); };
  }, [motion, run]);
  const says = going ? [...doing].reverse().find(([from]) => at >= from)![1] : undefined, thoughts = words.slice(0, Math.round(words.length * Math.max(0, Math.min(1, (at - 1.5) / (LONG - 3))))).join('') || undefined;
  const shared = { state, since: begun.current || Date.now(), until: (begun.current || Date.now()) + LONG * 1000, thoughts, open, onOpenChange: setOpen, children: says };
  return <div ref={stage} className="demo-thinking" data-plain={plain || undefined}>
    {!plain && <div className="demo-shape"><DitherMark mark={mark} state={state} doing={says} size={236} colors={theme} /><div className="demo-shapes" role="group" aria-label="Shape">{[alive, ...creatures, ...marks.slice(1)].map(each => <button key={each.name} aria-pressed={each === mark} aria-label={each.name} title={each === alive ? 'All of them' : each.name} onClick={() => setMark(each)}><DitherMark mark={each} state="idle" material="dots" size={48} colors={theme} /></button>)}</div></div>}
    <div className="demo-thought">{plain ? <Thinking {...shared} /> : <DitherThinking {...shared} mark={mark} colors={theme} />}
      <div className="demo-tools"><div className="segmented" role="group" aria-label="State">{states.map(([id, name]) => <button key={id} aria-pressed={id === state} onClick={() => { if (id === 'thinking') setRun(n => n + 1); else setState(id); }}>{name}</button>)}</div></div></div>
  </div>;
}
/** One text that keeps changing, in the way that is picked. */
function Words({ motion }: { motion: boolean }) {
  const [change, setChange] = useState(rearrange), [by, setBy] = useState<'letter' | 'word'>('letter'), [at, setAt] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!motion || !stage.current) return;
    let timer = 0;
    const watch = new IntersectionObserver(([entry]) => { clearInterval(timer); if (entry.isIntersecting) timer = window.setInterval(() => setAt(n => n + 1), 2200); });
    watch.observe(stage.current);
    return () => { clearInterval(timer); watch.disconnect(); };
  }, [motion, change, by]);
  const next = () => setAt(n => n + 1);
  return <div ref={stage} className="demo-words"><button className="demo-word" onClick={next} aria-label="Change the text"><Morph change={change} by={by}>{words[at % words.length]}</Morph></button>
    <div className="demo-tools"><div className="segmented" role="group" aria-label="Way to change">{changes.map(each => <button key={each.name} aria-pressed={each === change} onClick={() => { setChange(each); next(); }}>{each.name}</button>)}</div>
      <div className="segmented" role="group" aria-label="What changes"><button aria-pressed={by === 'letter'} onClick={() => { setBy('letter'); next(); }}>Letters</button><button aria-pressed={by === 'word'} onClick={() => { setBy('word'); next(); }}>Words</button></div></div></div>;
}

const models: PromptOption[] = [{ id: 'opus', name: 'Opus 5.6', detail: 'Hard problems', colors: ['#ffc044', '#ea5a1f'] }, { id: 'sonnet', name: 'Sonnet 5.6', detail: 'Everyday work', colors: ['#4cc3c8', '#2b56d8'] }, { id: 'haiku', name: 'Haiku 5.5', detail: 'Quick answers', colors: ['#a5d25a', '#268a4c'] }];
const sources: PromptOption[] = [
  { id: 'text', name: 'dither-text.tsx', detail: 'registry/default' }, { id: 'loader', name: 'dither-loader.tsx', detail: 'registry/default' }, { id: 'box', name: 'prompt-box.tsx', detail: 'registry/default' },
  { id: 'guide', name: 'COPY-GUIDE.md', detail: 'docs' }, { id: 'motion', name: 'MOTION-PRINCIPLES.md', detail: 'docs' },
];
const commands: PromptOption[] = [{ id: 'explain', name: 'explain', detail: 'Say what this code does' }, { id: 'review', name: 'review', detail: 'Look for mistakes in the last change' }, { id: 'commit', name: 'commit', detail: 'Write the message and commit' }];
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;
/** No model is connected to this page. The answer says what the box handed over. */
const answerTo = ({ text, files, model }: PromptMessage) => [
  `The box handed over ${text ? count(text.length, 'character') : 'no text'}${files.length ? ` and ${count(files.length, 'file')} (${files.map(file => file.name).join(', ')})` : ''}, for ${models.find(each => each.id === model)?.name}.`,
  'In your app this is where the answer would come in, a few words at a time, and the button below would stop it.',
].join(' ');
type Said = { id: number; mine: boolean; text: string; files?: string[]; model?: string; stopped?: boolean };
const hello: Said = { id: 0, mine: false, text: 'Write something below. No model is connected here, so the answer is what the box handed over.' };
function Prompt({ plain }: { plain: boolean }) {
  const Drawn = plain ? PromptBox : DitherPromptBox, Answered = plain ? StreamingReply : DitherStreamingReply, [said, setSaid] = useState<Said[]>([hello]), [busy, setBusy] = useState(false), timer = useRef(0), next = useRef(0), log = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearInterval(timer.current), []);
  // The newest words stay in view while the answer grows.
  useEffect(() => { const el = log.current; if (!el) return; const watch = new ResizeObserver(() => el.scrollTo({ top: el.scrollHeight })); Array.from(el.children).slice(-2).forEach(child => watch.observe(child)); return () => watch.disconnect(); }, [said.length]);
  const send = (message: PromptMessage) => {
    const words = answerTo(message).split(' '), id = next.current += 2;
    let shown = 0;
    setBusy(true);
    setSaid(all => [...all, { id: id - 1, mine: true, text: message.text, files: message.files.map(file => file.name) }, { id, mine: false, text: '', model: message.model }]);
    timer.current = window.setInterval(() => {
      // It thinks for a moment before the first word.
      if (++shown < 8) return;
      const text = words.slice(0, shown - 7).join(' ');
      setSaid(all => all.map(each => each.id === id ? { ...each, text } : each));
      if (shown - 7 >= words.length) { clearInterval(timer.current); setBusy(false); }
    }, 90);
  };
  const stop = () => { clearInterval(timer.current); setBusy(false); setSaid(all => all.map((each, i) => i === all.length - 1 ? { ...each, stopped: true } : each)); };
  return <div className="demo-chat">
    <div className="demo-log" ref={log} role="log" aria-label="Conversation" tabIndex={0}>{said.map((each, i) => each.mine ? <div key={each.id} className="demo-mine">{!!each.files?.length && <small>{each.files.join(', ')}</small>}{each.text}</div> : <Answered key={each.id} text={each.text} copy={each.id > 0} streaming={busy && i === said.length - 1} stopped={each.stopped} {...(plain ? {} : { colors: models.find(model => model.id === each.model)?.colors })} />)}</div>
    <Drawn onSend={send} busy={busy} onStop={stop} models={models} mentions={sources} commands={commands} files placeholder="Write a message, @ for a file, / for a command" />
  </div>;
}

/** A question and its answer. The pieces come in the way a model sends them, and the first one starts when it can be seen. */
function Reply({ plain, motion }: { plain: boolean; motion: boolean }) {
  const theme = useContext(Themed);
  const stage = useRef<HTMLDivElement>(null), timer = useRef(0), [at, setAt] = useState(0), [text, setText] = useState(''), [going, setGoing] = useState(true), [stopped, setStopped] = useState(false), [doing, setDoing] = useState<string>(), [lost, setLost] = useState(false);
  const answer = ANSWERS[at];
  const ask = (next: number, again = false) => {
    clearTimeout(timer.current); setLost(false); setAt(next); setDoing(ANSWERS[next].doing[0]); setText(''); setStopped(false); setGoing(true);
    const { text: whole, pause, drops } = ANSWERS[next], half = pause ? whole.indexOf(pause.before) : whole.length, first = pieces(whole.slice(0, half)), parts = [...first, ...pieces(whole.slice(half))]; let i = 0, sent = 0;
    const more = () => { const part = parts[i++]; if (!part) { setGoing(false); return; } if (!again && drops && sent >= whole.indexOf(drops)) { setGoing(false); setLost(true); return; } sent += part.text.length; setDoing(undefined); setText(all => all + part.text); if (pause && i === first.length) { timer.current = window.setTimeout(() => { setDoing(pause.doing); timer.current = window.setTimeout(more, 2200); }, 700); return; } timer.current = window.setTimeout(more, part.after); };
    timer.current = window.setTimeout(more, 1800);
  };
  const stop = () => { clearTimeout(timer.current); setGoing(false); setStopped(true); };
  useEffect(() => {
    if (!motion) { clearTimeout(timer.current); setText(ANSWERS[0].text); setGoing(false); return; }
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watch.disconnect(); ask(0); } }, { threshold: 0.35 });
    watch.observe(stage.current!);
    return () => { watch.disconnect(); clearTimeout(timer.current); };
  }, [motion]);
  const Drawn = plain ? StreamingReply : DitherStreamingReply;
  return <div ref={stage} className="demo-answer"><div className="demo-asked"><div className="demo-mine">{answer.ask}</div>{going && <button className="button subtle" onClick={stop}>Stop</button>}</div>
    <Drawn {...(plain ? {} : { colors: theme })} text={text} streaming={going} status={going ? doing : undefined} stopped={stopped} error={lost ? 'The connection was lost.' : undefined} sources={answer.sources} suggestions={answer.next} onSuggest={asked => ask(ANSWERS.findIndex(each => each.ask === asked))} onRetry={() => ask(at, true)} onRate={() => {}} />
  </div>;
}

/** An answer that needs six tools first. It starts when it can be seen. */
function Tools({ plain, motion }: { plain: boolean; motion: boolean }) {
  const theme = useContext(Themed);
  const stage = useRef<HTMLDivElement>(null), timers = useRef<number[]>([]), [calls, setCalls] = useState<ToolCall[]>([]), [text, setText] = useState(''), [going, setGoing] = useState(true);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const done = (begun: number): ToolCall[] => STEPS.map(({ from, to, failed, ...step }) => ({ ...step, state: failed ? 'failed' : 'done', start: begun + from, end: begun + to }));
  const run = () => {
    clear(); setCalls([]); setText(''); setGoing(true);
    const later = (ms: number, act: () => void) => timers.current.push(window.setTimeout(act, ms));
    for (const { from, to, failed, result, output, ...step } of STEPS) {
      later(from, () => setCalls(all => [...all, { ...step, state: 'running', start: Date.now() }]));
      // What a command writes comes in line by line.
      const lines = failed ? output!.split('\n') : [];
      lines.slice(0, -1).forEach((_, i) => later(from + (to - from) * (0.45 + 0.5 * i / lines.length), () => setCalls(all => all.map(each => each.id === step.id ? { ...each, output: lines.slice(0, i + 1).join('\n') } : each))));
      later(to, () => setCalls(all => all.map(each => each.id === step.id ? { ...each, state: failed ? 'failed' : 'done', result, output, end: Date.now() } : each)));
    }
    let at = Math.max(...STEPS.map(step => step.to)) + 1500;
    for (const part of pieces(SAID)) { later(at, () => setText(all => all + part.text)); at += part.after; }
    later(at, () => setGoing(false));
  };
  useEffect(() => {
    if (!motion) { clear(); setCalls(done(0)); setText(SAID); setGoing(false); return; }
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watch.disconnect(); run(); } }, { threshold: 0.35 });
    watch.observe(stage.current!);
    return () => { watch.disconnect(); clear(); };
  }, [motion]);
  const Drawn = plain ? StreamingReply : DitherStreamingReply, Calls = plain ? ToolCalls : DitherToolCalls;
  return <div ref={stage} className="demo-answer demo-tools-answer"><div className="demo-asked"><div className="demo-mine">{ASKED}</div></div>
    <Drawn {...(plain ? {} : { colors: theme })} text={text} streaming={going} onRetry={run}>{calls.length > 0 && <Calls calls={calls} {...(plain ? { mark: (call: ToolCall) => <ToolIcon tool={call.name} what={call.detail} size={18} play={call.state === 'running'} /> } : {})} />}</Drawn>
  </div>;
}

/** Publishing the charts package, as it went in this project on 27 December 2026. Nothing is run here: the page only plays what comes after each answer. */
function Ask({ plain, motion }: { plain: boolean; motion: boolean }) {
  const theme = useContext(Themed);
  const stage = useRef<HTMLDivElement>(null), timers = useRef<number[]>([]), [calls, setCalls] = useState<ToolCall[]>([]), [text, setText] = useState(''), [going, setGoing] = useState(true);
  const later = (ms: number, act: () => void) => timers.current.push(window.setTimeout(act, motion ? ms : 0)), clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const add = (call: ToolCall) => setCalls(all => [...all, call]), change = (id: string, to: Partial<ToolCall>) => setCalls(all => all.map(call => call.id === id ? { ...call, ...to } : call));
  const say = (words: string) => { let at = 500; for (const part of pieces(words)) { later(at, () => setText(all => all + part.text)); at += part.after; } later(at, () => setGoing(false)); };
  const run = () => {
    clear(); setCalls([]); setText(''); setGoing(true);
    later(700, () => add({ id: 'read', name: 'Read', detail: 'package.json', state: 'running' }));
    later(2000, () => change('read', { state: 'done', result: 'version 0.1.0' }));
    later(2700, () => add({ id: 'pack', name: 'Run', detail: 'npm pack', state: 'asking' }));
  };
  const answers: Record<string, (answer: PermissionAnswer, instead?: string) => void> = {
    pack: (answer, instead) => {
      if (answer === 'deny') { later(200, () => change('pack', { state: 'denied' })); later(1100, () => say(instead ? `I haven’t run it. You said: “${instead}”` : 'I haven’t made the file, and nothing was published.')); return; }
      later(350, () => change('pack', { state: 'running', start: Date.now() }));
      later(2300, () => change('pack', { state: 'done', result: '1 file', end: Date.now() }));
      later(3100, () => add({ id: 'publish', name: 'Run', detail: 'npm publish dither-charts-0.1.0.tgz --access public', state: 'asking' }));
    },
    publish: (answer, instead) => {
      if (answer === 'deny') { later(200, () => change('publish', { state: 'denied' })); later(1100, () => say(instead ? `I haven’t published it. You said: “${instead}”` : 'Nothing was published. The file is ready for when you want it.')); return; }
      later(350, () => change('publish', { state: 'running', start: Date.now() }));
      later(3200, () => { change('publish', { state: 'done', result: 'published', end: Date.now() }); say('Published. **dither-charts 0.1.0** is on npm, and anyone can add it with `npm install @unlocalhosted/dither-charts`.'); });
    },
  };
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watch.disconnect(); run(); } }, { threshold: 0.35 });
    watch.observe(stage.current!);
    return () => { watch.disconnect(); clear(); };
  }, [motion]);
  const Drawn = plain ? StreamingReply : DitherStreamingReply, Calls = plain ? ToolCalls : DitherToolCalls, Asks = plain ? Permission : DitherPermission;
  const asked = calls.map(call => call.state !== 'asking' ? call : { ...call, ask: call.id === 'pack' ? <Asks why="Makes the file that goes to npm." always="Always allow npm pack" onAnswer={answers.pack} /> : <Asks risky why="A published version can’t be replaced." onAnswer={answers.publish} /> });
  return <div ref={stage} className="demo-answer demo-tools-answer"><div className="demo-asked"><div className="demo-mine">Publish the charts package</div></div>
    <Drawn {...(plain ? {} : { colors: theme })} text={text} streaming={going} onRetry={run}>{calls.length > 0 && <Calls calls={asked} {...(plain ? { mark: (call: ToolCall) => <ToolIcon tool={call.name} what={call.detail} size={18} play={call.state === 'running'} /> } : {})} />}</Drawn>
  </div>;
}

/** Who made which chart on 4 November 2026, from this project's own logs. It is played 45 times as fast. */
const helpers = [
  { id: 'line', name: 'Line', agent: 'Line', file: 'line.html', back: 470, colors: ['#4cc3c8', '#2b56d8'] }, { id: 'calendar', name: 'Calendar', agent: 'Calendar', file: 'heatmap.html', back: 490, colors: ['#a5d25a', '#268a4c'] },
  { id: 'ranked', name: 'Ranked bars', agent: 'Ranked bars', file: 'ranked.html', back: 618, colors: ['#ff9db0', '#d6336c'] }, { id: 'donut', name: 'Donut', agent: 'Donut', file: 'donut.html', back: 640, colors: ['#ffd84d', '#c98a00'] },
] as const;
const verbs: Record<string, string> = { Read: 'Reading', Write: 'Writing', Edit: 'Editing', Screenshot: 'Looking at', Browser: 'Opening', Bash: 'Running', Report: 'Reporting on', Wait: 'Waiting', Think: 'Thinking' };
/** What an agent was doing at a moment of the run. */
const doingAt = (agent: string, second: number) => { const step = [...TEAM].reverse().find(each => each.agent === agent && each.start <= second); const tool = step?.tool ?? 'Think'; return step ? `${verbs[tool] ?? tool}${step.name ? ` ${step.name}` : ''}` : 'Starting'; };
const TOGETHER = 'All four are ready. The line chart and the calendar were back after **seven minutes**, and the ranked bars and the donut after about ten.';
/** One agent hands work to four others. */
function HandOff({ plain, motion }: { plain: boolean; motion: boolean }) {
  const theme = useContext(Themed);
  const stage = useRef<HTMLDivElement>(null), timers = useRef<number[]>([]), [calls, setCalls] = useState<ToolCall[]>([]), [text, setText] = useState(''), [going, setGoing] = useState(true);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const run = () => {
    clear(); setCalls([]); setText(''); setGoing(true);
    const later = (ms: number, act: () => void) => timers.current.push(window.setTimeout(act, ms)), set = (id: string, to: Partial<ToolCall>) => setCalls(all => all.map(call => call.id === id ? { ...call, ...to } : call));
    const when = (second: number) => 2600 + (second - 52) / 45 * 1000;
    later(600, () => setCalls([{ id: 'brief', name: 'Write', detail: 'the brief', state: 'running' }])); later(1700, () => set('brief', { state: 'done', result: '+74' }));
    helpers.forEach(({ id, name, agent, file, back, colors }, i) => {
      later(2600 + i * 240, () => setCalls(all => [...all, { id, name, detail: 'Starting', state: 'running', agent: { colors } }]));
      let said = ''; for (let second = 80; second < back; second += 14) { const now = doingAt(agent, second); if (now !== said) { said = now; later(when(second), () => set(id, { detail: now })); } }
      later(when(back), () => set(id, { state: 'done', detail: '', result: file }));
    });
    let at = when(640) + 1700; for (const part of pieces(TOGETHER)) { later(at, () => setText(all => all + part.text)); at += part.after; } later(at, () => setGoing(false));
  };
  useEffect(() => {
    if (!motion) { clear(); setCalls([{ id: 'brief', name: 'Write', detail: 'the brief', state: 'done', result: '+74' }, ...helpers.map(({ id, name, file, colors }) => ({ id, name, state: 'done' as const, result: file, agent: { colors } }))]); setText(TOGETHER); setGoing(false); return; }
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watch.disconnect(); run(); } }, { threshold: 0.35 });
    watch.observe(stage.current!);
    return () => { watch.disconnect(); clear(); };
  }, [motion]);
  const Drawn = plain ? StreamingReply : DitherStreamingReply, Calls = plain ? ToolCalls : DitherToolCalls;
  return <div ref={stage} className="demo-answer demo-tools-answer"><div className="demo-asked"><div className="demo-mine">Prototype four charts</div></div>
    <Drawn {...(plain ? {} : { colors: theme })} text={text} streaming={going} onRetry={run}>{calls.length > 0 && <Calls calls={calls} />}</Drawn>
  </div>;
}

const NOTES = [`**209 new icons.** The library has 298 now, and the new ones cover devices, shopping and places.

**Two more looks.** Every icon comes in color and in soft, next to dither and solid.

`, `**A changelog you can look at.** Every version shows its new icons, drawn, so you can see what changed.

**A page for the charts.** Thirteen charts, each with its code to copy.`, `

**Before you update:** the outline look is gone. If you use it, choose soft or solid first. Then run \`npm install dither-icons@0.3.0\`.`];
/** An answer that can be steered while it comes in, and that stops before it is finished. No model is connected: whatever is said makes it shorter. */
function Steer({ plain, motion }: { plain: boolean; motion: boolean }) {
  const theme = useContext(Themed);
  const stage = useRef<HTMLDivElement>(null), timer = useRef(0), extra = useRef<number[]>([]), queue = useRef<{ text: string; after: number }[]>([]), turned = useRef(false), next = useRef(0);
  const [text, setText] = useState(''), [going, setGoing] = useState(true), [part, setPart] = useState(0), [stopped, setStopped] = useState(false), [notes, setNotes] = useState<ReplyNote[]>([]);
  const clear = () => { clearTimeout(timer.current); extra.current.forEach(clearTimeout); extra.current = []; };
  const unread = useRef(0);
  const pump = () => { const piece = queue.current.shift(); if (!piece && unread.current) { timer.current = window.setTimeout(pump, 200); return; } if (!piece) { setGoing(false); setPart(n => n + 1); return; } setText(all => all + piece.text); timer.current = window.setTimeout(pump, motion ? piece.after * 2 : 0); };
  const run = () => { clear(); unread.current = 0; turned.current = false; setText(''); setNotes([]); setStopped(false); setPart(0); setGoing(true); queue.current = [...pieces(NOTES[0]), ...pieces(NOTES[1])]; timer.current = window.setTimeout(pump, motion ? 1500 : 0); };
  const more = () => { setGoing(true); setNotes([]); setStopped(false); queue.current = pieces(NOTES[2]); timer.current = window.setTimeout(pump, motion ? 700 : 0); };
  const say = (words: string) => {
    const id = `note ${next.current++}`; unread.current++; setNotes(all => [...all, { id, text: words }]);
    // It reads a message when it gets to it, and changes what comes next.
    extra.current.push(window.setTimeout(() => {
      unread.current--; setNotes(all => all.map(note => note.id === id ? { ...note, read: true } : note));
      if (!turned.current) { turned.current = true; const left = queue.current.map(piece => piece.text).join(''), end = left.indexOf('\n\n'); queue.current = [...pieces(left.slice(0, end < 0 ? undefined : end)), ...pieces(`\n\nYou said “${words}”, so here is the rest in short:\n\n- A changelog with pictures\n- A page with thirteen charts`)]; }
    }, 1900));
  };
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watch.disconnect(); run(); } }, { threshold: 0.35 });
    watch.observe(stage.current!);
    return () => { watch.disconnect(); clear(); };
  }, [motion]);
  const Drawn = plain ? StreamingReply : DitherStreamingReply, Box = plain ? PromptBox : DitherPromptBox;
  return <div ref={stage} className="demo-answer demo-steer"><div className="demo-asked"><div className="demo-mine">Write the release notes for 0.3.0</div></div>
    <Drawn {...(plain ? {} : { colors: theme })} text={text} streaming={going} stopped={stopped} notes={notes} onRetry={run} onContinue={!going && part === 1 ? more : undefined} />
    <div className="demo-steer-box">{going && !notes.length && part === 0 && <button className="button subtle" onClick={() => say('keep it short')}>Say “keep it short”</button>}
      <Box steer models={[{ ...models[0], colors: themed(theme) }]} busy={going} onStop={() => { clear(); setGoing(false); setStopped(true); }} onSend={({ text: words }) => { if (going) say(words); else run(); }} placeholder={going ? 'Say something while it works' : 'Write a message'} /></div>
  </div>;
}

/** Work that nobody has checked, and that can be taken back. */
function Checked({ plain, motion }: { plain: boolean; motion: boolean }) {
  const theme = useContext(Themed);
  const [check, setCheck] = useState<'none' | 'running' | 'passed'>('none'), [undone, setUndone] = useState(false), timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const Drawn = plain ? StreamingReply : DitherStreamingReply;
  return <div className="demo-answer demo-short"><div className="demo-asked"><div className="demo-mine">{ASKED}</div></div>
    <Drawn {...(plain ? {} : { colors: theme })} text={undone ? '' : SAID} check={undone ? undefined : { state: check, label: check === 'running' ? 'Running the type check' : check === 'passed' ? 'No type errors' : undefined }}
      onCheck={() => { setCheck('running'); timer.current = window.setTimeout(() => setCheck('passed'), motion ? 3200 : 600); }} onUndo={() => { clearTimeout(timer.current); setUndone(true); }}>
      {undone && <div className="demo-undone"><span>Undone. Both files are as they were.</span><button className="button subtle" onClick={() => { setUndone(false); setCheck('none'); }}>Bring it back</button></div>}
    </Drawn>
  </div>;
}

const BUILD = 'npm run build';
/** A command that takes longer than it usually does. The times are made up for this card. */
function Slow({ plain, motion }: { plain: boolean; motion: boolean }) {
  const theme = useContext(Themed);
  const stage = useRef<HTMLDivElement>(null), timers = useRef<number[]>([]), [calls, setCalls] = useState<ToolCall[]>([]), [text, setText] = useState(''), [going, setGoing] = useState(true);
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; }, later = (ms: number, act: () => void) => timers.current.push(window.setTimeout(act, ms));
  const say = (words: string) => { let at = motion ? 900 : 0; for (const part of pieces(words)) { later(at, () => setText(all => all + part.text)); at += motion ? part.after : 0; } later(at, () => setGoing(false)); };
  const end = (to: Partial<ToolCall>, words: string) => { clear(); setCalls(all => all.map(call => call.id === 'build' ? { ...call, ...to } : call)); say(words); };
  const run = () => {
    clear(); setText(''); setGoing(true); setCalls([{ id: 'read', name: 'Read', detail: 'package.json', state: 'done', result: '96 lines' }]);
    later(900, () => setCalls(all => [...all, { id: 'build', name: 'Run', detail: BUILD, state: 'running', start: Date.now(), usual: 3000 }]));
    later(17000, () => end({ state: 'done', result: 'no errors' }, 'The build is fine. It took much longer than usual this time.'));
  };
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watch.disconnect(); run(); } }, { threshold: 0.35 });
    watch.observe(stage.current!);
    return () => { watch.disconnect(); clear(); };
  }, [motion]);
  const Drawn = plain ? StreamingReply : DitherStreamingReply, Calls = plain ? ToolCalls : DitherToolCalls;
  return <div ref={stage} className="demo-answer demo-short"><div className="demo-asked"><div className="demo-mine">Does it still build?</div></div>
    <Drawn {...(plain ? {} : { colors: theme })} text={text} streaming={going} onRetry={run}>{calls.length > 0 && <Calls calls={calls} onStop={() => end({ state: 'stopped' }, 'I stopped the build before it finished, so I can’t say yet. I can start it again, or look at **what it was waiting for**.')} />}</Drawn>
  </div>;
}

const PROOF = `Keep **one** decoder for the whole answer. With \`stream: true\` it holds on to a character that was cut in half until the rest arrives.

Don’t slow the text down yourself. It comes in uneven pieces, and the reply lets them out at an even pace.`;
/** Words from an answer become part of the next question. */
function About({ plain }: { plain: boolean }) {
  const theme = useContext(Themed);
  const stage = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), [quote, setQuote] = useState(''), [sent, setSent] = useState<{ text: string; quote?: string } | null>(null);
  const pick = () => { const first = stage.current?.querySelector('.rp-body p'); if (!first) return; const range = document.createRange(); range.selectNodeContents(first); getSelection()?.removeAllRanges(); getSelection()?.addRange(range); };
  const Drawn = plain ? StreamingReply : DitherStreamingReply, Box = plain ? PromptBox : DitherPromptBox, look = plain ? {} : { colors: theme }, answer = <Drawn {...look} text={PROOF} />;
  return <div ref={stage} className="demo-answer demo-short demo-steer"><div className="demo-stack-chat"><div className="demo-asked"><div className="demo-mine">What is easy to miss?</div></div>
    {plain ? <AskAbout onAsk={setQuote}>{answer}</AskAbout> : <DitherAskAbout {...look} to={box} onAsk={setQuote}>{answer}</DitherAskAbout>}
    {sent && <><div className="demo-asked"><div className="demo-mine">{sent.quote && <q>{sent.quote}</q>}{sent.text}</div></div><Drawn {...look} text="No model is connected to this page. Your app gets the question and the quote together." copy={false} /></>}</div>
    <div className="demo-steer-box">{!quote && !sent && <button className="button subtle" onPointerDown={event => event.stopPropagation()} onClick={pick}>Select a sentence</button>}
      <div ref={box} style={{ width: '100%' }}><Box models={[{ ...models[0], colors: themed(theme) }]} quote={quote || undefined} onQuoteRemove={() => setQuote('')} onSend={({ text, quote }) => setSent({ text, quote })} placeholder={quote ? 'Ask about it' : 'Write a message'} /></div></div>
  </div>;
}

const TALK = [['Prototype four charts', 'Four agents made one each: a line, a calendar, ranked bars and a donut.'], ['Slow the line down, it rushes', 'Done. It now takes its time to draw, and it keeps still after that.'], ['And the calendar feels flat', 'The busy days have larger dots now, so a full week stands out from across the room.']];
/** The start of a chat folds away when it gets long. */
function Long({ plain, motion }: { plain: boolean; motion: boolean }) {
  const theme = useContext(Themed);
  const stage = useRef<HTMLDivElement>(null), timer = useRef(0), [folded, setFolded] = useState(false), Drawn = plain ? Earlier : DitherEarlier;
  const run = () => { clearTimeout(timer.current); setFolded(false); timer.current = window.setTimeout(() => setFolded(true), 2600); };
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watch.disconnect(); run(); } }, { threshold: 0.35 });
    watch.observe(stage.current!);
    return () => { watch.disconnect(); clearTimeout(timer.current); };
  }, [motion]);
  return <div ref={stage} className="demo-answer demo-short">
    <Drawn {...(plain ? {} : { colors: theme })} folded={folded} count={6} summary="Four charts exist: a line, a calendar, ranked bars and a donut. The line draws slowly, and the calendar has larger dots on busy days."><div className="demo-talk">{TALK.map(([mine, theirs]) => <div key={mine}><div className="demo-mine">{mine}</div><p>{theirs}</p></div>)}</div></Drawn>
    <div className="demo-talk"><div><div className="demo-mine">Use the same colors for all four</div><p>All four take their colors from one place now, so a change there reaches each of them.</p></div></div>
    <button className="button subtle demo-again" onClick={run}><Glyph name="replay" size={14} />Fold it again</button>
  </div>;
}

function Diff({ plain }: { plain: boolean }) {
  const [state, setState] = useState<DiffState>('proposed'), Drawn = plain ? CodeDiff : DitherCodeDiff;
  return <div className="demo-answer demo-short demo-diff"><Drawn file={DIFF_FILE} before={DIFF_BEFORE} after={DIFF_AFTER} state={state} onApply={() => setState('applied')} onReject={() => setState('rejected')} onUndo={() => setState('proposed')} /></div>;
}

/** What agents in this project really asked for, and what others were doing. Times start when the page opens. */
const day = (): InboxAgent[] => { const ago = (minutes: number) => Date.now() - minutes * 60000; return [
  { id: 'publish', name: 'Charts', task: 'Publish the charts package', state: 'needs-you', since: ago(14), call: { tool: 'Bash', name: 'npm publish dither-charts-0.1.0.tgz --access public' }, says: 'A published version can’t be replaced.', answers: [{ label: 'Allow', risky: true }, 'Deny'], blocks: 1 },
  { id: 'pixels', name: 'Pixels', task: 'Design the pixel material', state: 'needs-you', since: ago(8), says: 'How should pixel bars move when data changes?', suggests: 'Block by block', answers: ['Block by block', 'Drop in like Tetris', 'Smooth, snapped'] },
  { id: 'build', name: 'Builder', task: 'Build the site', state: 'failed', since: ago(3), call: { tool: 'Bash', name: 'npm run build', result: '5 type errors' }, says: 'Nothing can go live until this is fixed.' },
  { id: 'donut', name: 'Donut', task: 'Prototype the donut', state: 'working', since: ago(2), call: { tool: 'Edit', name: 'donut.html', result: '+31 −1' } },
  { id: 'calendar', name: 'Calendar', task: 'Prototype the calendar heatmap', state: 'working', since: ago(1), call: { tool: 'Screenshot', name: 'heatmap.html' } },
  { id: 'line', name: 'Line', task: 'Prototype the line chart', state: 'done', since: ago(6), call: { tool: 'Report', name: 'line.html', result: '+595' } },
]; };
/** Answers send an agent back to work, and it is done a little later. */
function Inbox({ motion, plain }: { motion: boolean; plain: boolean }) {
  const Drawn = plain ? AgentInbox : DitherAgentInbox;
  const [agents, setAgents] = useState<InboxAgent[]>();
  const timers = useRef<number[]>([]);
  useEffect(() => { setAgents(day()); const list = timers.current; return () => list.forEach(clearTimeout); }, []);
  const later = (ms: number, change: () => void) => timers.current.push(window.setTimeout(change, ms));
  const set = (id: string, to: Partial<InboxAgent>) => setAgents(all => all?.map(agent => agent.id === id ? { ...agent, blocks: 0, ...to, since: Date.now() } : agent));
  const answer = (id: string, said: string) => new Promise<void>(sent => later(motion ? 700 : 0, () => {
    sent();
    // What was allowed is what it does next.
    const next = id === 'publish' ? said === 'Allow' ? { tool: 'Bash', name: 'npm publish dither-charts-0.1.0.tgz' } : { tool: 'Message', name: `You said: ${said}` } : { tool: 'Edit', name: 'pixel.html' };
    later(1300, () => set(id, { state: 'working', call: next }));
    later(9000, () => set(id, { state: 'done', call: next }));
  }));
  return <div className="demo-inbox"><Drawn agents={agents} onAnswer={answer} onOpen={() => {}} animate={motion} /><button className="button subtle" onClick={() => { timers.current.forEach(clearTimeout); setAgents(day()); }}><Glyph name="replay" size={14} />Start again</button></div>;
}

/** How long these commands took in this project, in milliseconds. */
const earlier = {
  'npx tsc --noEmit': [460, 940, 1780, 2220, 3190, 3260, 3500, 3550, 3630, 3880, 4000, 4110, 4360, 4970, 5480, 5750, 6320, 6690, 6930, 7430, 7790, 8020, 8750, 10870, 13440],
  'npm test': [1200, 1500, 1500, 1700, 1700, 1700, 1800, 1800, 1900, 1900, 2000, 2800, 2800, 3700],
};
/** Three minutes of 4 November 2026, from this library's own session logs: what an agent ran while it wrote the motion system. Checks it ran in one command are a step each, so their times are close and not exact. */
const ran: (Omit<AgentCall, 'id' | 'start' | 'end'> & { ms: number })[] = [
  { tool: 'Write', what: 'motion.ts', ms: 800 },
  { tool: 'Write', what: 'travel.ts', ms: 7300 },
  { what: 'npx tsc --noEmit', result: '3 errors', failed: true, ms: 2100, output: "src/engine/travel.ts(58,53): error TS7006: Parameter 'a' implicitly has an 'any' type.\nsrc/engine/travel.ts(58,56): error TS7006: Parameter 'b' implicitly has an 'any' type.\nsrc/material/gooey.tsx(135,14): error TS2739: Type 'SpringConfig' is missing the following properties from type 'TravelConfig': grow, shrink, stagger" },
  { tool: 'Edit', what: 'travel.ts', ms: 200 },
  { what: 'npx tsc --noEmit', result: 'no errors', ms: 1500 },
  { what: 'npm test', result: '24 passed', ms: 2000, output: '> tsx --test tests/*.test.tsx tests/*.test.ts\n\nℹ pass 24\nℹ fail 0' },
  { tool: 'Write', what: 'motion.test.ts', ms: 2400 },
  { what: 'npm test', result: '1 of 29 failed', failed: true, ms: 1500, output: '> tsx --test tests/*.test.tsx tests/*.test.ts\n\n✖ gooey selection and landing fit their budgets (0.402042ms)\n  AssertionError [ERR_ASSERTION]: growth + landing beat\nℹ pass 28\nℹ fail 1' },
  { what: 'npx size-limit', result: '2 B over', failed: true, ms: 4800, output: '  dither material\n  Size limit: 2.5 kB\n  Size:       2.4 kB\n  gooey material\n  Package size limit has exceeded by 2 B\n  Size limit: 3000 B\n  Size:       3002 B' },
  { tool: 'Edit', what: 'motion.ts', ms: 2400 },
  { what: 'npm test', result: '29 passed', ms: 1700, output: '> tsx --test tests/*.test.tsx tests/*.test.ts\n\nℹ pass 29\nℹ fail 0' },
  { what: 'git commit', result: '5960c35', ms: 2200, output: '5960c35 feat: one motion system of roles and budgets; gooey re-timed on it' },
  // The one part that didn't happen: a type check that never ends, to show what that looks like.
  { what: 'npx tsc --noEmit', result: 'stopped', failed: true, ms: 24000, output: 'Stopped before it ended' },
];
/** The calls one after another. What a command wrote comes in line by line. */
function Calls({ motion, plain }: { motion: boolean; plain: boolean }) {
  const Drawn = plain ? AgentCalls : DitherAgentCalls;
  const [calls, setCalls] = useState<AgentCall[]>();
  const at = useRef(5), timers = useRef<number[]>([]), going = useRef<() => void>(() => {});
  useEffect(() => {
    const later = (ms: number, act: () => void) => timers.current.push(window.setTimeout(act, ms));
    const begin = () => { let start = Date.now() - 60000; return ran.slice(0, 5).map(({ ms, ...call }, i) => { start += 9000; return { ...call, id: `past ${i}`, start, end: start + ms }; }); };
    const run = () => {
      const turn = at.current++, { ms, result, failed, output, ...call } = ran[turn % ran.length], id = `run ${turn}`, lines = output?.split('\n') ?? [], stuck = ms > 20000;
      setCalls(all => [...(all ?? begin()).slice(-30), { ...call, id, start: Date.now() }]);
      const change = (to: Partial<AgentCall>) => setCalls(all => all?.map(each => each.id === id ? { ...each, ...to } : each));
      const end = () => { timers.current.forEach(clearTimeout); timers.current = []; change({ end: Date.now(), result, failed, output }); later(call.tool ? 900 : 2200, run); };
      going.current = end;
      if (!stuck) lines.slice(0, -1).forEach((_, i) => later(ms * (i + 1) / (lines.length + 1), () => change({ output: lines.slice(0, i + 1).join('\n') })));
      later(ms, end);
    };
    run();
    return () => { timers.current.forEach(clearTimeout); timers.current = []; };
  }, []);
  return <Drawn calls={calls} earlier={earlier} onStop={() => going.current()} animate={motion} />;
}

/** The logged run, played back while it is on screen. It starts over a few seconds after it ends. */
function Playback({ steps, title, window, speed = 6, motion, plain }: { motion: boolean; plain: boolean; steps: AgentStep[]; title: string; window: number; speed?: number }) {
  const Drawn = plain ? AgentRun : DitherAgentRun, stage = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(0);
  const [run, setRun] = useState(0);
  const at = useRef(0);
  const end = Math.max(...steps.map(step => step.end ?? 0));
  // Where nothing begins or ends for a while, such as a long think, time goes faster.
  const edges = useMemo(() => steps.flatMap(step => [step.start, step.end ?? 0]).sort((a, b) => a - b), [steps]);
  useEffect(() => { at.current = 0; setNow(0); }, [run]);
  useEffect(() => {
    // Without motion the finished run is shown.
    if (!motion) { at.current = end; setNow(end); return; }
    if (at.current >= end) at.current = 0;
    let frame = 0, before = 0, seen = false;
    const step = (time: number) => {
      if (before) at.current = Math.min(end, at.current + Math.min(100, time - before) / 1000 * speed * (edges.some(edge => edge > at.current - 4 && edge < at.current + 9) ? 1 : 7));
      before = time; setNow(at.current);
      if (seen && at.current < end) frame = requestAnimationFrame(step);
    };
    const watch = new IntersectionObserver(([entry]) => { cancelAnimationFrame(frame); seen = entry.isIntersecting; before = 0; if (seen && at.current < end) frame = requestAnimationFrame(step); });
    if (stage.current) watch.observe(stage.current);
    return () => { cancelAnimationFrame(frame); watch.disconnect(); };
  }, [run, motion, end, speed, edges]);
  const done = now >= end;
  // Only what an app would know by now: no step that is still to come, and no end for the one that is going on.
  const known = edges.filter(edge => edge <= now).length, soFar = useMemo(() => steps.filter(step => step.start <= now).map(step => step.end! > now ? { ...step, end: undefined, result: undefined, failed: undefined } : step), [steps, known]);
  useEffect(() => { if (!done || !motion) return; const timer = setTimeout(() => setRun(n => n + 1), 6000); return () => clearTimeout(timer); }, [done, motion]);
  return <div ref={stage} className="demo-run"><Drawn title={title} steps={soFar} now={now} running={!done} window={window} animate={motion} defaultOpen /></div>;
}

/** The same card for a team and for one agent on its own. */
function Runs({ motion, plain }: { motion: boolean; plain: boolean }) {
  const [team, setTeam] = useState(true);
  return <div className="demo-runs">
    {team ? <Playback key="team" motion={motion} plain={plain} steps={TEAM} title="Prototype four charts" window={40} /> : <Playback key="one" motion={motion} plain={plain} steps={ONE_AGENT} title="Prototype the line chart" window={70} />}
    <div className="segmented" role="group" aria-label="Whose run"><button aria-pressed={team} onClick={() => setTeam(true)}>Four agents</button><button aria-pressed={!team} onClick={() => setTeam(false)}>One agent</button></div>
  </div>;
}

/** An upload that arrives in uneven chunks, as real ones do. It can be held and it can fail, and it starts over a while after it ends. */
function Upload({ palette, pitch, motion, variant, onVariant, solid, onSolid }: Styled<ProgressVariant>) {
  const [value, setValue] = useState<number>(), [held, setHeld] = useState(false), [failed, setFailed] = useState(false), [run, setRun] = useState(0);
  const done = value === 100, busy = !done && !failed;
  useEffect(() => { setValue(undefined); setFailed(false); setHeld(false); }, [run]);
  useEffect(() => {
    if (!busy || held) return;
    // Nobody knows how large it is until the first piece is through.
    const timer = setTimeout(() => setValue(now => now === undefined ? 4 : Math.min(100, now + [9, 4, 13, 6, 2, 11, 7][Math.round(now) % 7])), value === undefined ? 1700 : 420 + value % 3 * 130);
    return () => clearTimeout(timer);
  }, [busy, held, value]);
  useEffect(() => { if (!done || !motion) return; const timer = setTimeout(() => setRun(n => n + 1), 5200); return () => clearTimeout(timer); }, [done, motion, run]);
  const says = failed ? 'Couldn’t upload' : done ? 'Uploaded' : held ? 'Held' : value === undefined ? 'Reading' : 'Uploading', number = value === undefined ? '–' : `${value}%`;
  const look = { palette, solid, animate: motion, ...(variant !== 'ring' && pitch !== 3 && { pitch: solid ? pitch * 0.77 : pitch }) }, bar = { label: `${says} ${PICTURE.name}`, value, state: failed ? 'failed' : held ? 'waiting' : undefined, variant, ...look } as const;
  return <div className="demo-stack">
    <div className="demo-buttons demo-top"><div className="segmented demo-styles" role="group" aria-label="Style of the progress">{bars.map(([id, name]) => <button key={id} aria-pressed={variant === id} onClick={() => onVariant(id)}>{name}</button>)}</div><Depth solid={solid} onSolid={onSolid} of="progress" /></div>
    <div className="demo-bar">{variant === 'ring' ? <div className="demo-ring"><DitherProgress {...bar} height={112}><b>{number}</b></DitherProgress><span>{says}<br />{PICTURE.name}</span></div> : <div className="demo-progress"><div><span>{says} {PICTURE.name}</span><b>{number}</b></div><DitherProgress {...bar} /></div>}</div>
    {variant === 'steps' ? <div className="demo-progress"><DitherProgress label="Release: 3 of 6, the tests failed" variant="steps" steps={['done', 'done', 'failed', 'skipped', 'loading', 'todo']} {...look} /><ol className="demo-steps">{['Install', 'Types', 'Tests', 'Preview', 'Upload', 'Tell the team'].map(step => <li key={step}>{step}</li>)}</ol></div>
      : <div className="demo-progress"><div><span>Film, loaded ahead</span><b>1:12 of 3:40</b></div><DitherProgress label="Film, 1 minute 12 of 3 minutes 40" value={72} max={220} buffer={158} height={solid ? 9 : 6} solid={solid} palette={palette} animate={false} /></div>}
    <div className="demo-buttons">{busy ? <><button className="button subtle" onClick={() => setHeld(!held)}><Glyph name={held ? 'play' : 'pause'} size={14} />{held ? 'Go on' : 'Hold'}</button><button className="button subtle" disabled={held || value === undefined} onClick={() => setFailed(true)}>Cut the line</button></> : <button className="button subtle" onClick={() => setRun(run + 1)}><Glyph name="replay" size={14} />{failed ? 'Try again' : 'Upload again'}</button>}</div>
  </div>;
}

const spins: [LoaderState, string][] = [['loading', 'Loading'], ['waiting', 'Waiting'], ['done', 'Done'], ['failed', 'Failed']];
function Spinners({ palette, motion, variant, onVariant, solid, onSolid }: Styled<SpinnerVariant>) {
  const [state, setState] = useState<LoaderState>('loading'), [value, setValue] = useState<number>();
  // It has gone round for a while when somebody finds out how long the work is.
  useEffect(() => { if (value === undefined) return; const timer = setTimeout(() => { if (value >= 1) { setState('done'); setValue(undefined); } else setValue(Math.min(1, value + [0.09, 0.16, 0.05, 0.21][Math.round(value * 100) % 4])); }, value >= 1 ? 300 : 460); return () => clearTimeout(timer); }, [value]);
  return <div className="demo-stack demo-center">
    <Depth solid={solid} onSolid={onSolid} of="spinner" />
    <div className="demo-rounds" role="group" aria-label="Style of the spinner">{rounds.map(([id, name]) => <button key={id} aria-pressed={variant === id} onClick={() => onVariant(id)}><DitherSpinner size={40} variant={id} solid={solid} palette={palette} animate={motion} label="" /><span>{name}</span></button>)}</div>
    <div className="demo-spinners">{[72, 48, 28, 16].map(size => <span key={size}><DitherSpinner size={size} variant={variant} solid={solid} state={state} value={value} palette={palette} animate={motion} label={size === 72 ? undefined : ''} /><small>{size}px</small></span>)}</div>
    <div className="demo-buttons"><div className="segmented" role="group" aria-label="State of the spinner">{spins.map(([id, name]) => <button key={id} aria-pressed={state === id && value === undefined} onClick={() => { setValue(undefined); setState(id); }}>{name}</button>)}</div>
      <button className="button subtle" disabled={value !== undefined} onClick={() => { setState('loading'); setValue(0.04); }}>Tell it how far</button></div>
  </div>;
}

type Network = 'quick' | 'slow' | 'broken';
const networks: [Network, string][] = [['quick', 'Quick'], ['slow', 'Slow'], ['broken', 'Broken']];
const BOOKS = ['Autumn Light', 'A Field Guide to Getting Lost', 'Invisible Cities', 'Piranesi', 'The Peregrine', 'The Snow Leopard', 'The Summer Book', 'Tinkers', 'Train Dreams'];
/** Three calls that go wrong in most apps, against a server that isn't there. The list says what became of each request. */
function Async({ palette, motion }: Demo) {
  const [network, setNetwork] = useState<Network>('slow'), [log, setLog] = useState<{ id: number; what: string; how: string }[]>([]), [words, setWords] = useState(''), ids = useRef(0), net = useRef(network);
  net.current = network;
  const note = (id: number, what: string, how: string) => setLog(all => [{ id, what, how }, ...all.filter(each => each.id !== id)].slice(0, 5));
  /** Answers after a while, and is really cancelled when nobody waits for it any more. */
  const ask = (what: string, signal: AbortSignal, each?: (share: number) => void) => new Promise<void>((resolve, reject) => {
    const id = ++ids.current, whole = net.current === 'quick' ? 50 : each ? 4200 : 900 + Math.random() * 1700, breaks = net.current === 'broken', began = Date.now(); note(id, what, 'sent');
    const beat = setInterval(() => { const share = (Date.now() - began) / whole; if (breaks && share > 0.45) { clearInterval(beat); note(id, what, 'failed'); reject(new Error('No answer')); return; } each?.(Math.min(1, share)); if (share >= 1) { clearInterval(beat); note(id, what, `answered in ${Date.now() - began} ms`); resolve(); } }, 40);
    signal.addEventListener('abort', () => { clearInterval(beat); note(id, what, 'cancelled'); });
  });
  const save = useTask(({ signal }) => ask('Save', signal), { again: 'ignore' });
  const search = useTask(async ({ signal }, text: string) => { await ask(`Search “${text}”`, signal); return { text, found: BOOKS.filter(book => book.toLowerCase().includes(text.toLowerCase())) }; });
  const upload = useTask(({ signal, report, tries }) => ask(tries ? `Upload, try ${tries + 1}` : 'Upload', signal, share => report(share)), { retries: 2 });
  const look = { palette, animate: motion };
  return <div className="demo-async">
    <div className="demo-buttons"><span>The network is</span><div className="segmented" role="group" aria-label="The network">{networks.map(([id, name]) => <button key={id} aria-pressed={network === id} onClick={() => setNetwork(id)}>{name}</button>)}</div></div>
    <div className="demo-calls">
      <section><h4>Press it five times</h4><button className="button subtle demo-saving" onClick={() => save.run()}><DitherSpinner size={18} task={save} animate={motion} label={{ loading: 'Saving', done: 'Saved', failed: 'Not saved' }} />{save.look === 'loading' ? 'Saving' : save.look === 'done' ? 'Saved' : save.look === 'failed' ? 'Try again' : 'Save'}</button><p>Only one request goes out.</p></section>
      <section><h4>Type fast</h4><label className="demo-find"><input value={words} onChange={event => { const text = event.target.value; setWords(text); if (text.trim()) search.run(text.trim()); else search.stop(); }} placeholder="A book, like the" aria-label="Find a book" /><DitherSpinner size={18} task={search.look === 'done' ? { look: 'idle' } : search} animate={motion} label={{ loading: 'Searching', done: '', failed: 'No answer' }} /></label><p>{!words.trim() || !search.data ? 'Only the last word counts.' : `${search.data.found.length} for “${search.data.text}”${search.data.found[0] ? `: ${search.data.found.slice(0, 2).join(', ')}` : ''}`}</p></section>
      <section><h4>Send something large</h4><DitherProgress label="Uploading" task={upload} {...look} /><div className="demo-buttons">{upload.state === 'loading' ? <button className="button subtle" onClick={upload.stop}>Stop</button> : <button className="button subtle" onClick={() => upload.run()}>{upload.state === 'failed' ? 'Try again' : 'Upload'}</button>}<span>{upload.look === 'waiting' ? 'Lost it. Trying again soon' : upload.look === 'failed' ? 'Three tries, no answer' : upload.value !== undefined && upload.state === 'loading' ? `${Math.round(upload.value * 100)}%` : ''}</span></div></section>
    </div>
    <ol className="demo-log-list" aria-label="Requests">{log.length ? log.map(each => <li key={each.id} data-how={each.how.split(' ')[0]}><span>{each.what}</span><b>{each.how}</b></li>) : <li><span>What becomes of each request is written here.</span></li>}</ol>
  </div>;
}

/** A post whose parts arrive one after the other, as they do from a slow server. */
function LoadingCard({ palette, pitch, motion }: Demo) {
  const [here, setHere] = useState(0), [run, setRun] = useState(0), stage = useRef<HTMLDivElement>(null);
  // It begins when somebody can see it.
  useEffect(() => { const watch = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { watch.disconnect(); setRun(1); } }, { threshold: 0.4 }); watch.observe(stage.current!); return () => watch.disconnect(); }, []);
  useEffect(() => { setHere(0); if (!run) return; const timers = [1500, 1900, 2700].map((after, i) => setTimeout(() => setHere(i + 1), after)); return () => timers.forEach(clearTimeout); }, [run]);
  const look = { palette, animate: motion };
  return <div ref={stage} className="demo-stack demo-center">
    <article className="demo-post">
      <header><DitherSkeleton circle height={44} loading={here < 1} {...look}><span className="demo-face" aria-hidden="true">MA</span></DitherSkeleton><DitherSkeleton lines={2} height={10} gap={10} loading={here < 1} {...look} style={{ maxWidth: 220 }}><strong>Mira Aldana</strong><small>Tuesday, 6:12</small></DitherSkeleton></header>
      <DitherSkeleton lines={3} loading={here < 2} {...look}><p>First light over the ridge. The fog lifted a little after six, and by seven the first people were on the path with their coffee. Nobody said much. It was still cold in the shade, and the birds had only just begun.</p></DitherSkeleton>
      <DitherSkeleton height={260} pitch={pitch} loading={here < 3} {...look}><img src={PICTURE.src} alt={PICTURE.alt} /></DitherSkeleton>
    </article>
    <div className="demo-buttons"><button className="button subtle" onClick={() => setRun(run + 1)}><Glyph name="replay" size={14} />Load again</button></div>
  </div>;
}

function Picture({ palette, pitch, motion, onPitch }: Demo & { onPitch: (pitch: number) => void }) {
  const [original, setOriginal] = useState(false);
  const [own, setOwn] = useState<{ src: string; name: string } | null>(null);
  const [notice, setNotice] = useState('');
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (own) URL.revokeObjectURL(own.src); }, [own]);
  function use(file?: File) {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setNotice(`${file.name} isn’t a picture. Choose a PNG, JPEG or WebP file.`); return; }
    setNotice(''); setOriginal(false); setOwn({ src: URL.createObjectURL(file), name: file.name });
  }
  return <div className="demo-picture" data-over={over || undefined} onDragOver={event => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={event => { event.preventDefault(); setOver(false); use(event.dataTransfer.files[0]); }}>
    <DitherImage src={own?.src ?? PICTURE.src} alt={own?.name ?? PICTURE.alt} palette={palette} pitch={pitch} original={original} animate={motion} lens lensRadius={84} className="demo-image" />
    <div className="demo-tools">
      <div className="segmented" role="group" aria-label="Dot size">{dotSizes.map(size => <button key={size} aria-pressed={size === pitch} onClick={() => onPitch(size)}>{size}px</button>)}</div>
      <label className="motion-toggle"><input type="checkbox" checked={original} onChange={event => setOriginal(event.target.checked)} /><span className="switch-track"><span /></span><span>Original</span></label>
      <span className="demo-own">{own && <button className="button subtle" onClick={() => { setOwn(null); setNotice(''); }}>Use the sunrise</button>}<button className="button subtle" onClick={() => input.current?.click()}>Choose a picture</button></span>
      <input ref={input} type="file" accept="image/*" hidden onChange={event => { use(event.target.files?.[0]); event.target.value = ''; }} />
    </div>
    {notice && <p role="alert" className="code-error">{notice}</p>}
  </div>;
}

/** Small enough to stand two in a row. Everything else is a scene of its own and gets the whole width. */
const small: ComponentEntry['id'][] = ['progress', 'spinner'];
const menu = (own: boolean): MenuSection[] => componentGroups.map(group => ({ id: group.id, title: group.name, mark: group.mark, items: group.ids.map(componentOf).map(entry => ({ id: entry.id, title: entry.name, href: own ? componentPath(entry) : `/components#${entry.id}` })) }));

/** The list of components, or with a `slug` the page of one: larger, with everything it can do, its code and its props. */
export default function ComponentsPage({ slug, alone = false }: { slug?: string; /** Only the card, for the docs. */ alone?: boolean }) {
  const { motion, setMotion } = useSite();
  const { navigate } = useRouter(), place = usePlace(componentGroups[0].id);
  const [palette, setPalette] = useState<PaletteName | null>(null);
  /** What shuffle or the dot size buttons have changed, by component. Picking a color above clears it. */
  const [changed, setChanged] = useState<Partial<Record<ComponentEntry['id'], Look>>>({});
  /** The components that are shown without dots. */
  const [plain, setPlain] = useState<Partial<Record<ComponentEntry['id'], boolean>>>({});
  const [bar, setBar] = useState<ProgressVariant>('bar'), [round, setRound] = useState<SpinnerVariant>('ring'), [solid, setSolid] = useState({ progress: false, spinner: false });
  /** The style in the code, left out when it is the one it has anyway. */
  const styleOf = (id: ComponentEntry['id']) => id !== 'progress' && id !== 'spinner' ? '' : `${id === 'progress' && bar !== 'bar' ? `\n  variant="${bar}"` : id === 'spinner' && round !== 'ring' ? `\n  variant="${round}"` : ''}${solid[id] ? '\n  solid' : ''}`;
  const page = pagedComponents.find(entry => componentSlug(entry) === slug);
  const asked = (entry: ComponentEntry) => styled(entry, !!plain[entry.id]);
  const lookOf = (id: ComponentEntry['id'], all = changed): Look => all[id] ?? { palette: palette ?? 'ember', pitch: defaultPitch(id) };
  const shuffle = (id: ComponentEntry['id']) => setChanged(all => {
    const look = lookOf(id, all), sizes = pitches[id], others = paletteNames.filter(name => name !== look.palette);
    return { ...all, [id]: { palette: others[Math.floor(Math.random() * others.length)], pitch: sizes[(sizes.indexOf(look.pitch) + 1) % sizes.length] } };
  });
  const drawn = {
    text: <Words motion={motion} />, thinking: <Thoughts plain={!!plain.thinking} motion={motion} />, prompt: <Prompt plain={!!plain.prompt} />, reply: <Reply plain={!!plain.reply} motion={motion} />, tools: <Tools plain={!!plain.tools} motion={motion} />, ask: <Ask plain={!!plain.ask} motion={motion} />, handoff: <HandOff plain={!!plain.handoff} motion={motion} />, steer: <Steer plain={!!plain.steer} motion={motion} />, check: <Checked plain={!!plain.check} motion={motion} />, slow: <Slow plain={!!plain.slow} motion={motion} />, about: <About plain={!!plain.about} />, earlier: <Long plain={!!plain.earlier} motion={motion} />, diff: <Diff plain={!!plain.diff} />, inbox: <Inbox motion={motion} plain={!!plain.inbox} />, calls: <Calls motion={motion} plain={!!plain.calls} />,
    agents: <Runs motion={motion} plain={!!plain.agents} />,
    progress: <Upload {...lookOf('progress')} motion={motion} variant={bar} onVariant={setBar} solid={solid.progress} onSolid={now => setSolid(all => ({ ...all, progress: now }))} />, spinner: <Spinners {...lookOf('spinner')} motion={motion} variant={round} onVariant={setRound} solid={solid.spinner} onSolid={now => setSolid(all => ({ ...all, spinner: now }))} />, task: <Async {...lookOf('task')} motion={motion} />, skeleton: <LoadingCard {...lookOf('skeleton')} motion={motion} />,
    image: <Picture {...lookOf('image')} motion={motion} onPitch={pitch => setChanged(all => ({ ...all, image: { ...lookOf('image', all), pitch } }))} />,
  };
  const card = (entry: ComponentEntry, where: 'list' | 'page' | 'example') => <article key={entry.id} className={`chart-card component-${entry.id}`} data-wide={where !== 'list' || !small.includes(entry.id) || undefined} aria-labelledby={`component-${entry.id}`} {...(where === 'list' && { id: entry.id, 'data-place': true, tabIndex: -1 })}>
    <div className="chart-stage"><CardHeader level={where === 'list' ? 'h3' : 'h2'} id={`component-${entry.id}`} title={where === 'page' ? 'Preview' : entry.name} caption={entry.caption} href={where === 'list' ? componentPath(entry) : undefined}><div className="card-actions">
      {entry.plain && <div className="segmented style-switch" role="group" aria-label={`${entry.name} style`}><button aria-pressed={!plain[entry.id]} onClick={() => setPlain(all => ({ ...all, [entry.id]: false }))}>Dithered</button><button aria-pressed={!!plain[entry.id]} onClick={() => setPlain(all => ({ ...all, [entry.id]: true }))}>Plain</button></div>}
      {pitches[entry.id].length > 0 && <ShuffleButton label={`Shuffle the ${entry.name.toLowerCase()}’s look`} onShuffle={() => shuffle(entry.id)} />}
      <CopyButton compact value={componentCode(asked(entry), lookOf(entry.id).palette, lookOf(entry.id).pitch, !!palette, styleOf(entry.id))} label={`Copy ${entry.name.toLowerCase()} React`} onError={() => where === 'list' ? navigate(`${componentPath(entry)}#add`) : document.getElementById('add')?.scrollIntoView()} />
    </div></CardHeader>{where === 'example' && <p className="demo-about">{entry.text}</p>}{drawn[entry.id]}</div>
  </article>;
  const colored = !page || pitches[page.id].length > 0 || themedComponents.includes(page.id);
  const controls = <div className="charts-bar">
    {colored && <PaletteMenu label="Component color" value={palette} onChange={value => { setPalette(value); setChanged({}); }} mixed />}
    <label className="motion-toggle"><input type="checkbox" aria-label="Component motion" checked={motion} onChange={event => setMotion(event.target.checked)} /><span className="switch-track"><span /></span><span>Motion {motion ? 'on' : 'off'}</span></label>
  </div>;
  const layout = (children: ReactNode) => <Themed.Provider value={palette ?? models[0].colors!}><div className="icons-page charts-page components-page">{children}</div></Themed.Provider>;
  if (!page) return layout(<>
    <div className="icons-top"><h1 data-page-heading tabIndex={-1}>Components</h1>{controls}</div>
    <div className="icons-layout"><SectionMenu label="Component sections" base="/components" sections={menu(false)} place={place} />
      <div className="icons-sections">{componentGroups.map(group => <section key={group.id} aria-labelledby={group.id}>
        <header><h2 id={group.id} data-place tabIndex={-1}>{group.name}</h2><p><b>{group.ids.length}</b><span className="sr-only">components</span></p></header>
        <div className="cards">{group.ids.map(id => card(componentOf(id), 'list'))}</div>
      </section>)}</div>
    </div>
  </>);
  if (alone) return <Themed.Provider value={palette ?? models[0].colors!}><div className="charts-page components-page component-alone"><div className="cards">{card(page, 'page')}{(componentExamples[page.id] ?? []).map(id => card(componentOf(id), 'example'))}</div></div></Themed.Provider>;
  const at = pagedComponents.indexOf(page), previous = pagedComponents[(at - 1 + pagedComponents.length) % pagedComponents.length], next = pagedComponents[(at + 1) % pagedComponents.length];
  const group = componentGroups.find(each => each.ids.includes(page.id))!, chosen = asked(page), look = lookOf(page.id);
  return layout(<div className="icons-layout"><SectionMenu label="Component sections" base="/components" sections={menu(true)} page={page.id} />
    <div className="icons-sections component-page">
      <nav className="page-eyebrow" aria-label="Breadcrumb"><Link href="/components">Components</Link><span aria-hidden="true">/</span><Link href={`/components#${group.id}`}>{group.name}</Link></nav>
      <div className="icon-top"><h1 data-page-heading tabIndex={-1}>{page.name}</h1><div className="page-pagination"><Link href={componentPath(previous)} className="icon-button" aria-label={`Previous component: ${previous.name}`}><Glyph name="back" /></Link><Link href={componentPath(next)} className="icon-button" aria-label={`Next component: ${next.name}`}><Glyph name="next" /></Link></div></div>
      <p className="component-lead">{page.text}</p>
      {controls}
      <div className="cards">{card(page, 'page')}{(componentExamples[page.id] ?? []).map(id => card(componentOf(id), 'example'))}</div>
      <div className="guide-article">
        <section><h2 id="add" tabIndex={-1}>Add it</h2><p>For projects that use shadcn. Anywhere else, <a href={`https://github.com/vijayksingh/dither-icons/blob/main/registry/default/${chosen.file}.tsx`} target="_blank" rel="noopener noreferrer">copy the file from GitHub</a>.</p>
          <CodeBlock value={addCommand(chosen.file)} title="Add" language="sh" /><CodeBlock value={componentCode(chosen, look.palette, look.pitch, !!palette, styleOf(page.id))} title={chosen.component} /></section>
        <Link className="button subtle component-docs" href={`/docs${componentPath(page)}`}><Glyph name="page" size={15} />Props and everything it does<Glyph name="arrow" size={14} /></Link>
      </div>
    </div>
  </div>);
}
