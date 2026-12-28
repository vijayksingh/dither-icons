import {agentKit} from './agent-kit';
import {agents} from './agents';
import {calls} from './calls';
import {everyday} from './everyday';
import {makers} from './makers';
import {rest} from './rest';
import {standard} from './standard';
import {toolbars} from './toolbars';
import {work} from './work';
import type {Soft} from './kit';

/** The soft drawing of every icon, by its name. */
export const soft: Readonly<Record<string, Soft>> = {...everyday, ...standard, ...toolbars, ...rest, ...work, ...agents, ...agentKit, ...calls, ...makers};
