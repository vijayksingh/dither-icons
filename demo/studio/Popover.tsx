import {useEffect, useRef, type ReactNode} from 'react';

/**
 * A non-modal panel anchored to its trigger (the element whose
 * `aria-controls` names this id). Focus moves in on open; Escape closes and
 * returns focus to the trigger; a press outside closes, except on the
 * trigger itself, which toggles.
 */
export function Popover({id, label, placement = 'above', wide = false, onClose, children}: {
  id: string; label: string; placement?: 'above' | 'below' | 'below-end'; wide?: boolean;
  onClose: () => void; children: ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const element = panel.current!;
    const trigger = document.querySelector<HTMLElement>(`[aria-controls="${id}"]`);
    const first = element.querySelector<HTMLElement>('input:checked, [aria-pressed="true"], button, input, [tabindex="0"]');
    (first ?? element).focus({preventScroll: true});

    const keys = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      close.current();
      trigger?.focus({preventScroll: true});
    };
    const outside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!element.contains(target) && !trigger?.contains(target)) close.current();
    };
    document.addEventListener('keydown', keys);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', keys);
      document.removeEventListener('pointerdown', outside);
    };
  }, [id]);

  return <div ref={panel} id={id} className="studio-popover" role="dialog" aria-label={label} tabIndex={-1}
    data-placement={placement} data-wide={wide || undefined}>
    {children}
  </div>;
}
