import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadEnv } from 'vite';
import { ownWords, readable } from '../demo/content/readable';
import { siteName } from '../demo/content/kit';
import { sharePages, injectSocial, siteOrigin } from '../demo/content/social';
const origin = siteOrigin(process.env.SITE_URL || loadEnv('production', process.cwd(), 'SITE_').SITE_URL);
const root = new URL('../site-dist/', import.meta.url);
const template = readFileSync(new URL('index.html',root),'utf8');
const EMPTY = '<div id="root"></div>';
if (template.split(EMPTY).length !== 2) throw new Error('Expected site-dist/index.html to contain a single empty #root for the readable copy.');
// `<path>.html` and not `<path>/index.html`: Pages answers the second with a redirect to the address with a slash,
// so every address in the sitemap and every canonical link led to another one.
for (const page of sharePages) {
  const file = new URL(page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`,root);
  mkdirSync(dirname(fileURLToPath(file)),{recursive:true});
  writeFileSync(file,injectSocial(template,page,origin).replace(EMPTY,() => `<div id="root">${readable(page)}</div>`));
}
// With a 404.html Pages answers 404 for an address without a page, and no longer the homepage. The app still starts there.
const lost = injectSocial(template,{...sharePages[0],title:`Page not found | ${siteName}`,description:'No page exists at this address.'},origin).replace(/\s*<link rel="canonical"[^>]*>/,'').replace('</head>','<meta name="robots" content="noindex" /></head>');
writeFileSync(new URL('404.html',root),lost);
// The last line: for a few hours the charts were installed from a file on this site, and a lockfile may still point at it.
writeFileSync(new URL('_redirects',root),'/docs/ai /ai 301\n/unlocalhosted-dither-charts-0.1.0.tgz https://registry.npmjs.org/@unlocalhosted/dither-charts/-/dither-charts-0.1.0.tgz 302\n');
console.log(`Generated ${sharePages.length} crawler-readable HTML entries for ${origin}.`);

// The day a page's own words last changed. The live site publishes a fingerprint and a date for each page, and every
// build compares with it, so a rebuild changes no date. When the live file can't be read, the sitemap has no dates:
// search engines stop reading dates that are made up.
type Dates = Record<string, { words: string; changed: string }>;
const before = await fetch(`${origin}/site-dates.json`,{signal:AbortSignal.timeout(8000)}).then(async response => response.status === 404 || !/json/.test(response.headers.get('content-type') ?? '') ? {} : response.ok ? await response.json() as Dates : null).catch(() => null);
const today = new Date().toISOString().slice(0,10);
const dates: Dates = before ? Object.fromEntries(sharePages.map(page => {
  const words = createHash('sha256').update(`${page.title}\n${ownWords(page)}`).digest('hex').slice(0,16), was = before[page.path];
  return [page.path,was?.words === words ? was : { words, changed: today }];
})) : {};
if (before) writeFileSync(new URL('site-dates.json',root),`${JSON.stringify(dates)}\n`);

writeFileSync(new URL("robots.txt", root), `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`);
writeFileSync(new URL("sitemap.xml", root), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${sharePages.map(page => `<url><loc>${origin}${page.path}</loc>${dates[page.path] ? `<lastmod>${dates[page.path].changed}</lastmod>` : ''}</url>`).join("")}</urlset>`);
// The public file that lets Footfall tell Bing when a page changes (IndexNow).
writeFileSync(new URL('c95069fbe989c22769a317dc9983f768.txt',root),'c95069fbe989c22769a317dc9983f768');
