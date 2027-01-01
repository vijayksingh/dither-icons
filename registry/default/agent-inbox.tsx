'use client';
import {InboxView, type AgentInboxProps} from './dither-agent-parts';

/* ─────────────────────────────────────────────────────────
 * AGENT INBOX, plain: what is waiting for me?
 *
 * The same as DitherAgentInbox, without the dots.
 * ───────────────────────────────────────────────────────── */

export type {AgentInboxProps, InboxAgent, InboxAnswer} from './dither-agent-parts';

export function AgentInbox(props: AgentInboxProps) {
  return <InboxView {...props}/>;
}
