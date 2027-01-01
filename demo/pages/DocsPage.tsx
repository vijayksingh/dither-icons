import { Suspense, lazy, useState, type ComponentType } from 'react';
import { DitherIcon } from '../../src';
import { allDocs } from '../content/all-docs';
import { propRows } from '../content/chart-props';
import { docLabel, docPath, type Block } from '../content/docs';
import { CardHeader } from '../CardHeader';
import { Materials } from '../Materials';
import { useSite } from '../settings';
import { CodeBlock, DirectoryLayout, NextGuide, PageHeading } from '../PageParts';
import { Link } from '../routing';
import { Glyph } from '../ui';
import { packageDownloadUrl } from '../model';
import './docs.css';

// The charts are a package of their own, so only the pages that draw one load it.
const ChartExample = lazy(() => import('../ChartExample'));
// Found by its file, so the site also builds from a checkout that doesn't have it yet.
const componentsPage = Object.values(import.meta.glob<{ default: ComponentType<{ slug?: string; alone?: boolean }> }>('./ComponentsPage.tsx'))[0];
const ComponentsPage = componentsPage ? lazy(componentsPage) : null;

/** Text with `code` and [links](/docs) in it. A link within the site doesn't reload the page. */
function Marked({ text }: { text: string }) {
  return <>{text.split(/(`[^`]+`|\[[^\]]+\]\([^)]+\))/g).map((part, index) => {
    if (part.startsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    const link = /^\[(.+)\]\((.+)\)$/.exec(part);
    return link ? <Link key={index} href={link[2]}><Marked text={link[1]} /></Link> : part;
  })}</>;
}

function LiveExample({ kind }: { kind: 'textures' | 'button' | 'replay' }) {
  const { motion } = useSite();
  const [replay, setReplay] = useState(0);
  return <div className="guide-live-example"><div className="guide-card"><CardHeader level="h3" title="Live example" caption="Hover, focus or tap" />
    <div className="guide-demo"><button className="example-action di-trigger" onClick={() => setReplay(value => value + 1)}><DitherIcon name={kind === 'replay' ? 'sparkles' : 'download'} size={36} replayKey={replay} animate={motion} /><span>{kind === 'replay' ? 'Replay animation' : 'Preview download'}</span></button></div>
  </div></div>;
}
function DocBlock({ block }: { block: Block }) {
  switch (block.type) {
    case 'text': return <p><Marked text={block.text} /></p>;
    case 'note': return <aside className="guide-note"><p><Marked text={block.text} /></p></aside>;
    case 'code': return <CodeBlock value={block.value} title={block.title} language={block.language} />;
    case 'list': return <ul className="guide-list">{block.items.map(item => <li key={item}><Marked text={item} /></li>)}</ul>;
    case 'table': return <div className="guide-table-wrap" tabIndex={0} aria-label="Scrollable reference table"><table><thead><tr>{block.columns.map(column => <th key={column}>{column}</th>)}</tr></thead><tbody>{block.rows.map((row, at) => <tr key={at}>{row.map((cell, index) => <td key={index}><Marked text={cell} /></td>)}</tr>)}</tbody></table></div>;
    case 'image': return <Materials level="h3" label={block.alt} />;
    case 'demo': return <LiveExample kind={block.kind} />;
    case 'example': return <Suspense fallback={<div className="chart-example-loading" role="status">Loading the chart…</div>}><ChartExample file={block.file} controls={block.controls} /></Suspense>;
    case 'component': return ComponentsPage && <Suspense fallback={<div className="chart-example-loading" role="status">Loading the component…</div>}><ComponentsPage slug={block.slug} alone /></Suspense>;
    case 'props': return <dl className="props-list">{propRows(block).map(row => <div key={row.name}>
      <dt><code>{row.name}</code>{row.required && <small>required</small>}</dt>
      <dd><code>{row.type}</code>{row.default && <span className="prop-default">Default: {row.default}</span>}<p><Marked text={row.text} /></p></dd>
    </div>)}</dl>;
  }
}
export default function DocsPage({ slug }: { slug: string }) {
  const doc = allDocs.find(item => item.slug === slug)!;
  const next = allDocs[allDocs.indexOf(doc) + 1];
  return <DirectoryLayout>
    <PageHeading title={doc.title} description={doc.description} />
    <div className="doc-reading-layout"><article className="guide-article">
      {slug === 'installation' && <a href={packageDownloadUrl} download className="button primary guide-download"><Glyph name="down" size={16} />Download React package</a>}
      {doc.sections.map(section => <section key={section.id} id={section.id}><h2><a href={`#${section.id}`}>{section.title}<span aria-hidden="true">#</span></a></h2>{section.blocks.map((block, i) => <DocBlock key={i} block={block} />)}</section>)}
      <div className="guide-source-link"><a href={`/docs/${slug || 'introduction'}.md`} download><Glyph name="code" size={15} />Download this page as Markdown<Glyph name="down" size={14} /></a></div>
      <NextGuide href={next ? docPath(next.slug) : '/ai'} label={next ? docLabel(next) : 'For AI agents'} />
    </article><aside className="page-toc" aria-label="On this page"><span>On this page</span>{doc.sections.map(section => <a href={`#${section.id}`} key={section.id}>{section.title.replace(/^\d+\. /, '')}</a>)}<a href={slug.startsWith('charts') ? '/llms-charts.txt' : slug.startsWith('components') ? '/llms-components.txt' : '/llms-full.txt'} className="toc-agent">Read with your agent<Glyph name="arrow" size={12} /></a></aside></div>
  </DirectoryLayout>;
}
