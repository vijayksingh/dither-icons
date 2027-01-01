'use client';
import {RunView, type AgentRunProps} from './dither-agent-parts';

/* ─────────────────────────────────────────────────────────
 * AGENT RUN, plain: who is doing what, and who is waiting for whom?
 *
 * The same as DitherAgentRun, without the dots.
 * ───────────────────────────────────────────────────────── */

export type {AgentRunProps, AgentStep} from './dither-agent-parts';

export function AgentRun(props: AgentRunProps) {
  return <RunView {...props}/>;
}
