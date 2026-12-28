import { Suspense, lazy, memo, useState, type KeyboardEvent, type ReactNode } from 'react';
import { DitherIcon } from '../../src';
import { changelogIntro, packageOf, releaseDate, releaseId, releaseLinks, releases, type Release } from '../content/changelog';
import { iconSections } from '../content/icon-sections';
import { labelFor, textures } from '../model';
import { Link } from '../routing';
import { useSite } from '../settings';
import { Glyph } from '../ui';
import './changelog.css';
const ChangelogChart = lazy(() => import('./ChangelogChart'));

/** Names of props and values are written between backticks, as they are in CHANGELOG.md. */
const words = (text: string): ReactNode => text.split('`').map((part, index) => index % 2 ? <code key={index}>{part}</code> : part);
const Lines = ({ items }: { items: string[] }) => <ul className="changelog-lines">{items.map(item => <li key={item}>{words(item)}</li>)}</ul>;

const NewIcon = memo(function NewIcon({ name, motion, small = false, stop = true }: { name: string; motion: boolean; small?: boolean; stop?: boolean }) {
  return <Link href={`/icons/${name}`} className="changelog-icon di-trigger" aria-label={small ? labelFor(name) : undefined} tabIndex={stop ? undefined : -1}>
    <DitherIcon name={name} size={24} texture="soft" animate={motion} /><span aria-hidden={small || undefined}>{labelFor(name)}</span>
  </Link>;
});

/** One section's new icons. Tab stops once in each row, and the arrow keys move along it: a stop for each would be 209 of them. */
function Row({ title, names, motion }: { title: string; names: string[]; motion: boolean }) {
  const [at, setAt] = useState(0);
  function walk(event: KeyboardEvent<HTMLDivElement>) {
    const links = Array.from(event.currentTarget.querySelectorAll('a')), here = links.findIndex(link => link === event.target);
    const next = event.key === 'ArrowRight' ? here + 1 : event.key === 'ArrowLeft' ? here - 1 : event.key === 'Home' ? 0 : event.key === 'End' ? links.length - 1 : -1;
    if (event.metaKey || event.ctrlKey || event.altKey || !links[next]) return;
    event.preventDefault(); setAt(next); links[next].focus();
  }
  return <li><h4>{title} <small>{names.length}</small></h4><div role="group" aria-label={`${title}, ${names.length} new icons`} onKeyDown={walk}>{names.map((name, index) => <NewIcon key={name} name={name} motion={motion} small stop={index === at} />)}</div></li>;
}
function NewIcons({ names, motion }: { names: string[]; motion: boolean }) {
  if (names.length <= 12) return <div className="changelog-few">{names.map(name => <NewIcon key={name} name={name} motion={motion} />)}</div>;
  const rows = iconSections.map(section => ({ title: section.title, names: section.icons.map(icon => icon.name).filter(name => names.includes(name)) })).filter(row => row.names.length);
  return <ul className="changelog-many">{rows.map(row => <Row key={row.title} {...row} motion={motion} />)}</ul>;
}

/** One icon in each material, at the sizes they are made for. */
const Materials = ({ motion }: { motion: boolean }) => <div className="changelog-materials">{textures.map(texture => <button key={texture} className="di-trigger"><DitherIcon name="download" size={56} texture={texture} animate={motion} /><span>{texture}</span></button>)}</div>;

function Entry({ release }: { release: Release }) {
  const { motion } = useSite();
  const id = releaseId(release);
  return <li><article className="changelog-release" id={id} tabIndex={-1} aria-labelledby={`${id}-title`}>
    <header>
      <h2 id={`${id}-title`}><a href={`#${id}`}><span>Dither {release.kit}</span>{' '}<b>{release.version}</b></a></h2>
      <time dateTime={release.date}>{releaseDate(release)}</time>
      <p>{releaseLinks(release).map(link => <a key={link.label} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={`${packageOf(release)} ${release.version} ${link.label}, opens in a new tab`}>{link.label}</a>)}</p>
    </header>
    <div>
      <p className="changelog-summary">{release.summary}</p>
      {id === 'icons-0.3.1' && <Link className="changelog-more" href="/docs/charts">Read the chart docs<Glyph name="arrow" size={14} /></Link>}
      {id === 'icons-0.3.0' && <Materials motion={motion} />}
      {id === 'charts-0.1.0' && <><div className="changelog-chart"><Suspense fallback={null}><ChangelogChart /></Suspense></div><Link className="changelog-more" href="/charts">See the charts<Glyph name="arrow" size={14} /></Link></>}
      {release.breaking && <section className="changelog-breaking"><h3><DitherIcon name="warning" size={20} texture="soft" animate={false} />Before you update</h3><Lines items={release.breaking} /></section>}
      {!!release.changes.length && <section><h3 className={release.site ? undefined : 'sr-only'}>{release.site ? 'In the package' : 'What changed'}</h3><Lines items={release.changes} /></section>}
      {release.known && <section><h3>Known problems</h3><Lines items={release.known} /></section>}
      {release.site && <section><h3>On dithered.dev</h3><Lines items={release.site} /></section>}
      {release.icons && <section><h3 className={release.icons.length > 12 ? undefined : 'sr-only'}>{release.icons.length} new icons</h3><NewIcons names={release.icons} motion={motion} /></section>}
    </div>
  </article></li>;
}

export default function ChangelogPage() {
  return <div className="changelog-page">
    <div className="changelog-top"><h1 data-page-heading tabIndex={-1}>Changelog</h1><p>{changelogIntro}</p></div>
    <ol className="changelog-list">{releases.map(release => <Entry key={releaseId(release)} release={release} />)}</ol>
  </div>;
}
