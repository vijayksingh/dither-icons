import type { ReplySource } from '../../registry/default/streaming-reply';

/** Questions about this component, and answers written by hand. No model is connected to the page. */
export type Answer = { ask: string; doing: string[]; text: string; /** Where it stops to do something else, and what. */ pause?: { before: string; doing: string }; /** Where the connection drops the first time it is asked. */ drops?: string; sources?: ReplySource[]; next: string[] };
const streams: ReplySource = { title: 'Using readable streams', name: 'MDN', href: 'https://developer.mozilla.org/en-US/docs/Web/API/Streams_API/Using_readable_streams' };
const decoder: ReplySource = { title: 'TextDecoder', name: 'MDN', href: 'https://developer.mozilla.org/en-US/docs/Web/API/TextDecoder' };
const abort: ReplySource = { title: 'AbortController', name: 'MDN', href: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController' };

export const ANSWERS: Answer[] = [
  {
    ask: 'How do I show an answer while it is still coming in?', doing: ['Reading 2 pages'],
    text: `Read the response **as a stream** and keep adding to one string. Pass that string to the reply each time it grows. [1]

\`\`\`ts
const response = await fetch('/api/chat', { method: 'POST', body });
const reader = response.body.getReader();
const decoder = new TextDecoder();

for (;;) {
  const { done, value } = await reader.read();
  if (done) break;
  setText(text => text + decoder.decode(value, { stream: true }));
}
\`\`\`

Two things are easy to miss:

- Keep **one** decoder for the whole answer. With \`stream: true\` it holds on to a character that was cut in half until the rest arrives. [2]
- Don’t slow the text down yourself. It comes in uneven pieces, and the reply lets them out at an even pace.`,
    sources: [streams, decoder], next: ['How does someone stop it?', 'What if the connection drops halfway?'],
  },
  {
    ask: 'How does someone stop it?', doing: ['Reading 1 page'],
    text: `Give the request a signal, and abort it when they press Stop. [1]

\`\`\`ts
const request = new AbortController();
fetch('/api/chat', { method: 'POST', body, signal: request.signal });

stopButton.onclick = () => request.abort();
\`\`\`

The read that was waiting then fails with an \`AbortError\`. That isn’t a mistake to report. Set \`stopped\` on the reply, and the words that did arrive stay on the page.`,
    pause: { before: 'The read that was', doing: 'Looking up AbortError' }, sources: [abort], next: ['What if the connection drops halfway?', 'How do I show an answer while it is still coming in?'],
  },
  {
    ask: 'What if the connection drops halfway?', doing: ['Thinking'],
    text: `Keep what arrived and say what happened. Set \`error\` and pass \`onRetry\`, and the reply shows both under the text.

| What happened | What to set |
| --- | --- |
| It ended by itself | \`streaming={false}\` |
| Someone stopped it | \`stopped\` |
| It broke off | \`error="The connection was lost."\` |

To start over, empty the text first. The reply begins again from the first word.`,
    drops: '| Someone stopped it |',
    next: ['How does someone stop it?', 'How do I show an answer while it is still coming in?'],
  },
];
/** Pieces as a model sends them: uneven, with a pause here and there. */
export const pieces = (text: string) => { const out: { text: string; after: number }[] = []; for (let at = 0, i = 0; at < text.length; i++) { const size = [14, 5, 22, 9, 31, 7, 18][i % 7]; out.push({ text: text.slice(at, at += size), after: i % 17 === 16 ? 420 : [90, 40, 190, 60, 130][i % 5] }); } return out; };
