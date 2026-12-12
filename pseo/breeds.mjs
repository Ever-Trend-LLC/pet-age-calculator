// Dog breed age pages: /dog-age/{breed}/, plus the generated blocks inside the handwritten breed hub.
import { query, recordset, run } from './db.mjs';
import { esc } from './chrome.mjs';
import { faqPage, webApplication } from './jsonld.mjs';
import { ext, faqHtml, link, table } from './html.mjs';
import { RATES, dogHuman, dogStageAt, seniorFrom } from '../assets/dog-age-model.mjs';
import { formatAge } from '../assets/pet-age-model.mjs';

const BAND = { small: 'under 20 lb', medium: '20–50 lb', large: '50–90 lb', giant: 'over 90 lb' };
const SIZE_SENIOR = { small: 8, medium: 7, large: 6, giant: 5 };
const SIZES = Object.keys(RATES);
const n0 = (x) => String(Math.round(x));
const an = (s) => (/^[aeiou]/i.test(s) ? 'an' : 'a');

export const loadBreeds = () =>
  query(`SELECT * FROM breed WHERE species_id = (SELECT id FROM species WHERE slug = 'dog') ORDER BY sort_order`).map((b) => {
    const [min, max] = [Number(b.lifespan_min_y), Number(b.lifespan_max_y)];
    return { ...b, min, max, mid: (min + max) / 2, size: b.size_class, senior: seniorFrom(min, max), life: `${min}–${max} years` };
  });

export function syncDogBreeds(breeds) {
  const p = query(`SELECT p.* FROM pseo_pattern p JOIN cluster c ON c.id = p.cluster_id WHERE c.slug = 'dog-age' AND p.role = 'sub'`)[0];
  const rows = breeds.map((b) => ({
    path: p.path_pattern.replace('{breed}', b.slug), breed_id: b.id, cluster_id: p.cluster_id,
    keyword: p.keyword_pattern.replace('{breed}', b.name.toLowerCase()), nav: `${b.name} age`, indexable: p.default_index,
  }));
  run(`INSERT INTO page (path, archetype, role, cluster_id, parent_id, primary_keyword, nav_label, breed_id, origin, status, indexable, data_complete)
    SELECT r.path, 'tool', 'sub', r.cluster_id, (SELECT id FROM page WHERE path = '${p.parent_path}'), r.keyword, r.nav, r.breed_id, 'generated', 'live', r.indexable, true
    FROM ${recordset(rows, 'path text, breed_id int, cluster_id int, keyword text, nav text, indexable boolean')}
    ON CONFLICT (path) DO UPDATE SET primary_keyword = EXCLUDED.primary_keyword, nav_label = EXCLUDED.nav_label, status = 'live';`);
  return rows.length;
}

const pageOf = (b, ctx) => ctx.pages.find((p) => p.breed_id === b.id && p.path.startsWith('/dog-age/'));

function curve(b) {
  const [w, h, l, r, t, bt] = [720, 300, 46, 18, 18, 44];
  const yMax = Math.ceil(dogHuman(b.max, b.size) / 20) * 20;
  const x = (a) => (l + (a / b.max) * (w - l - r)).toFixed(1);
  const y = (v) => (h - bt - (v / yMax) * (h - t - bt)).toFixed(1);
  const grid = Array.from({ length: yMax / 20 + 1 }, (_, i) => i * 20);
  const step = b.max > 10 ? 2 : 1;
  const ages = Array.from({ length: Math.floor(b.max / step) + 1 }, (_, i) => i * step);
  return `<figure class="age-curve">
<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Line chart: ${esc(b.name)} age against human years. 15 at one year, 24 at two, ${n0(dogHuman(b.max, b.size))} at ${b.max}. Senior from ${formatAge(b.senior)}.">
<rect class="curve-senior" x="${x(b.senior)}" y="${t}" width="${(x(b.max) - x(b.senior)).toFixed(1)}" height="${h - t - bt}"/>
${grid.map((v) => `<line class="curve-grid" x1="${l}" x2="${w - r}" y1="${y(v)}" y2="${y(v)}"/><text class="curve-tick" x="${l - 8}" y="${(Number(y(v)) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}
${ages.map((a) => `<text class="curve-tick" x="${x(a)}" y="${h - bt + 18}" text-anchor="middle">${a}</text>`).join('')}
<polyline class="curve-line" points="${[0, 1, 2, b.max].map((a) => `${x(a)},${y(dogHuman(a, b.size))}`).join(' ')}"/>
<text class="curve-label" x="${((Number(x(b.senior)) + Number(x(b.max))) / 2).toFixed(1)}" y="${h - bt - 10}" text-anchor="middle">Senior</text>
<text class="curve-tick" x="${((l + w - r) / 2).toFixed(1)}" y="${h - 6}" text-anchor="middle">Dog age in years</text>
</svg>
<figcaption>${esc(b.name)} age in human years, up to ${b.max}, the top of the typical life expectancy.</figcaption>
</figure>`;
}

/** Where the breed's life expectancy falls among the breeds on the site. */
function standing(b, breeds) {
  const peers = breeds.filter((o) => o.size === b.size);
  const longer = peers.filter((o) => o.mid > b.mid).length;
  const same = peers.filter((o) => o.mid === b.mid).length;
  const shorter = peers.length - longer - same;
  const group = `the ${peers.length} ${b.size} breeds we list`;
  if (!longer) return `${same > 1 ? 'That ties for the longest' : 'That is the longest'} among ${group}.`;
  if (!shorter) return `${same > 1 ? 'That ties for the shortest' : 'That is the shortest'} among ${group}.`;
  return `Among ${group}, ${longer} ${longer === 1 ? 'has' : 'have'} a longer typical life and ${shorter} ${shorter === 1 ? 'has' : 'have'} a shorter one.`;
}

export function breedPage(page, ctx) {
  const b = ctx.breeds.find((x) => x.id === page.breed_id);
  const copy = ctx.breedCopy[b.slug];
  if (!copy) throw new Error(`no copy for ${b.slug}`);
  const at = (a) => n0(dogHuman(a, b.size));
  const ages = [0.5, ...Array.from({ length: b.max + 1 }, (_, i) => i + 1)];
  const peers = ctx.breeds.filter((o) => o.size === b.size && o.id !== b.id)
    .sort((x, y) => Math.abs(x.mid - b.mid) - Math.abs(y.mid - b.mid) || x.sort_order - y.sort_order).slice(0, 3);
  const start = Math.max(1, Math.round(b.mid / 2));
  const median = b.lifespan_median_y ? Number(b.lifespan_median_y) : null;
  const medianFor = b.slug === 'dachshund' ? 'Miniature Dachshunds' : b.plural_name;
  const to = (path, label) => link(ctx.byPath.get(path), label);
  const gap = b.senior - SIZE_SENIOR[b.size];

  const faq = copy.faqs;
  const body = `<div class="calc calc--dog-breed" data-size="${b.size}" data-senior="${b.senior}" data-top="${b.max}">
<div class="calc-top"><span class="calc-kicker">${esc(b.name)} · Human-year equivalent</span></div>
<form id="pet-age-form" novalidate><div class="age-row">
<div class="age-field"><label for="pet-years">Years</label><input id="pet-years" type="number" inputmode="numeric" min="0" max="25" step="1" value="${start}"></div>
<div class="age-field"><label for="pet-months">Months</label><input id="pet-months" type="number" inputmode="numeric" min="0" max="11" step="1" value="0"></div>
</div><div class="calc-actions"><button class="btn" type="submit">Calculate</button></div></form>
<div class="result" aria-live="polite"><span class="result-label">Estimated human years</span><strong class="result-number" id="pet-result">${at(start)}</strong><p class="pace-note" id="pet-note">Life stage: ${dogStageAt(start, b).toLowerCase()}.</p></div></div>
<h2>${esc(b.name)} age chart</h2>
<p>A one-year-old ${esc(b.name)} is about 15 in human years and a two-year-old is about 24. After that, each year adds about ${RATES[b.size]} (the ${b.size}-dog rate). Adults weigh ${esc(b.weight_note)}.</p>
${table(`${b.name} age in human years`, ['Dog age', 'Human years', 'Life stage'], ages.map((a) => [formatAge(a), at(a), a > b.max ? 'Past the typical range' : dogStageAt(a, b)]))}
${curve(b)}
<h2>How ${esc(b.plural_name)} age</h2>
<p>${esc(copy.about)}</p>
<h2 id="senior">When is ${an(b.name)} ${esc(b.name)} a senior?</h2>
<p class="answer"><strong>From about ${formatAge(b.senior)}, or ${at(b.senior)} in human years.</strong> That is the last quarter of a typical ${b.min}–${b.max} year life, the definition in <a href="https://www.aaha.org/resources/life-stage-canine-2019/canine-life-stage-definitions/" rel="noopener">AAHA’s guidelines</a>.</p>
<p>${gap > 0 ? `Our size-based ${to('/dog-age-calculator/', 'dog age calculator')} says ${SIZE_SENIOR[b.size]}, a single age for all ${b.size} dogs. Use the years in between to begin regular checks.` : `The size-based ${to('/dog-age-calculator/', 'dog age calculator')} gives the same age.`}</p>
<h2>Changes worth raising with your vet</h2>
<ul>${copy.watch.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>Looking after an older ${esc(b.name)}</h2>
<p>${esc(copy.care)}</p>
<p>More in ${to('/blog/senior-dog-care/', 'senior dog care')}.</p>
<h2>Life expectancy compared</h2>
<p>AKC gives ${esc(b.plural_name)} a life expectancy of ${b.life}. ${standing(b, ctx.breeds)}${median ? ` A 2024 study of UK dogs found a median of ${median.toFixed(1)} years for ${esc(medianFor)}${median < b.min ? ', below the AKC range' : median > b.max ? ', slightly above the AKC range' : ''}.` : ''}</p>
${table(`${b.size[0].toUpperCase()}${b.size.slice(1)} breeds with the closest life expectancy`, ['Breed', 'Life expectancy', 'Senior from'], [b, ...peers].map((o) => [o.id === b.id ? esc(o.name) : link(pageOf(o, ctx), o.name), o.life, formatAge(o.senior)]))}
${faqHtml(faq)}
<p>Sources: <a href="https://www.akc.org/dog-breeds/${b.slug}/" rel="noopener">AKC, ${esc(b.name)}</a>${median ? `; ${ext(ctx.sources.get(b.median_source_id))} (CC BY 4.0)` : ''}. ${to('/methodology/', 'How the curve works')}.</p>
<p class="related-link">${to('/dog-age-calculator-by-breed/', 'All breeds')} · ${to('/puppy-weight-calculator/')} · ${to('/blog/how-long-do-dogs-live/', 'How long dogs live')}</p>`;

  const description = `${b.name} age in human years, by year. Typical life expectancy is ${b.life}, and the senior stage starts at about ${formatAge(b.senior)}.`;
  const h1 = `${b.name} age in human years`;
  return {
    h1, description, body, title: `${b.name} Age Chart in Human Years`,
    lede: `Enter your dog’s age, or read it off the chart. Senior from about ${formatAge(b.senior)}.`,
    script: '/assets/dog-breed-age.js',
    nodes: [webApplication({ path: page.path, h1: `${b.name} age calculator`, description }), faqPage(faq)],
  };
}

/** Blocks the generator owns inside handwritten pages, between <!-- pseo:name --> and <!-- /pseo:name -->. */
export const regions = {
  'breed-options': (ctx) => `<option value="">Choose a breed</option>${[...ctx.breeds].sort((a, b) => a.name.localeCompare(b.name)).map((b) => `<option value="${b.slug}" data-size="${b.size}">${esc(b.name)}</option>`).join('')}`,
  'breed-index': (ctx) => `<h2 id="breeds">Age charts for ${ctx.breeds.length} breeds</h2>
<p>Each breed page has its own calculator, a year-by-year chart, and the age the senior stage begins, worked out from that breed’s life expectancy.</p>
${SIZES.map((size) => table(`${size[0].toUpperCase()}${size.slice(1)} breeds, ${BAND[size]}`, ['Breed', 'Life expectancy', 'Senior from', 'Age 10 in human years'],
    ctx.breeds.filter((b) => b.size === size).sort((a, b) => a.name.localeCompare(b.name)).map((b) => [link(pageOf(b, ctx), b.name), b.life, formatAge(b.senior), n0(dogHuman(10, size))]))).join('\n')}
<p>Life expectancy is from each breed’s AKC page. Senior means the last quarter of it.</p>`,
};

export function fillRegions(html, ctx) {
  return html.replace(/<!-- pseo:([\w-]+) -->[\s\S]*?<!-- \/pseo:\1 -->/g, (_, name) => {
    if (!regions[name]) throw new Error(`unknown pseo region "${name}"`);
    return `<!-- pseo:${name} -->${regions[name](ctx)}<!-- /pseo:${name} -->`;
  });
}
