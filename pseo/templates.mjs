// Page bodies. Each builder takes the page row plus context and returns { title, h1, description, lede, crumbs, body, nodes }.
import { site } from './config.mjs';
import { esc, footerHtml, header } from './chrome.mjs';
import { cite, conditionName, ext, factCredit, facts, faqHtml, link, pct, photo, relatedNav, stageTable, table } from './html.mjs';
import { abs, breadcrumbList, collectionPage, faqPage, graph, webApplication } from './jsonld.mjs';
import { barChart, chartImage, svgFile } from './charts.mjs';
import { model, sentence } from './sync.mjs';
import { visualRegion } from './visuals.mjs';
import { MATURITY_HUMAN, RECORD_HUMAN, TOP_HUMAN, formatAge, humanAge, stageAt, stages } from '../assets/pet-age-model.mjs';

const lc = (s) => s.toLowerCase();
const an = (s) => (/^[aeiou]/i.test(s) ? 'an' : 'a');
const n0 = (x) => String(Math.round(x));

/** Conversion curve with the senior quarter shaded. Drawn from the same model as the table. */
function curve(s) {
  const m = model(s);
  const [w, h, l, r, t, b] = [720, 300, 46, 18, 18, 44];
  const x = (a) => l + (a / m.top) * (w - l - r);
  const y = (v) => h - b - (v / TOP_HUMAN) * (h - t - b);
  const f = (v) => v.toFixed(1);
  const step = [0.5, 1, 2, 5, 10].find((k) => m.top / k <= 8) ?? 10;
  const xs = Array.from({ length: Math.floor(m.top / step) + 1 }, (_, i) => i * step);
  const senior = m.top * 0.75;
  const name = lc(s.common_name);
  const svg = svgFile(w, h, `<rect class="curve-senior" x="${f(x(senior))}" y="${t}" width="${f(x(m.top) - x(senior))}" height="${h - t - b}"/>
${[0, 20, 40, 60, 80].map((v) => `<line class="curve-grid" x1="${l}" x2="${w - r}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="curve-tick" x="${l - 8}" y="${f(y(v) + 4)}" text-anchor="end">${v}</text>`).join('')}
${xs.map((a) => `<text class="curve-tick" x="${f(x(a))}" y="${h - b + 18}" text-anchor="middle">${a}</text>`).join('')}
<polyline class="curve-line" points="${f(x(0))},${f(y(0))} ${f(x(m.maturity))},${f(y(MATURITY_HUMAN))} ${f(x(m.top))},${f(y(TOP_HUMAN))}"/>
<circle class="curve-dot" cx="${f(x(m.maturity))}" cy="${f(y(MATURITY_HUMAN))}" r="5"/>
<text class="curve-label" x="${f(x(m.maturity) + 12)}" y="${f(y(MATURITY_HUMAN) + 16)}">Maturity</text>
<text class="curve-label" x="${f((x(senior) + x(m.top)) / 2)}" y="${h - b - 10}" text-anchor="middle">Senior</text>
<text class="curve-tick" x="${f((l + w - r) / 2)}" y="${h - 6}" text-anchor="middle">${esc(sentence(s.common_name))} age in years</text>`);
  return chartImage(`/assets/images/charts/${s.slug}-age-chart.svg`, svg, w, h,
    `${sentence(s.common_name)} age chart: ${n0(MATURITY_HUMAN)} human years at maturity, ${n0(humanAge(m.top / 2, m))} at ${formatAge(m.top / 2)}, 80 at ${formatAge(m.top)}`,
    `${esc(sentence(s.common_name))} age curve, senior ${esc(lc(s.common_name))} years shaded`);
}

/** Typical top lifespan of this species among the small pets on the site, as a bar chart image. */
function lifespanChart(s, ctx) {
  const all = [...ctx.species.values()].map((x) => ({ name: sentence(x.common_name), value: Number(x.lifespan_max_y) })).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
  const own = sentence(s.common_name);
  const i = all.findIndex((x) => x.name === own);
  const start = Math.max(0, Math.min(i - 3, all.length - 7));
  const rows = all.slice(start, start + 7);
  const { svg, w, h } = barChart(rows, own, 'Top of the typical lifespan, years', (v) => String(v));
  return { rows, own, ...chartImage(`/assets/images/charts/${s.slug}-lifespan.svg`, svg, w, h,
    `${own} lifespan compared with other small pets: up to ${Number(s.lifespan_max_y)} years`, `${esc(own)} lifespan in purple`) };
}

function calculator(s) {
  const m = model(s);
  const start = Math.max(1, Math.round(m.top / 2));
  const human = humanAge(start, m);
  return `<div class="calc calc--pet" data-maturity="${m.maturity}" data-top="${m.top}" data-record="${s.record_max_y}" data-name="${esc(lc(s.common_name))}">
<div class="calc-top"><span class="calc-kicker">${esc(sentence(s.common_name))} age</span></div>
<form id="pet-age-form" novalidate><div class="age-row">
<div class="age-field"><label for="pet-years">Years</label><input id="pet-years" type="number" inputmode="numeric" min="0" max="${Math.floor(s.record_max_y)}" step="1" value="${start}"></div>
<div class="age-field"><label for="pet-months">Months</label><input id="pet-months" type="number" inputmode="numeric" min="0" max="11" step="1" value="0"></div>
</div><div class="calc-actions"><button class="btn" type="submit">Calculate</button></div></form>
<div class="result" aria-live="polite"><span class="result-label">Human years</span><strong class="result-number" id="pet-result">${n0(human)}</strong><p class="pace-note" id="pet-note">${stageAt(start, m)}</p></div></div>`;
}

const crumbsFor = (page, ctx) => {
  const out = [];
  for (let p = page; p; p = ctx.byId.get(p.parent_id)) out.unshift({ href: p.path, label: p.role === 'home' ? 'Home' : p.nav_label });
  return out;
};

const grams = (g) => (g >= 1000 ? `${(g / 1000).toFixed(1)} kg (${(g / 453.6).toFixed(1)} lb)` : `${Number(g.toFixed(g < 10 ? 2 : 0))} g (${(g / 28.35).toFixed(g < 28 ? 2 : 1)} oz)`);
const TRAITS = [
  ['adult_weight_g', 'Adult weight', grams], ['birth_weight_g', 'Birth weight', grams], ['weaning_weight_g', 'Weight at weaning', grams],
  ['gestation_d', 'Pregnancy or incubation', (d) => `${d} days`], ['weaning_d', 'Weaned at', (d) => `${d} days`],
  ['litter_size', 'Litter or clutch', String], ['litters_per_year', 'Litters a year', String],
];

const factsTable = (s, ctx) => {
  const src = (id) => { const x = ctx.sources.get(id); return `<a href="${esc(x.url)}" rel="noopener">${x.slug === 'anage' ? 'AnAge' : 'Merck'}</a>`; };
  const traits = new Map(ctx.traits.filter((x) => x.species_id === s.id).map((x) => [x.trait, Number(x.value)]));
  return table(`${sentence(s.common_name)} facts`, ['Measure', `${sentence(s.common_name)} (${s.sci_name})`], [
    ['Lifespan', `${esc(s.lifespan_note)} (${src(s.source_id)})`],
    ['Maturity', `${esc(s.maturity_note)} (${src(s.maturity_source_id)})`],
    ['Record', `${Number(s.record_max_y)} years (${src(s.record_source_id)})`],
    ...TRAITS.filter(([k]) => traits.has(k)).map(([k, label, f]) => [label, f(traits.get(k))]),
  ]);
};

/** Vet-record tables for the species that have an open-access study. */
function speciesHealth(s, ctx) {
  const m = model(s);
  const rows = ctx.conditions.filter((c) => c.species_id === s.id);
  const top = (level, n) => rows.filter((c) => c.level === level).sort((a, b) => b.percent - a.percent).slice(0, n);
  const seen = top('disorder', 12).length ? top('disorder', 12) : top('group', 12);
  if (!seen.length) return '';
  const deaths = top('death', 10);
  const name = sentence(s.common_name);
  const source = cite(ctx.sources.get(seen[0].source_id));
  const aged = seen.some((c) => c.median_age_y);
  return `<h2>What vets diagnose in ${esc(lc(s.plural_name))}</h2>
${table(`${name} diagnoses, share of ${seen[0].sample?.toLocaleString('en-US') ?? ''} UK patients`, ['Diagnosis', 'Share', ...(aged ? ['Median age'] : [])], seen.map((c) => [esc(conditionName(c.name)), pct(c.percent), ...(aged ? [c.median_age_y ? `${Number(c.median_age_y)} years` : '–'] : [])]))}
${deaths.length ? table(`${name} causes of death`, ['Cause', 'Share', 'Median age at death', 'Human years'], deaths.map((c) => [esc(conditionName(c.name)), pct(c.percent), c.median_age_y ? `${Number(c.median_age_y)} years` : '–', c.median_age_y ? n0(humanAge(Number(c.median_age_y), m)) : '–'])) : ''}
<p>Data: ${source}, CC BY 4.0.</p>`;
}

export function speciesPage(page, ctx) {
  const s = ctx.species.get(page.species_id);
  const m = model(s);
  const name = lc(s.common_name);
  const rows = ctx.ageMap.filter((r) => r.species_id === s.id);
  const group = ctx.pages.filter((p) => p.parent_id === page.parent_id && p.id !== page.id);
  // The three species before and after this one, wrapping around, so every species page gets the same number of links.
  const ring = [...group, page].sort((x, y) => x.path.localeCompare(y.path));
  const i = ring.indexOf(page);
  const related = [-3, -2, -1, 1, 2, 3].map((d) => ring[(i + d + ring.length) % ring.length]).filter((p, k, all) => p !== page && all.indexOf(p) === k);
  const senior = stages(m)[3];
  const h1 = `${sentence(s.common_name)} age calculator`;
  const at = (a) => n0(humanAge(a, m));

  const Name = sentence(s.common_name);
  const Plural = sentence(s.plural_name);
  const ageChart = curve(s);
  const life = lifespanChart(s, ctx);
  const traits = new Map(ctx.traits.filter((x) => x.species_id === s.id).map((x) => [x.trait, Number(x.value)]));
  const mid = Math.max(0.5, Math.round(m.top / 2));
  const background = facts('species_id', s.id, ['background'], ctx);
  const care = facts('species_id', s.id, ['size'], ctx);
  const faq = [
    [`How old is a ${formatAge(mid)} ${name} in human years?`, `${at(mid)} human years for that ${name}.`],
    [`When is ${an(name)} ${name} fully grown?`, `${Plural} mature at ${s.maturity_note} (${name} maturity = ${MATURITY_HUMAN} human years).`],
    ...(traits.has('adult_weight_g') ? [[`How much does an adult ${name} weigh?`, `${grams(traits.get('adult_weight_g'))}, ${name} adult mean (AnAge).`]] : []),
    ...(traits.has('litter_size') ? [[`How many young does ${an(name)} ${name} have?`, `${traits.get('litter_size')} per ${name} litter${traits.has('litters_per_year') ? `; ${traits.get('litters_per_year')} ${name} litters yearly` : ''} (AnAge).`]] : []),
  ];

  const body = `${calculator(s)}
${photo('species_id', s.id, ctx)}
${factsTable(s, ctx)}
<h2>${esc(Name)} age calculator chart: years to human years</h2>
${stageTable(`Human years by age, ${name}`, [Name, 'Human'], rows.map((r) => [r.life_stage, formatAge(Number(r.pet_age_y)), n0(r.human_age_y)]))}
${ageChart.html}
<h2>When is ${an(name)} ${esc(name)} old?</h2>
<p>${esc(Plural)} are senior from ${formatAge(senior.start)}, about ${at(senior.start)} in ${link(ctx.byPath.get('/methodology/'), 'human years')}.</p>
${facts('species_id', s.id, ['lifespan'], ctx)}
<h2>${esc(Name)} lifespan against other small pets</h2>
${life.html}
<h2>${esc(Name)} growth and health</h2>
${facts('species_id', s.id, ['growth', 'health'], ctx)}
${speciesHealth(s, ctx)}
${care ? `<h2>${esc(Name)} size, habits and care</h2>
${care}` : ''}
<h2>Questions about ${esc(name)} age</h2>
<div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
${background ? `<h2>Where ${esc(lc(s.plural_name))} come from</h2>\n${background}` : ''}
<p class="source-note">Text: ${factCredit('species_id', s.id, ctx)}</p>
${relatedNav([
  { label: 'Other small pets', links: related.map((p) => [p.path, `${sentence(ctx.species.get(p.species_id).common_name)} age calculator`]) },
  { label: 'More from AgePaws', links: [['/small-pet-age-calculator/', 'All small pet age calculators'], ['/methodology/', 'How the human-year scale works']] },
])}`;

  const description = `${Name} age calculator: convert ${name} years to human years. ${Plural} typically live ${s.lifespan_note}; see the age chart, life stages and facts.`;
  const img = ctx.images.find((x) => x.species_id === s.id);
  return {
    h1, description, body,
    title: `${s.common_name} Age Calculator: Human Years Chart`,
    lede: `${Name} age calculator: convert ${an(name)} ${name}’s age to human years, up to the ${Number(s.record_max_y)}-year ${name} record.`,
    script: '/assets/pet-age.js',
    files: [ageChart.file, life.file],
    nodes: [
      { ...webApplication({ path: page.path, h1, description }), image: [...(img ? [abs(`/${img.file_path}`)] : []), ageChart.src, life.src] },
      faqPage(faq),
    ],
  };
}

export function smallPetHub(page, ctx) {
  const subs = ctx.pages.filter((p) => p.parent_id === page.id).map((p) => ({ p, s: ctx.species.get(p.species_id) })).sort((a, b) => a.s.sort_order - b.s.sort_order);
  const groups = [...new Set(subs.map((x) => x.s.group_name))];
  const h1 = 'Small pet age calculators';
  const hubFiles = [];
  const description = `Small pet age calculator for ${subs.length} species: convert the age of hamsters, rabbits, guinea pigs, bearded dragons, snakes, and budgies to human years.`;
  const spread = barChart(subs.map(({ s }) => ({ name: sentence(s.common_name), value: Number(s.lifespan_max_y) })).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name)), '', 'Top of the typical lifespan, years', (v) => String(v));
  const longest = subs.reduce((a, b) => (Number(b.s.lifespan_max_y) > Number(a.s.lifespan_max_y) ? b : a)).s;
  const shortest = subs.reduce((a, b) => (Number(b.s.lifespan_max_y) < Number(a.s.lifespan_max_y) ? b : a)).s;
  const spreadChart = chartImage('/assets/images/charts/small-pet-lifespans.svg', spread.svg, spread.w, spread.h,
    `Small pet age calculator species by typical lifespan, from ${Number(shortest.lifespan_max_y)} years for the ${lc(shortest.common_name)} to ${Number(longest.lifespan_max_y)} for the ${lc(longest.common_name)}`, 'Top of each species’ typical lifespan, in years');
  const faq = [
    ['Why can’t I multiply by seven?', 'The seven-year rule was a rough fit for dogs and fits small pets far worse. By our estimate a hamster gets through most of a human lifetime in two years, while a box turtle needs about fifty.'],
    ['Are these human ages scientific?', 'The lifespans and maturity ages are published figures. The conversion between species is a comparison we built from them, not a laboratory measurement.'],
    ['Why is my pet missing?', 'We add a species only when a veterinary or scientific source gives both a typical lifespan range and an age at maturity. Ferrets, hedgehogs, leopard geckos, and cockatiels are waiting on one of those two.'],
  ];
  const body = `<p>Pick your pet for a calculator that accepts years and months, a full age chart, and published facts on lifespan and health.</p>
${visualRegion('visual-photo-hamster', ctx, hubFiles)}
${groups.map((g) => `<h2>Age calculators for ${esc(lc(g))}</h2>
${table(`${g}: typical lifespan and human-year pace`, ['Pet', 'Typical lifespan', 'Age 1 in human years', 'Senior from'], subs.filter((x) => x.s.group_name === g).map(({ p, s }) => [link(p, sentence(s.common_name)), esc(s.lifespan_note), n0(humanAge(1, model(s))), formatAge(model(s).top * 0.75)]))}`).join('\n')}
${spreadChart.html}
<h2>Why the small pet age calculator uses separate scales</h2>
<p>Among these animals, the first birthday means very different things. A one-year-old mouse is middle-aged, a one-year-old guinea pig is a young adult, and a one-year-old ball python is years from breeding. A single multiplier cannot cover that, so each calculator uses its own species’ maturity age and lifespan.</p>
<p>The pattern is loosely tied to size in mammals, where mice and hamsters live shorter lives than rabbits and chinchillas. It breaks down across groups: a budgie weighs about as much as a mouse and can live several times longer, and a box turtle outlasts nearly everything else kept at home.</p>
${visualRegion('visual-small-pet-age-one', ctx, hubFiles)}
<p>${(() => {
    const byTop = [...subs].sort((x, y) => Number(x.s.lifespan_max_y) - Number(y.s.lifespan_max_y));
    const byOne = [...subs].sort((x, y) => humanAge(1, model(y.s)) - humanAge(1, model(x.s)));
    const [short, long, fast, slow] = [byTop[0].s, byTop.at(-1).s, byOne[0].s, byOne.at(-1).s];
    return `Typical lifespans on these pages run from ${Number(short.lifespan_max_y)} years for ${esc(lc(short.plural_name))} to ${Number(long.lifespan_max_y)} for ${esc(lc(long.plural_name))}. At the first birthday ${an(lc(fast.common_name))} ${esc(lc(fast.common_name))} is already about ${n0(humanAge(1, model(fast)))} in human years, while ${an(lc(slow.common_name))} ${esc(lc(slow.common_name))} is about ${n0(humanAge(1, model(slow)))}.`;
  })()}</p>
<h2>Where dogs and cats fit</h2>
<p>Dogs and cats have better-studied curves of their own. Use the ${link(ctx.byPath.get('/dog-age-calculator/'), 'dog age calculator')} or the ${link(ctx.byPath.get('/cat-age-calculator/'), 'cat age calculator')} for those.</p>
${faqHtml(faq)}
<h2>Where the lifespans come from</h2>
${[...new Set(subs.map((x) => x.s.source_id))].map((id) => { const src = ctx.sources.get(id); const names = subs.filter((x) => x.s.source_id === id).map((x) => lc(x.s.plural_name)); return `<p><a href="${esc(src.url)}" rel="noopener">${esc(src.name)}</a> gives the typical lifespan for ${esc(names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0])}.</p>`; }).join('\n')}
<p>Every lifespan and maturity figure is listed with its source on the ${link(ctx.byPath.get('/methodology/'), 'methodology page')}.</p>`;
  return { h1, description, body, title: 'Small Pet Age Calculators: Human Years by Species', lede: `Small pet age calculator for ${subs.length} species, each with its own lifespan and its own scale.`, files: [spreadChart.file, ...hubFiles], nodes: [collectionPage({ path: page.path, h1, description }, subs.map((x) => x.p)), faqPage(faq)] };
}

export function methodologyPage(page, ctx) {
  const files = [];
  const species = [...ctx.species.values()].sort((a, b) => a.sort_order - b.sort_order);
  const h1 = 'Methodology and sources';
  const ham = species.find((s) => s.slug === 'hamster');
  const body = `<h2>What a human-year figure is</h2>
<p>It is a comparison of life stages. It does not measure biological age, predict how long an animal will live, or replace a veterinary exam.</p>
<h2>Small pets</h2>
<p>No published formula converts small-pet ages to human ages, so we use three fixed points per species and straight lines between them.</p>
<ol>
<li><strong>Sexual maturity equals ${MATURITY_HUMAN} human years.</strong> That is the midpoint of the female and male human entries in AnAge, 4,745 and 5,110 days. Where a source gives a range for the animal, we use its midpoint.</li>
<li><strong>The top of the typical lifespan range equals ${TOP_HUMAN} human years.</strong> This one is our choice. We use typical ranges and not record ages, because records would make ordinary pets look far younger than they are.</li>
<li><strong>The longest recorded life equals ${RECORD_HUMAN} human years.</strong> That is the human record in AnAge. It only affects animals that have already passed their typical range.</li>
</ol>
<p>Example: a one-year-old hamster. Hamsters mature at ${esc(ham.maturity_note)} and the typical range tops out at two years. One year falls a little under halfway between those points, which gives about ${n0(humanAge(1, model(ham)))}.</p>
<p>The senior stage starts at the last quarter of the typical range. <a href="https://www.aaha.org/resources/life-stage-canine-2019/canine-life-stage-definitions/" rel="noopener">Canine guidelines from the American Animal Hospital Association</a> define senior dogs that way; applying it to other animals is our extension.</p>
${visualRegion('visual-hamster-model', ctx, files)}
<h2>Species data</h2>
${table('Published figures used by the small-pet calculators', ['Species', 'Typical lifespan', 'Maturity', 'Record', 'Sources'], species.map((s) => [
    link(ctx.byPath.get(`/${s.slug}-age-calculator/`), sentence(s.common_name)), esc(s.lifespan_note), esc(s.maturity_note), `${Number(s.record_max_y)} years`,
    [...new Set([s.source_id, s.maturity_source_id, s.record_source_id])].map((id) => `<a href="${esc(ctx.sources.get(id).url)}" rel="noopener">${esc(ctx.sources.get(id).name.split(':')[0] === 'AnAge' ? 'AnAge' : 'Merck')}</a>`).join(', '),
  ]))}
<p>Known weak spots: the rabbit range comes from a laboratory-animal table and is probably low for house rabbits. AnAge rates its bearded dragon entry as questionable. The box turtle record comes from a wild animal.</p>
<h2>Dogs and cats</h2>
<p>Dogs and cats use a staged curve: about 15 human years at the first birthday and 24 at the second. Cats then add 4 a year. Dogs add 4, 5, 6, or 7 depending on adult size. The ${link(ctx.byPath.get('/dog-age-calculator/'), 'dog')} and ${link(ctx.byPath.get('/cat-age-calculator/'), 'cat')} calculators explain the details.</p>
<p>The ${link(ctx.byPath.get('/dog-age-calculator-by-breed/'), 'breed pages')} use the same curve, with the size group taken from the middle of the breed’s AKC weight range. They start the senior stage at the last quarter of the breed’s own life expectancy, using the middle of the AKC range rounded to the nearest half year. The general calculators use one senior age per size group, which is earlier for most breeds.</p>
${visualRegion('visual-dog-by-size', ctx, files)}
${visualRegion('visual-cat-curve', ctx, files)}
<h2 id="breed-data">How to read the breed figures</h2>
<ul>
<li><strong>Percentages in an age chart</strong> show how far an age is through the breed’s life expectancy in years. One column uses the middle of the AKC range and the other the UK median.</li>
<li><strong>Median survival</strong> is the age by which half the dogs in a UK study of 584,734 had died. The range after it is the 95% confidence interval. It is a study result, and usually differs from the range a kennel club prints.</li>
<li><strong>Vet diagnoses</strong> are the share of dogs of that breed with the condition recorded at UK practices during one study year. The median age is that of the affected dogs, so a low figure can also reflect a young population.</li>
<li><strong>Owner reports</strong> come from the Dog Aging Project in the United States and cover a dog’s whole life so far. “Compared with other purebreds” is the age-adjusted ratio the authors published. We list it only where their corrected p-value is below 0.05.</li>
<li><strong>Causes of death</strong> use each study’s own groups. Shares do not add up to 100%, because we leave out deaths with no diagnosis.</li>
</ul>
<p>A breed page shows only what a source reports for that breed. The UK studies and kennel club survey list the English Cocker Spaniel, so their figures do not appear on our American Cocker Spaniel page. Two sources list “Poodle” without a size. We show those figures on the Standard Poodle page and label them.</p>
<h2>Data credits</h2>
<ul>${[...ctx.sources.values()].filter((x) => x.slug !== 'agepaws-model' && !x.slug.startsWith('wikipedia-')).map((x) => `<li>${ext(x)}${x.citation ? `. ${esc(x.citation)}` : ''}${x.license.startsWith('CC') ? `, ${esc(x.license)}` : ''}</li>`).join('')}</ul>
<p>Background text is restated from Wikipedia articles, linked by revision on each page. Photos are credited beside each image.</p>`;
  return { h1, body, files, title: 'How AgePaws Calculates Pet Ages: Methods and Sources', description: 'The formulas, published lifespan and maturity figures, and known limits behind every AgePaws pet age calculator.', lede: 'The formulas behind the calculators, the published figures they use, and where they are weakest.', nodes: [] };
}

export function renderPage(page, parts, ctx) {
  const crumbs = crumbsFor(page, ctx);
  const branded = site.titleTemplate.replace('%s', parts.title);
  const title = parts.title.includes(site.brand) || branded.length > 65 ? parts.title : branded;
  const url = abs(page.path);
  const ld = JSON.stringify(graph([...parts.nodes, breadcrumbList(crumbs)])).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="${site.locale}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(parts.description)}">
  <meta name="robots" content="${page.indexable ? 'index,follow' : 'noindex,follow'}">
  <link rel="canonical" href="${url}">
  <meta name="theme-color" content="${site.themeColor}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/styles.css?v=${site.assetVersion}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${site.brand}">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(parts.description)}">
  <meta name="twitter:card" content="summary">
  <script type="application/ld+json">${ld}</script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  ${header(page, ctx.byPath)}

  <main id="main"><div class="wrap-narrow"><div class="article-hero">
      <nav class="breadcrumb" aria-label="Breadcrumb">${crumbs.map((c, i) => (i === crumbs.length - 1 ? `<span aria-current="page">${esc(c.label)}</span>` : `<a href="${c.href}">${esc(c.label)}</a><span aria-hidden="true">/</span>`)).join('')}</nav>
      <h1>${esc(parts.h1)}</h1><p class="lede">${esc(parts.lede)}</p></div>
    <article class="article-body prose">
${parts.body}
    </article></div></main>

  ${footerHtml(ctx.byPath, page)}
  <script src="/assets/nav.js?v=${site.assetVersion}" defer></script>${parts.script ? `
  <script type="module" src="${parts.script}?v=${site.assetVersion}"></script>` : ''}
</body>
</html>
`;
}
