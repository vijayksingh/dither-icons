import { chartDocs } from './chart-docs';
import { chartDocPages } from './chart-docs-pages';
import { componentDocs } from './component-docs';
import { docs, type Doc } from './docs';

/** Every docs page with its words: the icons', the charts', then the components'. The page, its Markdown and its copy for readers without JavaScript use this. */
export const allDocs: Doc[] = [...docs, ...chartDocs.map(({ slug, title, description }) => {
  const sections = chartDocPages[slug];
  if (!sections) throw new Error(`${slug} has no words in chart-docs-pages.ts.`);
  return { slug, title, description, sections };
}), ...componentDocs];
