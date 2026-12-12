// Dog breed age pages: /dog-age/{breed}/, plus the generated blocks inside the handwritten breed hub.
import { query, recordset, run } from './db.mjs';
import { esc } from './chrome.mjs';
import { webApplication } from './jsonld.mjs';
import { cite, conditionName, factCredit, facts, link, pct, photo, stageTable, table } from './html.mjs';
import { weightPage } from './growth.mjs';
import { RATES, dogHuman, dogStageAt, seniorFrom } from '../assets/dog-age-model.mjs';
import { formatAge } from '../assets/pet-age-model.mjs';

const BAND = { small: 'under 20 lb', medium: '20–50 lb', large: '50–90 lb', giant: 'over 90 lb' };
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
  // A breed merged into another has no page of its own: its figures and scale would be the same. Its old path redirects.
  const rows = breeds.filter((b) => !b.merged_into_id).map((b) => ({
    path: p.path_pattern.replace('{breed}', b.slug), breed_id: b.id, cluster_id: p.cluster_id,
    keyword: p.keyword_pattern.replace('{breed}', b.name.toLowerCase()), nav: `${b.name} age`, indexable: p.default_index,
  }));
  run(`INSERT INTO page (path, archetype, role, cluster_id, parent_id, primary_keyword, nav_label, breed_id, origin, status, indexable, data_complete)
    SELECT r.path, 'tool', 'sub', r.cluster_id, (SELECT id FROM page WHERE path = '${p.parent_path}'), r.keyword, r.nav, r.breed_id, 'generated', 'live', r.indexable, true
    FROM ${recordset(rows, 'path text, breed_id int, cluster_id int, keyword text, nav text, indexable boolean')}
    ON CONFLICT (path) DO UPDATE SET primary_keyword = EXCLUDED.primary_keyword, nav_label = EXCLUDED.nav_label, status = 'live';`);
  return rows.length;
}

const pageOf = (b, ctx) => ctx.pages.find((p) => p.breed_id === (b.merged_into_id ?? b.id) && p.path.startsWith('/dog-age/'));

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
<figcaption>${esc(b.name)}, birth to ${b.max}</figcaption>
</figure>`;
}

/** Where the breed's life expectancy falls among the breeds on the site. */
function standing(b, breeds) {
  const peers = breeds.filter((o) => o.size === b.size);
  const longer = peers.filter((o) => o.mid > b.mid).length;
  const same = peers.filter((o) => o.mid === b.mid).length;
  const shorter = peers.length - longer - same;
  const of = `of ${peers.length} ${b.size} breeds listed`;
  if (!longer) return `${same > 1 ? 'Joint longest-lived' : 'Longest-lived'} ${of}.`;
  if (!shorter) return `${same > 1 ? 'Joint shortest-lived' : 'Shortest-lived'} ${of}.`;
  return `${longer} ${of} typically live longer, ${shorter} shorter.`;
}

const kg = (x) => `${Number(x).toFixed(1)} kg (${n0(x * 2.2046)} lb)`;
const ordinal = (n) => `${n}${{ one: 'st', two: 'nd', few: 'rd', other: 'th' }[new Intl.PluralRules('en', { type: 'ordinal' }).select(n)]}`;
// Deaths filed under these names say nothing about the breed.
const VAGUE = /^(unknown|old age combinations|collapsed?|lethargy|poor quality of life|mortality)/i;

/** Every table below is a straight read of the research rows for one breed. A breed without rows gets no section. */
function healthSections(b, ctx) {
  const name = esc(b.name);
  const plural = esc(b.plural_name);
  const rows = ctx.conditions.filter((c) => c.breed_id === b.id);
  const top = (list, n) => [...list].sort((x, y) => y.percent - x.percent).slice(0, n);
  const human = (a) => n0(dogHuman(Number(a), b.size));
  const src = (r) => ctx.sources.get(r.source_id);
  const out = [];

  const vet = top(rows.filter((c) => c.level === 'disorder'), 14);
  if (vet.length) {
    const aged = vet.every((c) => c.median_age_y);
    const list = aged ? vet.sort((x, y) => x.median_age_y - y.median_age_y) : vet;
    out.push(`<h2>${name} health ${aged ? 'by age' : 'records'}</h2>
${table(`Diagnoses in ${vet.find((c) => c.sample)?.sample.toLocaleString('en-US')} UK ${b.plural_name}`, aged ? ['Diagnosis', 'Median age', 'Human years', 'Dogs affected'] : ['Diagnosis', 'Dogs affected', '95% CI'],
    list.map((c) => [esc(conditionName(c.name)), ...(aged ? [`${Number(c.median_age_y).toFixed(1)}`, human(c.median_age_y), pct(c.percent)] : [pct(c.percent), `${Number(c.ci_low)}–${Number(c.ci_high)}`])]))}
<p>${cite(src(vet[0]))}</p>`);
  }

  const owner = top(rows.filter((c) => c.level === 'reported'), vet.length ? 0 : 10);
  const ratios = ctx.ratios.filter((r) => r.breed_id === b.id).sort((x, y) => y.ratio - x.ratio);
  if (owner.length || ratios.length) {
    const who = b.slug === 'poodle-standard' ? 'Poodles of all sizes' : b.plural_name;
    const dap = src(owner[0] ?? ratios[0]);
    out.push(`<h2>${owner.length ? `What ${esc(who)}’ owners report` : `${name} against other purebreds`}</h2>
${owner.length ? table(`${owner[0].sample} ${who}, lifetime`, ['Condition', 'Dogs', 'Share'], owner.map((c) => [esc(conditionName(c.name)), c.cases, pct(c.percent)])) : ''}
${ratios.length ? table(`Reported by owners of ${who}, where 1 is the rate in other purebreds`, ['Condition', 'Ratio'], ratios.map((r) => [esc(conditionName(r.name)), `${Number(r.ratio) >= 10 ? n0(r.ratio) : Number(r.ratio).toFixed(1)}×`])) : ''}
<p>${cite(dap)}</p>`);
  }

  const deaths = rows.filter((c) => c.level === 'death' && !VAGUE.test(c.name));
  const primary = deaths.filter((c) => src(c).slug !== 'pmc6191922');
  const causes = top(primary.length ? primary : deaths, 8);
  if (causes.length) {
    const aged = causes.some((c) => c.median_age_y);
    out.push(`<h2>What ${plural} die of</h2>
${table(`${b.name} causes of death`, ['Cause', 'Share', ...(aged ? ['Median age'] : [])], causes.map((c) => [esc(conditionName(c.name)), pct(c.percent), ...(aged ? [c.median_age_y ? Number(c.median_age_y).toFixed(1) : '–'] : [])]))}
<p>${cite(src(causes[0]))}</p>`);
  }
  return out.join('\n');
}

export function breedPage(page, ctx) {
  const b = ctx.breeds.find((x) => x.id === page.breed_id);
  const name = esc(b.name);
  const at = (a) => n0(dogHuman(a, b.size));
  const ages = Array.from({ length: b.max }, (_, i) => i + 1);
  const peers = ctx.breeds.filter((o) => o.size === b.size && o.id !== b.id && !o.merged_into_id)
    .sort((x, y) => Math.abs(x.mid - b.mid) - Math.abs(y.mid - b.mid) || x.sort_order - y.sort_order).slice(0, 3);
  const start = Math.max(1, Math.round(b.mid / 2));
  const to = (path, label) => link(ctx.byPath.get(path), label);
  const measure = (metric) => ctx.measures.find((m) => m.breed_id === b.id && m.metric === metric);
  const val = (metric) => Number(measure(metric)?.value);
  const from = (metric) => cite(ctx.sources.get(measure(metric).source_id));

  const ranked = ctx.survival.filter((s) => s.median_y).sort((x, y) => y.median_y - x.median_y || x.name.localeCompare(y.name));
  // The UK study has one Poodle entry for every size. It is shown on the Standard page and labelled there.
  const pooled = b.slug === 'poodle-standard';
  const own = ranked.find((s) => (pooled ? s.name === 'Poodle' : s.breed_id === b.id));
  const median = own ? Number(own.median_y) : null;
  const rank = own ? ranked.filter((s) => Number(s.median_y) > median).length + 1 : null;
  const spot = ranked.indexOf(own);
  const beside = own ? [ranked[spot - 1], ranked[spot + 1]].filter(Boolean).map((s) => `${esc(s.name)} (${Number(s.median_y).toFixed(1)})`).join(' and ') : '';

  const measures = [
    ['Life expectancy', `${b.life} (<a href="https://www.akc.org/dog-breeds/${b.slug}/" rel="noopener">AKC</a>)`],
    ['Weight', esc(b.weight_note)],
    ...(measure('adult_kg') ? [['UK median weight', `${kg(val('adult_kg'))}; female ${val('adult_kg_f')}, male ${val('adult_kg_m')} (${from('adult_kg')})`]] : []),
    ...ctx.breeds.filter((o) => o.merged_into_id === b.id).map((o) => [`${esc(o.name)} weight`, `${esc(o.weight_note)}, same lifespan and human-year scale`]),
    ...(own ? [['Median survival', `${own.dogs.toLocaleString('en-US')} ${pooled ? 'Poodles of all sizes' : 'UK dogs'}: ${median.toFixed(1)} years, 95% CI ${Number(own.ci_low)}–${Number(own.ci_high)} (${cite(ctx.sources.get(own.source_id))})`]] : []),
    ...(measure('life_expectancy_birth_y') ? [['Expected at birth, UK', `${val('life_expectancy_birth_y')} years (${from('life_expectancy_birth_y')})`]] : []),
    ...(measure('kc_median_death_y') ? [['Kennel Club survey', `${val('kc_median_death_y').toFixed(1)} years median, ${val('kc_q1_y').toFixed(1)}–${val('kc_q3_y').toFixed(1)} middle half, ${val('kc_deaths')} dogs (${from('kc_deaths')})`]] : []),
    ...(measure('death_median_age_y') ? [['UK vet records', `${val('death_median_age_y').toFixed(1)} years median, ${val('death_sample')} deaths (${from('death_sample')})`]] : []),
    ...(measure('dap_no_condition_pct') && b.slug !== 'poodle-standard' ? [['No illness reported', `${pct(val('dap_no_condition_pct'))} of ${val('dap_dogs').toLocaleString('en-US')} US dogs (${from('dap_dogs')})`]] : []),
  ];

  const body = `<div class="calc calc--dog-breed" data-size="${b.size}" data-senior="${b.senior}" data-top="${b.max}">
<div class="calc-top"><span class="calc-kicker">${name} age</span></div>
<form id="pet-age-form" novalidate><div class="age-row">
<div class="age-field"><label for="pet-years">Years</label><input id="pet-years" type="number" inputmode="numeric" min="0" max="25" step="1" value="${start}"></div>
<div class="age-field"><label for="pet-months">Months</label><input id="pet-months" type="number" inputmode="numeric" min="0" max="11" step="1" value="0"></div>
</div><div class="calc-actions"><button class="btn" type="submit">Calculate</button></div></form>
<div class="result" aria-live="polite"><span class="result-label">Human years</span><strong class="result-number" id="pet-result">${at(start)}</strong><p class="pace-note" id="pet-note">${dogStageAt(start, b)}</p></div></div>
${photo('breed_id', b.id, ctx)}
<h2>${name} age chart</h2>
${stageTable(`Human years by age, ${b.name}`, ['Dog', 'Human', `% of ${b.mid} (AKC)`, ...(median ? [`% of ${median.toFixed(1)} (UK)`] : [])], ages.map((a) => [dogStageAt(a, b), String(a), at(a), n0((a / b.mid) * 100), ...(median ? [((a / median) * 100).toFixed(1)] : [])]))}
${curve(b)}
<h2 id="senior">When is ${an(b.name)} ${name} a senior?</h2>
<p class="answer"><strong>From ${formatAge(b.senior)}</strong>, when ${an(b.name)} ${name} reaches ${at(b.senior)} in ${to('/methodology/', 'human years')}.</p>
<h2>How long ${esc(b.plural_name)} live</h2>
${table(`${b.name} weight and lifespan`, ['Measure', b.name], measures)}
${own ? `<p>By median survival, ${beside} are closest to ${pooled ? 'Poodles' : esc(b.plural_name)}, ${ordinal(rank)} of <a href="/methodology/#breed-data">${ranked.length}</a>.</p>` : `<p>${esc(standing(b, ctx.breeds))}</p>`}
${facts('breed_id', b.id, ['lifespan'], ctx)}
<h2>${name} health and growth</h2>
${facts('breed_id', b.id, ['health', 'growth'], ctx)}
${healthSections(b, ctx)}
<p class="source-note">Text: ${factCredit('breed_id', b.id, ctx)}</p>
${facts('breed_id', b.id, ['background'], ctx)}
<p class="related-link">${peers.map((o) => link(pageOf(o, ctx), o.name)).join(' · ')} · ${weightPage(b, ctx) ? link(weightPage(b, ctx), `${b.name} puppy weight`) : to('/blog/senior-dog-care/')}</p>`;

  const description = `${b.name} age in human years, by year. Typical life expectancy is ${b.life}, and the senior stage starts at about ${formatAge(b.senior)}.`;
  return {
    h1: `${b.name} age in human years`, description, body, title: `${b.name} Age Chart in Human Years`,
    lede: `${b.plural_name} typically live ${b.life}.`,
    script: '/assets/dog-breed-age.js',
    nodes: [webApplication({ path: page.path, h1: `${b.name} age calculator`, description })],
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
