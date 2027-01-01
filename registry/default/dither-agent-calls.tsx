'use client';
import {CallsView, type AgentCallsProps, type CallTrackProps} from './dither-agent-parts';
import {dot, dots, rgb, useDots, WARNS, type RGB} from './dither-parts';

/* ─────────────────────────────────────────────────────────
 * AGENT CALLS: what is it running, and is it stuck?
 *
 * The command that runs now, what it writes, and a bar for how long it has
 * taken next to how long it usually takes. Past the longest run before it the
 * bar turns orange, and it can be stopped. Under it is a row for each call
 * before: the tool, what it was used on, what came of it and how long it took.
 *
 * Dots are only in the icons, and on the edge of the bar while it moves.
 * ───────────────────────────────────────────────────────── */

export type {AgentCall, AgentCallsProps} from './dither-agent-parts';

const DONE = rgb('#6e56cf'), LATE = rgb(WARNS), EDGE = 9;

function Track({at, longest, late, live, still}: CallTrackProps) {
  const [ref] = useDots(3, (paint, cols, now, dark) => {
    const head = Math.max(1, Math.round(at * cols)), past = Math.round(longest * cols), text: RGB = dark ? [237, 237, 239] : [28, 28, 30];
    for (let x = 0; x < cols; x++) for (let y = 0; y < 3; y++) {
      if ((x === 0 || x === cols - 1) && y !== 1) continue;
      if (x >= head) { paint(x, y, text, 18); continue; }
      const color = late && x >= past ? LATE : DONE, behind = head - 1 - x;
      paint(x, y, color, live ? 120 : 200);
      if (live && behind < EDGE && 1.1 * (1 - behind / EDGE) ** 1.4 + (still ? 0 : 0.12 * Math.sin(behind * 0.7 - now / 250 + y)) > dot(x, y)) paint(x, y, color);
    }
    return live && !still;
  }, [at, longest, late, live, still]);
  return <canvas ref={ref} aria-hidden="true" style={dots(3)}/>;
}

export function DitherAgentCalls(props: AgentCallsProps) {
  return <CallsView {...props} Track={Track}/>;
}
