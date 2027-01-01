# Ask about this

Someone selects words in an answer and asks about them. It comes in two looks with the same props: `AskAbout`, one file that needs only React, and `DitherAskAbout`, where the words fly to the prompt box as dust.

```tsx
const box = useRef<HTMLDivElement>(null);
const [quote, setQuote] = useState('');

<DitherAskAbout to={box} onAsk={setQuote}>
  <DitherStreamingReply text={text} />
</DitherAskAbout>

<div ref={box}>
  <DitherPromptBox quote={quote} onQuoteRemove={() => setQuote('')} onSend={({text, quote}) => send(text, quote)} />
</div>
```

A button shows up above the selection, and below it on touch screens, where the phone puts its own menu above. Escape hides it. It works around any text, and only for a selection that is all inside.

| Prop | Meaning |
| --- | --- |
| `onAsk(quote)` | The words, on one line |
| `label` | What the button says. "Ask about this" if you leave it out |
| `to` | Dithered only: what the prompt box is in |
| `colors` | Dithered only: light and deep, as `#rrggbb` |

The words in the answer stay where they are. With reduced motion the quote appears at once.
