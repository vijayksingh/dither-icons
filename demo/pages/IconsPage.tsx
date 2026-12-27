import { memo, useDeferredValue, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { DitherIcon, definitions, type IconDefinition, type IconPalette, type Texture } from '../../src';
import { bestMatch, findSections, iconSections, type IconSection } from '../content/icon-sections';
import { labelFor, reactCode } from '../model';
import { MaterialControls } from '../PageParts';
import { Link, useRouter } from '../routing';
import { useSite } from '../settings';
import { CopyButton, Glyph } from '../ui';
import './icons.css';

const searched = () => new URLSearchParams(location.search).get('q') ?? '';
/** The search is part of the address: Back brings it back, and a search can be sent to someone. */
const withSearch = (query: string) => query.trim() ? `/icons?q=${encodeURIComponent(query.trim())}` : '/icons';

/**
 * Where the reader is, by the id of the section or group. The line that decides sits near the top of the window and
 * moves down over the last screen, so the short sections at the end get their turn. A place chosen in the menu stays
 * chosen until the page is scrolled.
 */
function usePlace(sections: IconSection[]) {
  const { route } = useRouter();
  const [place, setPlace] = useState(() => route.hash.slice(1) || iconSections[0].id);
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
  }, [sections]);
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

type Look = { texture: Texture; palette?: IconPalette; color: string; motion: boolean; onCopyFailed: (name: string) => void };
/** An icon and its name are one link. The copy button is drawn when the pointer or the keyboard first gets there: with it, the page would hold twice the drawings. */
const Cell = memo(function Cell({ name, drawn, texture, palette, color, motion, onCopyFailed }: Look & { name: string; drawn: boolean }) {
  const [reached, setReached] = useState(false);
  return <li className="icons-cell" onPointerEnter={() => setReached(true)} onFocus={() => setReached(true)}>
    <Link className="icons-link di-trigger" href={`/icons/${name}`} data-route-focus={`icon-${name}`}><span className="icons-art">{drawn && <DitherIcon name={name} size={48} texture={texture} palette={palette} animate={motion} />}</span><span>{labelFor(name)}</span></Link>
    {reached && <CopyButton compact value={reactCode(name, 48, texture, color, motion, palette)} label={`Copy ${labelFor(name)} React`} onError={() => onCopyFailed(name)} />}
  </li>;
});

/**
 * A row of names is there from the start, so jumping to a section lands where it should. Its drawings come when it is
 * within a screen of the window: all of them are some 30,000 shapes, and drawing them at once held the page back by seconds.
 */
const Group = memo(function Group({ icons, ready, ...look }: Look & { icons: IconDefinition[]; ready: boolean }) {
  const [near, setNear] = useState(ready);
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    if (near || !list.current) return;
    const watch = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) setNear(true); }, { rootMargin: '100% 0px' });
    watch.observe(list.current);
    return () => watch.disconnect();
  }, [near]);
  return <ul ref={list}>{icons.map(icon => <Cell key={icon.name} name={icon.name} drawn={near} {...look} />)}</ul>;
});

/** The arrow keys move over the grid as it is drawn: sideways to the neighbour, up and down to the nearest icon in the next row. */
function walk(event: KeyboardEvent<HTMLElement>) {
  if (event.metaKey || event.ctrlKey || event.altKey || !(event.target instanceof HTMLElement) || !event.target.matches('.icons-link')) return;
  const links = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('.icons-link')), at = links.indexOf(event.target), here = event.target.getBoundingClientRect();
  let next: HTMLElement | undefined;
  if (event.key === 'ArrowRight') next = links[at + 1];
  else if (event.key === 'ArrowLeft') next = links[at - 1];
  else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    const down = event.key === 'ArrowDown';
    const boxes = links.map(link => ({ link, box: link.getBoundingClientRect() })).filter(({ box }) => down ? box.top > here.top + 4 : box.top < here.top - 4);
    const row = (down ? Math.min : Math.max)(...boxes.map(({ box }) => box.top));
    next = boxes.filter(({ box }) => Math.abs(box.top - row) < 4).sort((a, b) => Math.abs(a.box.left - here.left) - Math.abs(b.box.left - here.left))[0]?.link;
  } else return;
  if (next) { event.preventDefault(); next.focus({ preventScroll: true }); next.scrollIntoView({ block: 'nearest', behavior: 'instant' }); }
}

export default function IconsPage() {
  const { texture, inkPalette, color, motion } = useSite();
  const { route, navigate } = useRouter();
  const [query, setQuery] = useState(searched);
  const [notice, setNotice] = useState('');
  const [copyFailed] = useState(() => (name: string) => { navigate(`/icons/${name}`); });
  const field = useRef<HTMLInputElement>(null), menu = useRef<HTMLElement>(null);
  const asked = useDeferredValue(query), searching = !!asked.trim();
  const sections = useMemo(() => findSections(asked), [asked]);
  const shown = sections.filter(section => section.icons.length), total = shown.reduce((sum, section) => sum + section.icons.length, 0);
  const place = usePlace(sections);
  const current = shown.find(section => section.id === place || section.groups.some(group => group.id === place)) ?? shown[0];

  useEffect(() => { setQuery(searched()); }, [route.key]);
  useEffect(() => { setNotice(searching ? `${total} ${total === 1 ? 'icon' : 'icons'} for ${asked.trim()}` : ''); }, [asked, total]);
  useEffect(() => {
    function slash(event: globalThis.KeyboardEvent) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || document.querySelector('dialog[open]')) return;
      event.preventDefault(); field.current?.focus();
    }
    document.addEventListener('keydown', slash);
    return () => document.removeEventListener('keydown', slash);
  }, []);
  // The menu scrolls by itself when it is longer than the window, and sideways on a phone. It keeps the current place in sight.
  useEffect(() => {
    const list = menu.current, link = list?.querySelector<HTMLElement>('[aria-current]');
    if (!list || !link) return;
    const box = link.getBoundingClientRect(), frame = list.getBoundingClientRect();
    if (box.left < frame.left + 20 || box.right > frame.right - 20) list.scrollLeft += box.left - frame.left - 20;
    if (box.top < frame.top || box.bottom > frame.bottom - 20) list.scrollTop += box.top - frame.top - 60;
  }, [place, current]);

  function search(value: string) {
    setQuery(value);
    history.replaceState(history.state, '', withSearch(value));
    // A new search starts at its first result, wherever the page was.
    const top = document.querySelector('.icons-layout')!.getBoundingClientRect().top + scrollY - 24;
    if (scrollY > top) scrollTo({ top, behavior: 'instant' });
  }
  const clear = () => { search(''); field.current?.focus(); };
  const to = (id: string) => `${withSearch(query)}#${id}`;

  return <div className="icons-page">
    <div className="icons-top"><h1 data-page-heading tabIndex={-1}>Icons</h1><MaterialControls /></div>
    <div className="icons-layout">
      <aside className="icons-menu">
        <div className="search-field"><Glyph name="search" size={17} /><input ref={field} type="search" aria-label="Search icons" placeholder="Find an icon…" autoComplete="off" value={query} onChange={event => search(event.target.value)} onKeyDown={event => {
          if (event.key === 'Escape') search('');
          if (event.key === 'ArrowDown') { event.preventDefault(); document.querySelector<HTMLElement>('.icons-link')?.focus(); }
          const best = event.key === 'Enter' && query.trim() && bestMatch(query, findSections(query));
          if (best) navigate(`/icons/${best.name}`);
        }} />{query ? <button className="icon-button" onClick={clear} aria-label="Clear search"><Glyph name="close" size={15} /></button> : <kbd aria-hidden="true">/</kbd>}</div>
        <nav ref={menu} aria-label="Icon sections"><ul>{sections.map(section => {
          const open = section === current && !searching, named = iconSections.find(item => item.id === section.id)!.groups.length > 1;
          return <li key={section.id} data-empty={!section.icons.length || undefined}>
            {section.icons.length ? <Link href={to(section.id)} aria-current={open ? 'location' : undefined}><DitherIcon name={section.mark} size={20} texture="soft" animate={false} />{section.title}<small>{section.icons.length}</small></Link> : <span><DitherIcon name={section.mark} size={20} texture="soft" animate={false} />{section.title}<small>0</small></span>}
            {named && !searching && <div className="icons-groups" data-open={open || undefined}><ul>{section.groups.map(group => <li key={group.id}><Link href={to(group.id)} data-here={place === group.id || undefined}>{group.title}<small>{group.icons.length}</small></Link></li>)}</ul></div>}
          </li>;
        })}</ul></nav>
      </aside>
      <div className="icons-sections" data-searching={searching || undefined} onKeyDown={walk}>
        {shown.map(section => <section key={`${section.id}${searching}`} aria-labelledby={section.id}>
          <header><h2 id={section.id} data-place tabIndex={-1}>{section.title}</h2><p><b>{section.icons.length}</b><span className="sr-only">{section.icons.length === 1 ? 'icon' : 'icons'}</span></p></header>
          {(searching ? [{ ...section, groups: undefined }] : section.groups).map(group => <div key={group.id} className="icons-group">
            {group.id !== section.id && <h3 id={group.id} data-place tabIndex={-1}>{group.title}</h3>}
            <Group icons={group.icons} ready={searching ? total < 40 : group.id === sections[0].groups[0].id} texture={texture} palette={inkPalette ?? undefined} color={color} motion={motion} onCopyFailed={copyFailed} />
          </div>)}
        </section>)}
        {!shown.length && <div className="icons-none"><DitherIcon name="search" size={56} texture={texture} animate={false} /><h2>No icons for “{asked.trim()}”</h2><p>All {definitions.length} icons are searched by name, section and use. Try another word, such as “save” or “error”.</p><button className="button subtle" onClick={clear}>Show all icons</button></div>}
      </div>
    </div>
    <span className="sr-only" role="status">{notice}</span>
  </div>;
}
