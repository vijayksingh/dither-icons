import { useEffect, useRef, useState, type RefObject } from 'react';
import { DitherIcon } from '../src';
import { Link, useRouter } from './routing';
import { Glyph } from './ui';
import './pages/icons.css';

/**
 * Where the reader is, by the id of the section or group. The line that decides sits near the top of the window and
 * moves down over the last screen, so the short sections at the end get their turn. A place chosen in the menu stays
 * chosen until the page is scrolled.
 */
export function usePlace(first: string, content?: unknown) {
  const { route } = useRouter();
  const [place, setPlace] = useState(() => route.hash.slice(1) || first);
  const held = useRef<number | 'arriving' | null>(null);
  useEffect(() => {
    let frame = 0;
    function read() {
      frame = 0;
      if (held.current === 'arriving' || held.current !== null && Math.abs(scrollY - held.current) < 2) return;
      held.current = null;
      const end = document.documentElement.scrollHeight - innerHeight, last = Math.min(end, innerHeight), start = Math.min(160, innerHeight / 4);
      const line = start + (last > 0 ? Math.max(0, 1 - (end - scrollY) / last) : 0) * (innerHeight - start);
      const places = Array.from(document.querySelectorAll<HTMLElement>('[data-place]'));
      const reached = places.filter(item => item.getBoundingClientRect().top <= line).pop() ?? places[0];
      if (reached) setPlace(reached.id);
    }
    const scrolled = () => { frame ||= requestAnimationFrame(read); };
    scrolled();
    addEventListener('scroll', scrolled, { passive: true }); addEventListener('resize', scrolled);
    return () => { cancelAnimationFrame(frame); removeEventListener('scroll', scrolled); removeEventListener('resize', scrolled); };
  }, [content]);
  useEffect(() => {
    const chosen = decodeURIComponent(route.hash.slice(1));
    if (!chosen || route.restore || !document.getElementById(chosen)) return;
    held.current = 'arriving'; setPlace(chosen);
    // The router scrolls in the next frame. After that, the page is where the choice put it.
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(() => { held.current = scrollY; }); });
    return () => { cancelAnimationFrame(frame); held.current = null; };
  }, [route.key]);
  return place;
}

/** A menu scrolls by itself when it is longer than the window, and sideways on a phone. This keeps its current place in sight. */
export function useInSight(menu: RefObject<HTMLElement | null>, place: string) {
  useEffect(() => {
    const list = menu.current, link = Array.from(list?.querySelectorAll<HTMLElement>('[aria-current=page], [data-here], [aria-current]') ?? []).filter(each => each.offsetParent).sort((a, b) => Number(b.matches('[aria-current=page], [data-here]')) - Number(a.matches('[aria-current=page], [data-here]')))[0];
    if (!list || !link) return;
    const box = link.getBoundingClientRect(), frame = list.getBoundingClientRect();
    if (box.left < frame.left + 20 || box.right > frame.right - 20) list.scrollLeft += box.left - frame.left - 20;
    if (box.top < frame.top || box.bottom > frame.bottom - 20) list.scrollTop += box.top - frame.top - 60;
  }, [place]);
}

export type MenuSection = { id: string; title: string; mark: string; items: { id: string; title: string; href: string }[] };
/**
 * The menu beside the charts and the components, the same one the icons have: sections with their numbers, and the
 * names in each. There are few enough of them that every name is always there. `place` is what is being read, and
 * `page` the name whose own page this is.
 */
export function SectionMenu({ label, base, sections, place, page }: { label: string; base: string; sections: MenuSection[]; place?: string; page?: string }) {
  const menu = useRef<HTMLElement>(null), { navigate } = useRouter();
  const at = page ?? place, current = sections.find(section => section.id === at || section.items.some(item => item.id === at)) ?? sections[0];
  useInSight(menu, at ?? current.id);
  // On a phone the menu is a row, and there the section's names are a list to choose from.
  return <aside className="icons-menu">
    <label className="menu-names"><span className="sr-only">{label}</span><select value={current.items.some(item => item.id === at) ? at : ''} onChange={event => { const item = sections.flatMap(section => section.items).find(each => each.id === event.target.value); if (item) navigate(item.href); }}><option value="" disabled>{current.title}</option>{sections.map(section => <optgroup key={section.id} label={section.title}>{section.items.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</optgroup>)}</select><Glyph name="chevron" size={16} /></label>
    <nav ref={menu} aria-label={label}><ul>{sections.map(section => <li key={section.id}>
    <Link href={`${base}#${section.id}`} aria-current={section === current ? 'location' : undefined}><DitherIcon name={section.mark} size={20} texture="soft" animate={false} />{section.title}<small>{section.items.length}</small></Link>
    <div className="icons-groups" data-open><ul>{section.items.map(item => <li key={item.id}><Link href={item.href} data-here={item.id === at || undefined} aria-current={item.id === page ? 'page' : undefined}>{item.title}</Link></li>)}</ul></div>
  </li>)}</ul></nav></aside>;
}
