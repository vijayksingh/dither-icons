'use client';
import {CallsView, type AgentCallsProps} from './dither-agent-parts';

/* ─────────────────────────────────────────────────────────
 * AGENT CALLS, plain: what is it running, and is it stuck?
 *
 * The same as DitherAgentCalls, without the dots.
 * ───────────────────────────────────────────────────────── */

export type {AgentCall, AgentCallsProps} from './dither-agent-parts';

export function AgentCalls(props: AgentCallsProps) {
  return <CallsView {...props}/>;
}
