'use client';
import {InboxView, type AgentInboxProps} from './dither-agent-parts';

/* ─────────────────────────────────────────────────────────
 * AGENT INBOX: what is waiting for me?
 *
 * An agent stops for one of two things. It wants to do something and has to be
 * allowed, so the exact command or file is shown. Or it needs a decision, so
 * the question and its choices are shown. One is open at a time. The others
 * have a row each: who, on what task, and the call it is making now.
 *
 * Dots are only in the marks, the icons, and where something changes.
 * ───────────────────────────────────────────────────────── */

export type {AgentInboxProps, InboxAgent, InboxAnswer} from './dither-agent-parts';

export function DitherAgentInbox(props: AgentInboxProps) {
  return <InboxView {...props} dotted/>;
}
