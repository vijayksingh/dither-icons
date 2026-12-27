import type { ReactNode } from 'react';
import { Link } from './routing';
import { Glyph } from './ui';

/** The top of a card, laid out like a chart's own header: a title and caption, with a number or an action at the right. */
export function CardHeader({ id, title, caption, value, unit, href, level: Heading = 'h2', children }: { level?: 'h2' | 'h3'; id?: string; title: string; caption: string; value?: number; unit?: string; href?: string; children?: ReactNode }) {
  return <header className="card-header">
    <div><Heading id={id}>{href ? <Link href={href}>{title}<Glyph name="arrow" size={14} /></Link> : title}</Heading><p>{caption}</p></div>
    {value !== undefined && <div className="card-number"><b>{value}</b><small>{unit}</small></div>}
    {children}
  </header>;
}
