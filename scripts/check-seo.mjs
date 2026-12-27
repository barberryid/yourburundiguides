// Run after npm run build. Analyse the static files a crawler receives, without a browser.
import { readFileSync, readdirSync } from 'node:fs';
import { parse } from 'parse5';

const origin = 'https://www.yourburundiguides.com';
const files = new Set(readdirSync('dist', { recursive:true }).map(f => f.replaceAll('\\', '/')));
const read = file => readFileSync('dist/' + file, 'utf8');
const errors = [];
const fail = (route, message) => errors.push(`${route} — ${message}`);
const pages = new Map(), titles = new Map(), descriptions = new Map();
const internal = [], assets = new Set();
const excluded = new Set(['/admin/', '/404.html']);

function* walk(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes ?? []) yield* walk(child);
}
const attr = (node,key) => node?.attrs.find(a => a.name === key)?.value;
const text = node => node?.value ?? (node?.childNodes ?? []).map(text).join('');
function unique(route, map, value, field) {
  if (!value?.trim()) fail(route, 'Missing ' + field);
  else if (map.has(value)) fail(route, `Duplicate ${field} with ${map.get(value)}`);
  else map.set(value, route);
}
function asset(route, path) {
  if (!path) return fail(route, 'Missing media URL');
  const url = new URL(path, origin + route);
  if (url.origin !== origin) return;
  const file = decodeURIComponent(url.pathname.slice(1));
  if (!files.has(file)) fail(route, 'Missing file ' + file);
  assets.add(file);
}

for (const file of files) {
  if (!file.endsWith('.html')) continue;
  const route = '/' + file.replace(/(^|\/)index\.html$/, '$1');
  const nodes = [...walk(parse(read(file)))];
  const tags = name => nodes.filter(n => n.tagName === name);
  const meta = name => attr(tags('meta').find(n => (attr(n,'name') || attr(n,'property')) === name), 'content');
  if (excluded.has(route) !== /noindex/i.test(meta('robots') || '')) fail(route,'Unexpected indexing directive');
  if (excluded.has(route)) continue;
  const ids = nodes.map(n => attr(n,'id')).filter(Boolean);
  if (new Set(ids).size !== ids.length) fail(route,'Duplicate HTML IDs');
  pages.set(route, new Set(ids));
  for (const tag of ['title','h1']) {
    if (tags(tag).length !== 1 || !text(tags(tag)[0]).trim()) fail(route, 'Expected one ' + tag);
  }
  unique(route, titles, text(tags('title')[0]), 'title');
  unique(route, descriptions, meta('description'), 'description');
  if (tags('meta').filter(n => attr(n,'name') === 'description').length !== 1) fail(route,'Expected one description');
  const canonicals = tags('link').filter(n => attr(n,'rel') === 'canonical');
  if (canonicals.length !== 1 || attr(canonicals[0],'href') !== origin + route || meta('og:url') !== origin + route)
    fail(route, 'Canonical or social URL mismatch');
  for (const name of ['og:title','og:description','og:image:alt','twitter:card','twitter:image:alt']) {
    if (!meta(name)?.trim()) fail(route,'Missing ' + name);
  }
  asset(route, meta('og:image'));
  if (meta('og:image') !== meta('twitter:image')) fail(route,'Inconsistent social preview images');
  for (const img of tags('img')) {
    if (attr(img,'alt') === undefined || !attr(img,'width') || !attr(img,'height')) fail(route,'Missing image text or dimensions');
    asset(route,attr(img,'src'));
    const srcset = attr(img,'srcset');
    if (srcset) for (const candidate of srcset.split(',')) asset(route,candidate.trim().split(/\s+/)[0]);
  }
  const data = tags('script').filter(n => attr(n,'type') === 'application/ld+json').flatMap(n => JSON.parse(text(n)));
  const byType = type => data.filter(obj => obj['@type'] === type);
  if (!data.some(obj => obj['@id'] === origin + route + '#webpage')) fail(route,'Missing page schema');
  const crumbs = byType('BreadcrumbList')[0]?.itemListElement ?? [];
  if (route !== '/' && (crumbs.length < 2 || crumbs.at(-1)?.item !== origin + route)) fail(route,'Invalid breadcrumbs');
  if (/^\/blog\/[^/]+\/$/.test(route) && !byType('BlogPosting').length) fail(route,'Missing article schema');
  for (const video of tags('video')) {
    const src = attr(video,'src'), poster = attr(video,'poster');
    asset(route,src);
    asset(route,poster);
    if (!byType('VideoObject').some(v => v.name && v.uploadDate && v.contentUrl === new URL(src,origin).href &&
      v.thumbnailUrl === new URL(poster,origin).href)) fail(route,'Video metadata does not match the player');
  }
  for (const a of tags('a')) {
    const href = attr(a,'href');
    if (!href) continue;
    const target = new URL(href, origin + route);
    if (target.origin === origin) internal.push([route,target]);
  }
}

const locs = file => [...read(file).matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
const urls = locs('sitemap-index.xml').flatMap(url => locs(new URL(url).pathname.slice(1)));
if (!read('robots.txt').includes('Sitemap: ' + origin + '/sitemap-index.xml')) fail('robots.txt','Missing sitemap');
if (new Set(urls).size !== urls.length) fail('sitemap','Duplicate URLs');
for (const url of urls) if (url !== origin + new URL(url).pathname || !pages.has(new URL(url).pathname)) fail('sitemap','Unexpected URL ' + url);
for (const route of pages.keys()) if (!urls.includes(origin + route)) fail(route,'Missing from sitemap');
const reachable = new Set(['/']);
for (const from of reachable) {
  for (const [source, target] of internal) if (from === source && pages.has(target.pathname)) reachable.add(target.pathname);
}
for (const route of pages.keys()) if (!reachable.has(route)) fail(route,'No link path from the home page');
for (const [route,url] of internal) {
  const ids = pages.get(url.pathname);
  if (!ids && !files.has(decodeURIComponent(url.pathname.slice(1)))) fail(route,'Broken link ' + url.pathname);
  if (ids && url.hash && !ids.has(decodeURIComponent(url.hash.slice(1)))) fail(route,'Broken anchor ' + url.pathname + url.hash);
}
if (!pages.size) fail('dist','No published pages');
if (errors.length) {
  console.error([...new Set(errors)].join('\n'));
  process.exitCode = 1;
} else {
  console.log(`SEO checks passed for ${pages.size} pages, ${internal.length} internal links and ${assets.size} distinct media files.`);
}
