import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { DitherIcon } from '../src';
import { useSite } from './settings';

// ANIMATION STORYBOARD — site surfaces, separate from icon performances.
//    0ms: press acknowledges input; opened surface starts at 97% / +8px.
//  160ms: dismiss finishes, focus returns to the opening control.
//  280ms: opened surface settles; content never waits on an entrance.
// 2000ms: successful copy feedback returns to its resting label.
export const TIMING = { dismiss: 160, enter: 280, copied: 2000 };

const ICONS = { arrow: 'arrow-right', back: 'arrow-left', next: 'arrow-right', down: 'download', chevron: 'chevron-down', replay: 'retry', undo: 'undo', redo: 'redo', page: 'web-page', format: 'crop', adjust: 'sliders', presets: 'presets', palette: 'palette', text: 'text', play: 'play', pause: 'pause', copy: 'copy', check: 'check', close: 'close', search: 'search', sun: 'sun', moon: 'moon', code: 'code', menu: 'menu', shuffle: 'shuffle', github: 'github', x: 'x', linkedin: 'linkedin' } as const;
/** These follow a word instead of standing for an action, so they stay in the word's own color. */
const TRAILING: string[] = ['arrow', 'chevron'];

/**
 * An icon from the kit in one of the site's own buttons. It plays when the pointer or the keyboard reaches the button,
 * not only the few pixels of the icon. `size` is the size of the text it stands beside; in color it is drawn a little larger.
 */
export function Glyph({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) {
  const { motion } = useSite();
  const mark = useRef<SVGSVGElement>(null);
  // Before the icon looks for its trigger, which it does once it is on the page.
  useLayoutEffect(() => { mark.current?.closest('button, a, summary')?.classList.add('di-trigger'); }, []);
  const flat = TRAILING.includes(name);
  return <DitherIcon ref={mark} name={ICONS[name]} className="glyph" size={flat ? size : Math.max(18, size + 3)} texture={flat ? 'solid' : 'color'} animate={motion} active={name === 'check'} />;
}

export function CopyButton({ value, label = 'Copy code', compact = false, onError }: { value: string; label?: string; compact?: boolean; onError: () => void }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => { setCopied(false); clearTimeout(timer.current); }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true); clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), TIMING.copied);
    } catch { onError(); }
  }
  return <button type="button" className={`copy-button ${compact ? 'icon-button' : 'button subtle'}`} data-copied={copied} onClick={copy} aria-label={copied ? 'Copied to clipboard' : label}>
    <span className="copy-glyph" key={String(copied)}><Glyph name={copied ? 'check' : 'copy'} size={16} /></span>
    {!compact && <span>{copied ? 'Copied' : label}</span>}
    {compact && <span className="tooltip">{copied ? 'Copied!' : 'Copy'}</span>}
    <span className="sr-only" role="status">{copied ? `${label} copied to clipboard` : ''}</span>
  </button>;
}

/** Moves a demo to another look. */
export function ShuffleButton({ label, onShuffle }: { label: string; onShuffle: () => void }) {
  return <button type="button" className="shuffle-button icon-button" aria-label={label} onClick={onShuffle}>
    <Glyph name="shuffle" size={16} />
    <span className="tooltip">Shuffle</span>
  </button>;
}

export function Modal({ children, titleId, onClose, className = '', autoFocusClose = true }: { children: ReactNode; titleId: string; onClose: () => void; className?: string; autoFocusClose?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [closing, setClosing] = useState(false);
  const backdropDown = useRef(false);
  const [opener] = useState(() => document.activeElement as HTMLElement | null);
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    ref.current?.showModal(); document.body.style.overflow = 'hidden';
    ref.current?.querySelector<HTMLElement>(autoFocusClose ? '.modal-close' : '[data-dialog-autofocus]')?.focus({ preventScroll: true });
    return () => { clearTimeout(timer.current); document.body.style.overflow = previousOverflow; opener?.focus({ preventScroll: true }); };
  }, []);
  function close() {
    if (closing) return;
    setClosing(true);
    timer.current = setTimeout(onClose, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : TIMING.dismiss);
  }
  return <dialog ref={ref} aria-labelledby={titleId} className={`modal ${className}`} data-closing={closing} onCancel={event => { event.preventDefault(); close(); }} onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); } }} onPointerDown={event => { backdropDown.current = event.target === event.currentTarget; }} onClick={event => { if (backdropDown.current && event.target === event.currentTarget) close(); }}>
    <button className="icon-button modal-close" onClick={close} aria-label="Close dialog" autoFocus={autoFocusClose}><Glyph name="close" /></button>
    <div className="modal-surface">
      {children}
    </div>
  </dialog>;
}
