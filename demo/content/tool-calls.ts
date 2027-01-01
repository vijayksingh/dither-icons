import type { ToolCall } from '../../registry/default/tool-calls';

/** The night build of 28 December 2026 and its fix, from this project's own logs. The texts are real. The times are shorter, and the reads and the last check are put together here. */
export type Step = Omit<ToolCall, 'state' | 'start' | 'end'> & { from: number; to: number; failed?: boolean };
const errors = `registry/default/dither-prompt-box.tsx(42,21): error TS2488: Type 'DOMRectList' must have a '[Symbol.iterator]()' method that returns an iterator.
registry/default/dither-prompt-box.tsx(66,20): error TS2488: Type 'NodeListOf<Element>' must have a '[Symbol.iterator]()' method that returns an iterator.
registry/default/prompt-box.tsx(209,21): error TS2488: Type 'NodeListOf<HTMLElement>' must have a '[Symbol.iterator]()' method that returns an iterator.
registry/default/prompt-box.tsx(223,387): error TS2345: Argument of type 'FileList' is not assignable to parameter of type 'Iterable<File>'.
registry/default/prompt-box.tsx(228,365): error TS2345: Argument of type 'FileList' is not assignable to parameter of type 'Iterable<File>'.
registry/default/prompt-box.tsx(232,312): error TS2345: Argument of type 'never[] | FileList' is not assignable to parameter of type 'Iterable<File>'.`;
export const STEPS: Step[] = [
  { id: 'check', name: 'Run', detail: 'npx tsc --noEmit', from: 700, to: 4300, failed: true, result: '6 errors', output: errors },
  { id: 'box', name: 'Read', detail: 'registry/default/prompt-box.tsx', from: 5200, to: 6900, result: '240 lines' },
  { id: 'dots', name: 'Read', detail: 'registry/default/dither-prompt-box.tsx', from: 5450, to: 7500, result: '188 lines' },
  { id: 'lib', name: 'Read', detail: 'tsconfig.json', from: 5700, to: 6500, result: 'no DOM.Iterable' },
  { id: 'fix', name: 'Edit', detail: '2 files', from: 8300, to: 9900, result: '+4 −4', output: "- const lines = [...range.getClientRects()]\n+ const lines = Array.from(range.getClientRects())\n\n- const add = (list: Iterable<File>) => { const more = [...list];\n+ const add = (list: ArrayLike<File>) => { const more = Array.from(list);" },
  { id: 'again', name: 'Run', detail: 'npx tsc --noEmit', from: 10600, to: 14000, result: 'no errors' },
];
export const ASKED = 'The night build failed. Can you fix it?';
export const SAID = `Fixed. The build had **six type errors in two files**, all with one cause.

The project's \`tsconfig.json\` leaves out \`DOM.Iterable\`, so lists that come from the page can't be spread with \`[...list]\`. I used \`Array.from(list)\` instead. That works with or without the setting, so people who copy the prompt box don't have to change theirs.`;
