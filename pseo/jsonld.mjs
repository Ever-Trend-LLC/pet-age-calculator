// Schema.org builders ported from seo-infra/packages/seo-engine/src/jsonld.ts. One @graph per page.
import { site } from './config.mjs';

export const abs = (path) => site.domain + path;
export const graph = (nodes) => ({ '@context': 'https://schema.org', '@graph': nodes });

export const breadcrumbList = (crumbs) => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.label, item: abs(c.href) })),
});

export const webApplication = ({ path, h1, description }) => ({
  '@type': 'WebApplication',
  '@id': `${abs(path)}#app`,
  name: h1,
  url: abs(path),
  description,
  applicationCategory: 'UtilitiesApplication',
  operatingSystem: 'Any',
  browserRequirements: 'Requires JavaScript',
  inLanguage: site.locale,
  isPartOf: { '@type': 'WebSite', '@id': `${site.domain}/#website`, name: site.brand, url: `${site.domain}/` },
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
});

export const faqPage = (faq) => ({
  '@type': 'FAQPage',
  mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

export const collectionPage = ({ path, h1, description }, items) => ({
  '@type': 'CollectionPage',
  '@id': `${abs(path)}#collection`,
  name: h1,
  description,
  url: abs(path),
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, url: abs(it.path), name: it.nav_label })),
  },
});
