// HTML fragments shared by the page templates.
import { esc } from './chrome.mjs';

export const link = (p, label) => `<a href="${p.path}">${esc(label ?? p.nav_label)}</a>`;
export const ext = (s) => `<a href="${esc(s.url)}" rel="noopener">${esc(s.name)}</a>`;
export const table = (caption, head, rows) =>
  `<div class="table-wrap"><table><caption>${esc(caption)}</caption><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows
    .map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
/** Age chart with the life stage as a heading over its rows. `rows` is [stage, age, ...cells]. */
export const stageTable = (caption, head, rows) => {
  const groups = [];
  for (const [stage, age, ...cells] of rows) {
    if (groups.at(-1)?.stage !== stage) groups.push({ stage, rows: [] });
    groups.at(-1).rows.push(`<tr><th scope="row">${age}</th>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`);
  }
  return `<div class="table-wrap"><table class="stage-table"><caption>${esc(caption)}</caption><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>${groups
    .map((g) => `<tbody><tr class="stage-row"><th scope="rowgroup" colspan="${head.length}">${esc(g.stage)}</th></tr>${g.rows.join('')}</tbody>`).join('')}</table></div>`;
};
/** Grouped links to related pages. A <nav>, so the audit treats it as navigation, not page copy. `groups` is [{ label, links: [[href, text]] }]. */
export const relatedNav = (groups, label = 'Related pages') => `<nav class="related-nav" aria-label="${esc(label)}">${groups.filter((g) => g.links.length)
  .map((g) => `<div class="related-group"><p class="related-title">${esc(g.label)}</p><ul>${g.links.map(([href, text]) => `<li><a href="${href}">${esc(text)}</a></li>`).join('')}</ul></div>`).join('')}</nav>`;
export const faqHtml = (faq) => `<h2>Questions</h2>\n<div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;

function licenseLink(license) {
  if (license === 'PD') return 'public domain';
  if (license === 'CC0') return '<a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="license noopener">CC0</a>';
  const [, type, version] = license.match(/^CC (BY(?:-SA)?) (\d\.\d)$/);
  return `<a href="https://creativecommons.org/licenses/${type.toLowerCase()}/${version}/" rel="license noopener">${license}</a>`;
}

/** The stored photo of a species or breed, with its credit. `key` is 'species_id' or 'breed_id'. */
export function photo(key, id, ctx) {
  const img = ctx.images.find((i) => i[key] === id);
  if (!img) return '';
  return `<figure class="species-photo"><img src="/${esc(img.file_path)}" width="${img.width}" height="${img.height}" alt="${esc(img.alt)}" loading="lazy" decoding="async"><figcaption>Photo: <a href="${esc(img.origin_url)}" rel="noopener">${esc(img.author)}</a>, ${licenseLink(img.license)}, resized</figcaption></figure>`;
}

const RENAME = { 'Cancer-unspecified': 'Cancer, type not given', 'Cancer - unspecified': 'Cancer, type not given', Chocolate: 'Ate chocolate', Mass: 'Lump or mass', 'Mass-associated': 'Lump or mass' };
// The UK papers use British spelling; the site is in American English.
const US = [[/tumour/gi, 'tumor'], [/diarrhoea/gi, 'diarrhea'], [/haem/gi, 'hem'], [/anaesth/gi, 'anesth'], [/oedema/gi, 'edema'], [/dyspnoea/gi, 'dyspnea'], [/behaviour/gi, 'behavior'], [/faec/gi, 'fec'], [/oestr/gi, 'estr']];
export const conditionName = (s) => {
  const name = US.reduce((t, [re, to]) => t.replace(re, to), RENAME[s] ?? s);
  return name[0].toUpperCase() + name.slice(1);
};

/** "O'Neill 2023" linked to the paper; the full reference is on /methodology/. */
export const cite = (src) => `<a href="${esc(src.url)}" rel="noopener">${esc((src.citation ?? src.name).split(',')[0].replace(' et al.', ''))}</a>`;
export const pct = (x) => `${Number(x).toFixed(Number(x) < 10 ? 1 : 0)}%`;

/** Sourced statements about one breed or species, by topic. `key` is 'breed_id' or 'species_id'. */
export function facts(key, id, topics, ctx) {
  return ctx.facts.filter((f) => f[key] === id && topics.includes(f.topic)).map((f) => `<p>${esc(f.body)}</p>`).join('\n');
}
export function factCredit(key, id, ctx) {
  const f = ctx.facts.find((x) => x[key] === id);
  const s = f && ctx.sources.get(f.source_id);
  return s ? `<a href="${esc(s.url)}" rel="noopener">${esc(s.name)}</a> (<a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="license noopener">CC BY-SA</a>)` : '';
}
