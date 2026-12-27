import { site } from './site';
import { mainLinks, explore, advice, contactLinks } from './navigation';

const links = [...mainLinks, ...explore.links, ...advice.links, ...contactLinks];
export const absolute = (path: string) => new URL(path, site.siteUrl).href;
export const agencyId = absolute('/#agency');
export const websiteId = absolute('/#website');

export function breadcrumbs(path: string, label?: string, category?: { href: string; label: string }) {
  if (path === '/') return [];
  const parents = links.filter(link => path.startsWith(link.href) && path !== link.href);
  if (category) parents.push(category);
  const current = label || links.find(link => link.href === path)?.label;
  return current ? [...parents, { href: path, label: current }] : [];
}

export function pageSchema(url: string, title: string, description: string, image: string,
  trail: ReturnType<typeof breadcrumbs>, type: string) {
  const crumbId = url + '#breadcrumbs';
  const page = {
    '@context': 'https://schema.org', '@type': type, '@id': url + '#webpage',
    url, name: title, description, inLanguage: 'en',
    isPartOf: { '@type': 'WebSite', '@id': websiteId, name: site.name, url: absolute('/') },
    publisher: { '@type': 'Organization', '@id': agencyId, name: site.name, url: absolute('/') },
    image, breadcrumb: trail.length ? { '@id': crumbId } : undefined,
  };
  if (!trail.length) return [page];
  return [page, {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList', '@id': crumbId,
    itemListElement: trail.map(({ href, label }, i) => ({
      '@type': 'ListItem', position: i + 1, name: label, item: absolute(href),
    })),
  }];
}
