// Puppy weight pages (/puppy-weight-calculator/ and /puppy-weight/{breed}/) and /kitten-weight-calculator/.
import { query, recordset, run } from './db.mjs';
import { esc } from './chrome.mjs';
import { abs, collectionPage, faqPage, webApplication } from './jsonld.mjs';
import { barChart, chartImage, svgFile } from './charts.mjs';
import { cite, factCredit, facts, link, pct, photo, relatedNav, table } from './html.mjs';
import { LB, at, show } from '../assets/growth-model.mjs';

// Adult-weight limits in kg of the size groups in Salt et al. 2017.
const LIMITS = { I: [0, 6.5], II: [6.5, 9], III: [9, 15], IV: [15, 30], V: [30, 40] };
const MONTH = 365.25 / 12 / 7;
const AGES = [...[8, 10, 12, 14, 16].map((w) => [`${w} weeks`, w]), ...[5, 6, 7, 8, 9, 10, 12, 15, 18].map((m) => [`${m} months`, m * MONTH])];
const lb = (kg) => show(kg * LB);
const oz = (g) => `${Math.round(g)} g (${(g / 28.35).toFixed(1)} oz)`;

export function loadGrowth() {
  const rows = query(`SELECT size_class, sex, age_weeks, pct_p10, pct_p50, pct_p90, sample FROM growth_curve g JOIN species s ON s.id = g.species_id WHERE s.slug = 'dog' ORDER BY size_class, age_weeks`);
  const curve = (id, sex) => rows.filter((r) => r.size_class === id && r.sex === sex).map((r) => [r.age_weeks, Number(r.pct_p10), Number(r.pct_p50), Number(r.pct_p90)]);
  const groups = Object.entries(LIMITS).map(([id, [min, max]]) => {
    const [m, f] = [curve(id, 'm'), curve(id, 'f')];
    return { id, min, max, m, f, both: m.map((p, i) => [p[0], ...[1, 2, 3].map((k) => (p[k] + f[i][k]) / 2)]) };
  });
  const cats = query('SELECT * FROM kitten_weight ORDER BY age_weeks');
  const kitten = Object.fromEntries(['m', 'f'].map((sex) => [sex, cats.filter((r) => r.sex === sex).map((r) => [r.age_weeks, Number(r.kg_p10), Number(r.kg_p50), Number(r.kg_p90)])]));
  const samples = Object.fromEntries(['m', 'f'].map((sex) => [sex, cats.filter((r) => r.sex === sex).map((r) => [r.age_weeks, r.sample])]));
  return { groups, kitten, samples, weights: rows.reduce((n, r) => n + r.sample, 0) };
}

/** One page per breed that has a size group. Giant breeds have none: the study found they do not share a curve. */
export function syncGrowthPages(breeds) {
  const p = query(`SELECT p.* FROM pseo_pattern p JOIN cluster c ON c.id = p.cluster_id WHERE c.slug = 'dog-growth' AND p.role = 'sub'`)[0];
  const rows = breeds.filter((b) => b.growth_group).map((b) => ({
    path: p.path_pattern.replace('{breed}', b.slug), breed_id: b.id, cluster_id: p.cluster_id,
    keyword: p.keyword_pattern.replace('{breed}', b.name.toLowerCase()), nav: `${b.name} puppy weight`, indexable: p.default_index,
  }));
  run(`INSERT INTO page (path, archetype, role, cluster_id, parent_id, primary_keyword, nav_label, breed_id, origin, status, indexable, data_complete)
    SELECT r.path, 'tool', 'sub', r.cluster_id, (SELECT id FROM page WHERE path = '${p.parent_path}'), r.keyword, r.nav, r.breed_id, 'generated', 'live', r.indexable, true
    FROM ${recordset(rows, 'path text, breed_id int, cluster_id int, keyword text, nav text, indexable boolean')}
    ON CONFLICT (path) DO UPDATE SET primary_keyword = EXCLUDED.primary_keyword, nav_label = EXCLUDED.nav_label, status = 'live';
    UPDATE page SET origin = 'generated' WHERE path = '/puppy-weight-calculator/';
    UPDATE page SET status = 'live', indexable = true, data_complete = true WHERE path = '/kitten-weight-calculator/' AND status = 'planned';`);
  return rows.length;
}

export const weightPage = (b, ctx) => ctx.pages.find((p) => p.breed_id === b.id && p.path.startsWith('/puppy-weight/'));
const agePage = (b, ctx) => ctx.pages.find((p) => p.breed_id === (b.merged_into_id ?? b.id) && p.path.startsWith('/dog-age/'));
const groupOf = (b, ctx) => ctx.growth.groups.find((g) => g.id === b.growth_group);

/** Adult weight in kg from the AKC range: [min, max] per sex. `min` is null where AKC gives only an upper limit. */
const adult = (b) => Object.fromEntries(['m', 'f'].map((s) => [s, [b[`adult_kg_${s}_min`], b[`adult_kg_${s}_max`]].map((x) => (x === null ? null : Number(x)))]));
const middle = ([min, max]) => (min === null ? max : (min + max) / 2);
const same = (a) => a.m[0] === a.f[0] && a.m[1] === a.f[1];

/** Weight range at an age, in lb: the group's median share of adult weight times the AKC range. */
function cell([min, max], curve, weeks, unit = LB) {
  const share = at(curve, weeks)[1] / 100;
  if (min === null) return show(max * share * unit);
  const [a, b] = [min * share * unit, max * share * unit];
  const f = b < 20 ? (x) => x.toFixed(1) : (x) => String(Math.round(x)); // both ends to the same precision
  return min === max ? f(a) : `${f(a)}–${f(b)}`;
}

/** First age, in weeks, at which the median reaches a share of adult weight. */
function weeksTo(curve, share) {
  let w = curve[0][0];
  while (at(curve, w)[1] < share) w += 0.1;
  return Math.round(w);
}

function chartInner({ lines, band, unitMax }) {
  const [w, h, l, r, t, b] = [720, 300, 46, 18, 18, 44];
  const step = [1, 2, 5, 10, 20].find((s) => unitMax / s <= 7) ?? 20;
  const yMax = Math.ceil(unitMax / step) * step;
  const x = (a) => (l + ((a - 8) / 70) * (w - l - r)).toFixed(1);
  const y = (v) => (h - b - (v / yMax) * (h - t - b)).toFixed(1);
  const pts = (line) => line.map(([a, v]) => `${x(a)},${y(v)}`).join(' ');
  return `${Array.from({ length: yMax / step + 1 }, (_, i) => i * step).map((v) => `<line class="curve-grid" x1="${l}" x2="${w - r}" y1="${y(v)}" y2="${y(v)}"/><text class="curve-tick" x="${l - 8}" y="${(Number(y(v)) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}
${[8, 16, 26, 39, 52, 65, 78].map((a) => `<text class="curve-tick" x="${x(a)}" y="${h - b + 18}" text-anchor="middle">${a}</text>`).join('')}
${band ? `<polygon class="curve-band" points="${pts(band.map((p) => [p[0], p[1]]))} ${pts(band.map((p) => [p[0], p[2]]).reverse())}"/>` : ''}
${lines.map((line, i) => `<polyline class="curve-line${i ? ' curve-line--alt' : ''}" points="${pts(line.points)}"/>${line.name ? `<text class="curve-label" x="${w - r - 4}" y="${(Number(y(line.points.at(-1)[1])) + (i ? 18 : -8)).toFixed(1)}" text-anchor="end">${esc(line.name)}</text>` : ''}`).join('\n')}
<text class="curve-tick" x="${((l + w - r) / 2).toFixed(1)}" y="${h - 6}" text-anchor="middle">Age in weeks</text>`;
}

const chart = (c) => `<figure class="age-curve">
<svg viewBox="0 0 720 300" role="img" aria-label="${esc(c.label)}">
${chartInner(c)}
</svg>
<figcaption>${esc(c.caption)}</figcaption>
</figure>`;

/** The same growth chart as a standalone image file. */
const chartFile = (path, c) => chartImage(path, svgFile(720, 300, chartInner(c)), 720, 300, c.label, esc(c.caption));

const payload = (value) => `<script type="application/json" id="growth-data">${JSON.stringify(value).replace(/</g, '\\u003c')}</script>`;
const trim = (curve) => curve.map((p) => p.map((x) => Number(x.toFixed(2))));
const field = (id, label, control) => `<div class="age-field"><label for="${id}">${label}</label>${control}</div>`;
const number = (id, value, min, max, step) => `<input id="${id}" type="number" inputmode="decimal" min="${min}" max="${max}" step="${step}" value="${value}" required>`;
/** A table of numbers only: cells never wrap, so a range stays on one line on phones. */
const figures = (...args) => table(...args).replace('class="table-wrap"', 'class="table-wrap table-wrap--figures"');
const select = (id, options) => `<select id="${id}">${options.map(([v, text]) => `<option value="${v}">${esc(text)}</option>`).join('')}</select>`;
const UNITS = [['lb', 'lb'], ['kg', 'kg']];
const SEXES = [['m', 'Male'], ['f', 'Female']];
const an = (s) => (/^[aeiou]/i.test(s) ? 'an' : 'a');

function calculator({ kicker, result, fields, breed }) {
  return `<div class="calc" id="weight-calculator"><div class="calc-top"><span class="calc-kicker">${esc(kicker)}</span></div>
<form id="weight-form"${breed ? ` data-breed="${breed}"` : ''} novalidate><div class="age-row">
${fields.join('\n')}
</div><div class="calc-actions"><button class="btn" type="submit">Calculate</button></div></form>
<div class="result" aria-live="polite"><span class="result-label">${esc(result)}</span><strong class="result-number" id="weight-result">—</strong><span class="result-unit" id="weight-result-unit">lb</span><p class="pace-note" id="weight-note"></p></div></div>`;
}

const breedData = (b) => {
  const a = adult(b);
  return { slug: b.slug, name: b.name, group: b.growth_group, ...(a.m[0] === null ? {} : { m: Number(middle(a.m).toFixed(2)), f: Number(middle(a.f).toFixed(2)) }) };
};
const groupData = (g) => ({ id: g.id, min: g.min, max: g.max, m: trim(g.m), f: trim(g.f) });

export function breedWeightPage(page, ctx) {
  const b = ctx.breeds.find((x) => x.id === page.breed_id);
  const g = groupOf(b, ctx);
  const a = adult(b);
  const name = esc(b.name);
  const one = same(a);
  const find = (metric) => ctx.measures.find((m) => m.breed_id === b.id && m.metric === metric);
  const val = (metric) => Number(find(metric)?.value);
  const from = (metric) => cite(ctx.sources.get(find(metric).source_id));
  const uk = find('adult_kg');
  const akc = one ? [[a.m[0] === null ? 'AKC limit' : 'Male or female', (w, u) => cell(a.m, g.both, w, u)]] : [['Male', (w, u) => cell(a.m, g.m, w, u)], ['Female', (w, u) => cell(a.f, g.f, w, u)]];
  const average = uk ? [['UK average', (w, u = LB) => show(uk.value * (at(g.both, w)[1] / 100) * u)]] : [];
  const columns = a.m[0] === null ? [...average, ...akc] : [...akc, ...average];
  const start = Math.round(middle(a.m) * (at(g.m, 16)[1] / 100) * LB * 2) / 2;

  const heavy = ctx.conditions.find((c) => c.breed_id === b.id && /obesity/i.test(c.name) && c.sample);
  const rows = [
    ...(uk ? [['UK vet median, adults', `${lb(uk.value)} lb (${Number(uk.value).toFixed(1)} kg); male ${lb(val('adult_kg_m'))}, female ${lb(val('adult_kg_f'))} (${from('adult_kg')})`]] : []),
    ...(find('birth_g') ? [['At birth', `${oz(val('birth_g'))} on average, ${val('birth_sample').toLocaleString('en-US')} puppies (${from('birth_g')})`]] : []),
    ...(find('birth_low_g') ? [['Low birth weight', `under ${oz(val('birth_low_g'))} (${from('birth_low_g')})`]] : []),
    ...(find('litter_size') ? [['Litter', `${val('litter_size').toFixed(1)} puppies, from ${val('litter_count')} Danish litters (${from('litter_size')})`]] : []),
    ...(heavy ? [['Overweight adults', `${pct(heavy.percent)} of ${heavy.sample.toLocaleString('en-US')} at UK vets (${cite(ctx.sources.get(heavy.source_id))})`]] : []),
  ];
  const peers = ctx.breeds.filter((o) => o.growth_group && o.id !== b.id)
    .sort((x, y) => Math.abs(middle(adult(x).m) - middle(a.m)) - Math.abs(middle(adult(y).m) - middle(a.m)) || x.sort_order - y.sort_order).slice(0, 6);
  const mid = (middle(a.m) + middle(a.f)) / 2;
  const half = weeksTo(g.both, 50);

  const n1 = (x) => x.toFixed(1);
  const lbAt = (range, curve, weeks) => middle(range) * (at(curve, weeks)[1] / 100) * LB;
  const ageLabel = (w) => (w <= 16 ? `${w} weeks` : `${n1(w / MONTH)} months`);
  // Milestones: first age at which the median puppy in the size group reaches each share of adult weight.
  const top = g.both.at(-1)[2];
  const marks = [25, 50, 75, 90, 95].filter((share) => share <= top).map((share) => ({ share, weeks: weeksTo(g.both, share) }));
  const mark = (share) => marks.find((m) => m.share === share);

  const growthChart = chartFile(`/assets/images/charts/${b.slug}-puppy-weight.svg`, {
    lines: one ? [{ points: g.both.map((p) => [p[0], p[2] / 100 * mid * LB]) }] : [{ name: 'Male', points: g.m.map((p) => [p[0], p[2] / 100 * middle(a.m) * LB]) }, { name: 'Female', points: g.f.map((p) => [p[0], p[2] / 100 * middle(a.f) * LB]) }],
    band: one ? g.both.map((p) => [p[0], p[1] / 100 * mid * LB, p[3] / 100 * mid * LB]) : null,
    unitMax: middle(a.m) * LB * (one ? 1.1 : 1),
    label: `${b.name} puppy weight chart: pounds from 8 to 78 weeks, half of adult weight at about ${half} weeks`,
    caption: `${b.name}, 8–78 weeks (lb)`,
  });
  const sizeRows = [...peers, b].map((o) => ({ name: o.name, value: ((middle(adult(o).m) + middle(adult(o).f)) / 2) * LB })).sort((x, y) => y.value - x.value);
  const sized = barChart(sizeRows, b.name, 'Adult weight in lb, middle of the AKC range', (v) => show(v));
  const sizeChart = chartImage(`/assets/images/charts/${b.slug}-adult-weight.svg`, sized.svg, sized.w, sized.h,
    `${b.name} adult weight against similar breeds: about ${show(mid * LB)} lb`, `${name} in purple: ${show(mid * LB)} lb`);
  const heavier = sizeRows.findIndex((r) => r.name === b.name);

  const lighter = sizeRows.slice(heavier + 1).map((r) => r.name);
  const heavierNames = sizeRows.slice(0, heavier).map((r) => r.name);
  const faq = [
    [`What does ${an(b.name)} ${b.name} puppy weigh at 12 weeks?`, one ? `${cell(a.m, g.both, 12)} lb, ${b.name} males and females alike.` : `${cell(a.m, g.m, 12)} lb for a male ${b.name}, ${cell(a.f, g.f, 12)} lb for a female ${b.name}.`],
    [`How big do ${b.plural_name} get?`, `${b.weight_note} (AKC) for grown ${b.plural_name}${uk ? `; UK ${b.name} median ${lb(uk.value)} lb` : ''}.`],
    ...(find('birth_g') ? [[`How much does a newborn ${b.name} weigh?`, `${oz(val('birth_g'))}, the mean across ${val('birth_sample').toLocaleString('en-US')} ${b.name} puppies.`]] : []),
  ];

  const body = `${calculator({ kicker: `${b.name} puppy`, result: 'Estimated adult weight', breed: b.slug, fields: [
    field('puppy-weight', 'Weight now', number('puppy-weight', start, 0.1, 200, 0.1)), field('weight-unit', 'Unit', select('weight-unit', UNITS)),
    field('puppy-weeks', 'Age in weeks', number('puppy-weeks', 16, 8, 78, 1)), field('puppy-sex', 'Sex', select('puppy-sex', SEXES)),
  ] })}
${payload({ groups: [groupData(g)], breeds: [breedData(b)] })}
${photo('breed_id', b.id, ctx)}
<h2>${name} puppy weight chart by age</h2>
${figures(`${b.name} puppy weight by age (lb)`, [b.name, ...columns.map((c) => c[0])], AGES.map(([label, w]) => [label, ...columns.map((c) => c[1](w, LB))]))}
${growthChart.html}
<p>Adult ${name} range: ${esc(b.weight_note)} (<a href="https://www.akc.org/dog-breeds/${b.slug}/" rel="noopener">AKC</a>).</p>
${figures(`${b.name} puppy weight by age (kg)`, [b.name, ...columns.map((c) => c[0])], AGES.map(([label, w]) => [label, ...columns.map((c) => c[1](w, 1))]))}
${mark(90) ? `<h2>When does ${an(b.name)} ${name} stop growing?</h2>
<p class="answer"><strong>Around ${ageLabel(mark(95)?.weeks ?? mark(90).weeks)}</strong> (${mark(95) ? 95 : 90}% of ${name} adult weight).</p>` : ''}
<h2>How ${name} size compares</h2>
${sizeChart.html}
<p>${heavierNames.length ? `${esc(heavierNames.join(', '))} ${heavierNames.length > 1 ? 'outweigh' : 'outweighs'} ${an(b.name)} ${name}` : `${b.plural_name} top this group`}${lighter.length ? `; ${esc(lighter.join(', '))} ${heavierNames.length ? 'come' : 'all come'} in lighter` : ''}.</p>
<h2>${name} size and litters</h2>
${facts('breed_id', b.id, ['size', 'growth'], ctx)}
${table(`${b.name} records`, ['Measure', b.name], rows)}
<p class="source-note">Text: ${factCredit('breed_id', b.id, ctx)}</p>
<h2>Questions about ${name} puppy weight</h2>
<div class="faq">${faq.map(([q, ans]) => `<details><summary>${esc(q)}</summary><p>${esc(ans)}</p></details>`).join('')}</div>
${relatedNav([
  { label: `More on the ${b.name}`, links: [[agePage(b, ctx).path, `${b.merged_into_id ? 'Miniature and Toy Poodle' : b.name} age in human years`]] },
  { label: 'Puppies of a similar size', links: peers.map((o) => [weightPage(o, ctx).path, `${o.name} puppy weight`]) },
  { label: 'Puppy tools', links: ['/puppy-weight-calculator/', '/puppy-age-calculator/', '/dog-age-calculator-by-breed/'].filter((p) => ctx.byPath.has(p)).map((p) => [p, ctx.byPath.get(p).nav_label]) },
])}`;

  const description = `${b.name} puppy weight chart by age, 8 weeks to 18 months, with an adult weight calculator. Adult range: ${b.weight_note}.`;
  const img = ctx.images.find((i) => i.breed_id === b.id);
  return {
    h1: `${b.name} puppy weight chart`, title: `${b.name} Puppy Weight Chart by Age | AgePaws`.length <= 60 ? `${b.name} Puppy Weight Chart by Age` : `${b.name} Puppy Weight Chart`, body,
    description: description.length <= 160 ? description : `${b.name} puppy weight chart by age, 8 weeks to 18 months, with a calculator for adult weight.`,
    lede: `${b.name} puppy weight chart and calculator. Half of ${an(b.name)} ${b.name}’s adult weight comes by about ${half} weeks.`,
    script: '/assets/puppy-weight.js',
    files: [growthChart.file, sizeChart.file],
    nodes: [
      { ...webApplication({ path: page.path, h1: `${b.name} puppy weight calculator`, description: `Estimates a ${b.name} puppy’s adult weight from its age and weight.` }), image: [...(img ? [abs(`/${img.file_path}`)] : []), growthChart.src, sizeChart.src] },
      faqPage(faq),
    ],
  };
}

export function puppyWeightHub(page, ctx) {
  const { groups } = ctx.growth;
  const breeds = ctx.breeds.filter((b) => b.growth_group).sort((x, y) => x.name.localeCompare(y.name));
  const giants = ctx.breeds.filter((b) => !b.growth_group);
  const range = (g) => (g.min ? `${Math.round(g.min * LB)}–${Math.round(g.max * LB)} lb` : `Under ${Math.round(g.max * LB)} lb`);
  const src = (slug) => [...ctx.sources.values()].find((s) => s.slug === slug);
  const trait = (name) => Number(ctx.traits.find((t) => t.trait === name)?.value);
  const total = ctx.growth.weights;
  const h1 = 'Puppy weight calculator';
  const half = barChart(groups.map((g) => ({ name: `${range(g)} adult`, value: weeksTo(g.both, 50) })), '', 'Weeks to reach half of adult weight', (v) => `${v} wk`);
  const halfChart = chartImage('/assets/images/charts/puppy-half-weight-by-size.svg', half.svg, half.w, half.h,
    `Puppy weight calculator data: weeks to half of adult weight, from ${weeksTo(groups[0].both, 50)} for small dogs to ${weeksTo(groups[4].both, 50)} for dogs of 66–88 lb`, 'Age at half of adult weight, by adult size');
  const lab = ctx.breeds.find((b) => b.slug === 'labrador-retriever');
  const hubChart = chartFile('/assets/images/charts/puppy-weight-by-size.svg', {
    lines: [{ name: range(groups[0]), points: groups[0].both.map((p) => [p[0], p[2]]) }, { name: range(groups[4]), points: groups[4].both.map((p) => [p[0], p[2]]) }],
    unitMax: 100, label: 'Puppy weight calculator growth curves: percent of adult weight by age in weeks. Small dogs are ahead of large dogs until about 36 weeks.', caption: 'Percent of adult weight, smallest and largest group',
  });
  const body = `${calculator({ kicker: 'Puppy growth', result: 'Estimated adult weight', fields: [
    field('puppy-weight', 'Weight now', number('puppy-weight', 12, 0.1, 200, 0.1)), field('weight-unit', 'Unit', select('weight-unit', UNITS)),
    field('puppy-weeks', 'Age in weeks', number('puppy-weeks', 16, 8, 78, 1)), field('puppy-sex', 'Sex', select('puppy-sex', SEXES)),
    field('puppy-breed', 'Breed', select('puppy-breed', [['', 'Mixed or not listed'], ...breeds.map((b) => [b.slug, b.name])])),
  ] })}
${payload({ groups: groups.map(groupData), breeds: breeds.map(breedData) })}
<h2>Puppy weight chart by adult size</h2>
${figures('Typical weight in lb, by adult weight', ['Age', ...[10, 18, 30, 50, 75].map((x) => `${x} lb adult`)], AGES.map(([label, w]) => [label, ...[10, 18, 30, 50, 75].map((x, i) => show((x * at(groups[i].both, w)[1]) / 100))]))}
<h2>How much of adult weight a puppy has reached</h2>
${figures('Median share of adult weight', ['Age', ...groups.map(range)], AGES.map(([label, w]) => [label, ...groups.map((g) => `${Math.round(at(g.both, w)[1])}%`)]))}
${hubChart.html}
<p>Small dogs reach half their adult weight at about ${weeksTo(groups[0].both, 50)} weeks, and dogs of 66–88 lb at about ${weeksTo(groups[4].both, 50)}.</p>
${halfChart.html}
<h2 id="breeds">Puppy weight charts by breed</h2>
${photo('breed_id', lab.id, ctx)}
${table('Adult weight, and typical puppy weight in lb', ['Breed', 'Adult weight', '8 weeks', '16 weeks', '6 months'], breeds.map((b) => {
    const [a, g] = [adult(b), groupOf(b, ctx)];
    const span = [a.f[0] ?? null, Math.max(a.m[1], a.f[1])];
    return [link(weightPage(b, ctx), b.name), esc(b.weight_note), ...[8, 16, 6 * MONTH].map((w) => `${span[0] === null ? 'up to ' : ''}${cell(span, g.both, w)}`)];
  }))}
<h2>Giant breeds</h2>
<p>The study behind these curves could not fit one to dogs above 88 lb, because ${giants.filter((b) => ['great-dane', 'mastiff', 'rottweiler'].includes(b.slug)).map((b) => `${esc(b.plural_name)}`).join(', ').replace(/, ([^,]*)$/, ' and $1')} grow too differently. We publish no chart for ${giants.map((b) => link(agePage(b, ctx), b.name)).join(', ').replace(/, ([^,]*)$/, ' or $1')}.</p>
<h2>The first week</h2>
<p>Newborn puppies in ${trait('newborn_breeds')} breeds gained ${Math.round(trait('gain_week1_pct'))}% of their birth weight by day seven, and ${Math.round(trait('gain_day2_pct'))}% by day two (${cite(src('pmc10295787'))}).</p>
<h2 id="method">How the puppy weight calculator works</h2>
<p>We calculated the curves from ${Number(total).toLocaleString('en-US')} weights in the US Banfield Pet Hospital records published with ${cite(src('salt-2017-data'))}. We kept healthy purebred dogs in normal body condition as adults, and divided each puppy weight by the same dog’s weight after its second birthday. The breed charts multiply the median share by the breed’s AKC weight range.</p>
<p>The calculator divides your puppy’s weight by that share. With no breed selected, it uses the size group whose curve fits best. Early neutering shifted growth only slightly in the same study.</p>
<p>Data: ${cite(src('salt-2017-data'))}, CC BY 4.0. A puppy whose weight stalls or drops needs a vet, whatever the chart says.</p>
${relatedNav([
  { label: 'Dog tools', links: ['/puppy-age-calculator/', '/dog-age-calculator-by-breed/', '/dog-age-calculator/'].filter((p) => ctx.byPath.has(p)).map((p) => [p, ctx.byPath.get(p).nav_label]) },
  { label: 'Guides', links: ['/blog/how-long-do-dogs-live/', '/blog/how-to-tell-how-old-a-dog-is/'].filter((p) => ctx.byPath.has(p)).map((p) => [p, ctx.byPath.get(p).nav_label]) },
  { label: 'Cats', links: ['/kitten-weight-calculator/'].filter((p) => ctx.byPath.has(p)).map((p) => [p, ctx.byPath.get(p).nav_label]) },
])}`;
  const description = `Puppy weight calculator: estimate a puppy’s adult weight from its age and weight now, with weight charts by age for ${breeds.length} breeds from US vet records.`;
  return {
    h1, body, description, title: 'Puppy Weight Calculator and Growth Charts by Breed', lede: 'Puppy weight calculator: how big your puppy will get, from its age and weight today.', files: [hubChart.file, halfChart.file],
    script: '/assets/puppy-weight.js',
    nodes: [webApplication({ path: page.path, h1, description }), collectionPage({ path: page.path, h1, description }, breeds.map((b) => weightPage(b, ctx)))],
  };
}

export function kittenWeightPage(page, ctx) {
  const { kitten, samples } = ctx.growth;
  const src = [...ctx.sources.values()].find((s) => s.slug === 'salt-2022-data');
  const h1 = 'Kitten weight calculator';
  const gap = (w) => Math.round((at(kitten.m, w)[1] / at(kitten.f, w)[1] - 1) * 100);
  const kgChart = chartFile('/assets/images/charts/kitten-weight-kg.svg', { lines: [{ name: 'Male', points: kitten.m.map((p) => [p[0], p[2]]) }, { name: 'Female', points: kitten.f.map((p) => [p[0], p[2]]) }], unitMax: 5, label: 'Kitten weight in kilograms from 8 to 78 weeks, median male and female', caption: 'Domestic shorthair kittens, median weight in kg' });
  const gapBars = barChart([8, 16, 26, 39, 52, 78].map((w) => ({ name: `${w} weeks`, value: Math.max(0, gap(w)) })), '', 'How much heavier the median male is, %', (v) => `${v}%`);
  const gapChart = chartImage('/assets/images/charts/kitten-weight-male-female-gap.svg', gapBars.svg, gapBars.w, gapBars.h, `Male kittens against female kittens: ${gap(16)}% heavier at 16 weeks, ${gap(52)}% at a year`, 'Male lead over female median weight');
  const kittenChart = chartFile('/assets/images/charts/kitten-weight-by-age.svg', { lines: [{ name: 'Male', points: kitten.m.map((p) => [p[0], p[2] * LB]) }, { name: 'Female', points: kitten.f.map((p) => [p[0], p[2] * LB]) }], unitMax: 11, label: 'Kitten weight calculator chart: median kitten weight in pounds from 8 to 78 weeks, male above female', caption: 'Domestic shorthair kittens, median weight in lb' });
  const range = (sex, w, f) => { const [lo, mid, hi] = at(kitten[sex], w); return `${f(mid)} (${f(lo)}–${f(hi)})`; };
  const kg = (x) => x.toFixed(1);
  const n = ['m', 'f'].flatMap((s) => samples[s].map((r) => r[1])).reduce((a, b) => a + b, 0);
  const body = `${calculator({ kicker: 'Kitten growth', result: 'Typical weight at this age', fields: [
    field('kitten-weight', 'Weight now', number('kitten-weight', 4, 0.1, 30, 0.1)), field('weight-unit', 'Unit', select('weight-unit', UNITS)),
    field('kitten-weeks', 'Age in weeks', number('kitten-weeks', 16, 8, 78, 1)), field('kitten-sex', 'Sex', select('kitten-sex', SEXES)),
  ] })}
${payload({ m: trim(kitten.m), f: trim(kitten.f) })}
<h2>Kitten weight chart by age in pounds</h2>
${figures('Median weight in lb, with the range of the middle 80%', ['Age', 'Male', 'Female'], AGES.map(([label, w]) => [label, range('m', w, lb), range('f', w, lb)]))}
${kittenChart.html}
<h2>Kitten weight in kilograms</h2>
${kgChart.html}
${figures('Median weight in kg, with the range of the middle 80%', ['Age', 'Male', 'Female'], AGES.map(([label, w]) => [label, range('m', w, kg), range('f', w, kg)]))}
<h2>When males pull ahead</h2>
<p>At eight weeks the two medians are the same. Males are ${gap(16)}% heavier at 16 weeks and ${gap(52)}% heavier at a year.</p>
${gapChart.html}
<h2 id="method">How the kitten weight calculator works</h2>
<p>These are medians from ${n.toLocaleString('en-US')} weights of healthy, unneutered domestic shorthair kittens seen at US Banfield Pet Hospitals. All were in ideal condition as young adults (${cite(src)}, CC BY 3.0). Few kittens were weighed between seven and ten months, so that stretch is less certain.</p>
<p>The data cover one type of cat. Large breeds such as the Maine Coon will run heavier, and neutered cats were not included. The calculator does not predict adult weight, because too few kittens in the records were weighed again as adults.</p>
<p>A kitten that loses weight or stops gaining should see a vet.</p>
${relatedNav([
  { label: 'Cat tools', links: ['/kitten-age-calculator/', '/cat-age-calculator/', '/cat-years-to-human-years/'].filter((p) => ctx.byPath.has(p)).map((p) => [p, ctx.byPath.get(p).nav_label]) },
  { label: 'Guides', links: ['/blog/cat-lifespan/', '/blog/senior-cat-care/'].filter((p) => ctx.byPath.has(p)).map((p) => [p, ctx.byPath.get(p).nav_label]) },
  { label: 'Dogs', links: ['/puppy-weight-calculator/'].filter((p) => ctx.byPath.has(p)).map((p) => [p, ctx.byPath.get(p).nav_label]) },
])}`;
  const description = 'Kitten weight calculator and chart by age, 8 weeks to 18 months, for male and female kittens in pounds and kilograms, from US vet records.';
  return { h1, body, description, title: 'Kitten Weight Calculator and Chart by Age', lede: 'Kitten weight calculator: typical weight from 8 weeks to 18 months, and where your kitten sits in the range.', files: [kittenChart.file, kgChart.file, gapChart.file], script: '/assets/kitten-weight.js', nodes: [webApplication({ path: page.path, h1, description })] };
}
