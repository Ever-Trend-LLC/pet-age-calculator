// Page bodies. Each builder takes the page row plus context and returns { title, h1, description, lede, crumbs, body, nodes }.
import { site } from './config.mjs';
import { esc, footerHtml, header } from './chrome.mjs';
import { ext, faqHtml, link, table } from './html.mjs';
import { abs, breadcrumbList, collectionPage, faqPage, graph, webApplication } from './jsonld.mjs';
import { model, sentence } from './sync.mjs';
import { MATURITY_HUMAN, RECORD_HUMAN, TOP_HUMAN, formatAge, humanAge, humanPerYear, stageAt, stages } from '../assets/pet-age-model.mjs';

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
  return `<figure class="age-curve">
<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Line chart: ${esc(name)} age against human years. ${n0(MATURITY_HUMAN)} at maturity, ${n0(humanAge(m.top / 2, m))} at ${formatAge(m.top / 2)}, 80 at ${formatAge(m.top)}.">
<rect class="curve-senior" x="${f(x(senior))}" y="${t}" width="${f(x(m.top) - x(senior))}" height="${h - t - b}"/>
${[0, 20, 40, 60, 80].map((v) => `<line class="curve-grid" x1="${l}" x2="${w - r}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="curve-tick" x="${l - 8}" y="${f(y(v) + 4)}" text-anchor="end">${v}</text>`).join('')}
${xs.map((a) => `<text class="curve-tick" x="${f(x(a))}" y="${h - b + 18}" text-anchor="middle">${a}</text>`).join('')}
<polyline class="curve-line" points="${f(x(0))},${f(y(0))} ${f(x(m.maturity))},${f(y(MATURITY_HUMAN))} ${f(x(m.top))},${f(y(TOP_HUMAN))}"/>
<circle class="curve-dot" cx="${f(x(m.maturity))}" cy="${f(y(MATURITY_HUMAN))}" r="5"/>
<text class="curve-label" x="${f(x(m.maturity) + 12)}" y="${f(y(MATURITY_HUMAN) + 16)}">Maturity</text>
<text class="curve-label" x="${f((x(senior) + x(m.top)) / 2)}" y="${h - b - 10}" text-anchor="middle">Senior</text>
<text class="curve-tick" x="${f((l + w - r) / 2)}" y="${h - 6}" text-anchor="middle">${esc(sentence(s.common_name))} age in years</text>
</svg>
<figcaption>Human-year equivalent by age. The slope is steep before maturity, then steady to the top of the typical range.</figcaption>
</figure>`;
}

function licenseLink(license) {
  if (license === 'PD') return 'public domain';
  if (license === 'CC0') return '<a href="https://creativecommons.org/publicdomain/zero/1.0/" rel="license noopener">CC0</a>';
  const [, type, version] = license.match(/^CC (BY(?:-SA)?) (\d\.\d)$/);
  return `<a href="https://creativecommons.org/licenses/${type.toLowerCase()}/${version}/" rel="license noopener">${license}</a>`;
}

function photo(s, ctx) {
  const img = ctx.images.find((i) => i.species_id === s.id);
  if (!img) return '';
  return `<figure class="species-photo"><img src="/${esc(img.file_path)}" width="${img.width}" height="${img.height}" alt="${esc(img.alt)}" loading="lazy" decoding="async"><figcaption>Photo: <a href="${esc(img.origin_url)}" rel="noopener">${esc(img.author)}</a>, ${licenseLink(img.license)}, resized</figcaption></figure>`;
}

function calculator(s) {
  const m = model(s);
  const start = Math.max(1, Math.round(m.top / 2));
  const human = humanAge(start, m);
  return `<div class="calc calc--pet" data-maturity="${m.maturity}" data-top="${m.top}" data-record="${s.record_max_y}" data-name="${esc(lc(s.common_name))}">
<div class="calc-top"><span class="calc-kicker">${esc(sentence(s.common_name))} · Human-year equivalent</span></div>
<form id="pet-age-form" novalidate><div class="age-row">
<div class="age-field"><label for="pet-years">Years</label><input id="pet-years" type="number" inputmode="numeric" min="0" max="${Math.floor(s.record_max_y)}" step="1" value="${start}"></div>
<div class="age-field"><label for="pet-months">Months</label><input id="pet-months" type="number" inputmode="numeric" min="0" max="11" step="1" value="0"></div>
</div><div class="calc-actions"><button class="btn" type="submit">Calculate</button></div></form>
<div class="result" aria-live="polite"><span class="result-label">Estimated human years</span><strong class="result-number" id="pet-result">${n0(human)}</strong><p class="pace-note" id="pet-note">Life stage: ${lc(stageAt(start, m))}.</p></div></div>`;
}

const crumbsFor = (page, ctx) => {
  const out = [];
  for (let p = page; p; p = ctx.byId.get(p.parent_id)) out.unshift({ href: p.path, label: p.role === 'home' ? 'Home' : p.nav_label });
  return out;
};

const sourcesHtml = (s, ctx) => {
  const [life, mat, rec] = [s.source_id, s.maturity_source_id, s.record_source_id].map((id) => ctx.sources.get(id));
  const items = [
    `Typical lifespan, ${esc(s.lifespan_note)}: ${ext(life)}`,
    `Sexual maturity, ${esc(s.maturity_note)}: ${ext(mat)}`,
    `Longest recorded life, ${Number(s.record_max_y)} years: ${ext(rec)} (CC BY 3.0)`,
  ];
  return `<h2>Where the numbers come from</h2>\n<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>\n<p>No study has measured human-equivalent ages for ${esc(lc(s.plural_name))}. The conversion is our own comparison built on those three figures, and the ${link(ctx.byPath.get('/methodology/'), 'methodology page')} shows the formula.</p>`;
};

export function speciesPage(page, ctx) {
  const s = ctx.species.get(page.species_id);
  const copy = ctx.copy[s.slug];
  const m = model(s);
  const name = lc(s.common_name);
  const plural = lc(s.plural_name);
  const rows = ctx.ageMap.filter((r) => r.species_id === s.id);
  const leaves = new Map(ctx.pages.filter((p) => p.parent_id === page.id).map((p) => [Number(p.param_value), p]));
  const group = ctx.pages.filter((p) => p.parent_id === page.parent_id && p.id !== page.id);
  const sameGroup = group.filter((p) => ctx.species.get(p.species_id).group_name === s.group_name);
  const related = [...sameGroup, ...group.filter((p) => !sameGroup.includes(p))].slice(0, 6);
  const [juv, young, mature, senior] = stages(m);
  const h1 = `${sentence(s.common_name)} age calculator`;
  const at = (a) => n0(humanAge(a, m));

  const body = `${calculator(s)}
<h2>${esc(sentence(s.common_name))} years to human years chart</h2>
<p>${esc(sentence(s.plural_name))} typically live ${esc(s.lifespan_note)} and mature at ${esc(s.maturity_note)}. Once grown, each ${esc(name)} year counts for about ${humanPerYear(m) < 10 ? humanPerYear(m).toFixed(1) : n0(humanPerYear(m))} human years.</p>
${table(`${sentence(s.common_name)} age in human years`, [`${sentence(s.common_name)} age`, 'Human years', 'Life stage'], rows.map((r) => {
    const age = Number(r.pet_age_y);
    const leaf = leaves.get(age);
    return [leaf ? `<a href="${leaf.path}">${formatAge(age)}</a>` : formatAge(age), n0(r.human_age_y), esc(r.life_stage)];
  }))}
${curve(s)}
<h2>How ${esc(plural)} age</h2>
${copy.pace.map((p) => `<p>${esc(p)}</p>`).join('\n')}
${photo(s, ctx)}
<h2>Life stages for ${an(name)} ${esc(name)}</h2>
<ul>
<li><strong>${juv.label}:</strong> up to ${esc(s.maturity_note)}</li>
<li><strong>${young.label}:</strong> from maturity to ${formatAge(mature.start)}</li>
<li><strong>${mature.label}:</strong> ${formatAge(mature.start)} to ${formatAge(senior.start)}</li>
<li><strong>${senior.label}:</strong> ${formatAge(senior.start)} and over, about ${at(senior.start)} in human years</li>
</ul>
<h2>Signs ${an(name)} ${esc(name)} is getting older</h2>
<ul>${copy.signs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<p>Any of these can also mean illness at a younger age, so have a sudden change checked instead of waiting it out.</p>
<h2>Caring for an aging ${esc(name)}</h2>
<ul>${copy.care.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
${faqHtml(copy.faq)}
${sourcesHtml(s, ctx)}
<h2>Compare other pets</h2>
<ul class="link-grid">${related.map((p) => `<li>${link(p)}</li>`).join('')}<li>${link(ctx.byPath.get('/small-pet-age-calculator/'))}</li></ul>`;

  const description = `Convert ${name} years to human years. ${sentence(s.plural_name)} typically live ${s.lifespan_note}; see the age chart, life stages, and signs of aging.`;
  return {
    h1, description, body,
    title: `${s.common_name} Age Calculator: Human Years Chart`,
    lede: `Enter your ${name}’s age to see the human-year equivalent and life stage.`,
    script: '/assets/pet-age.js',
    nodes: [webApplication({ path: page.path, h1, description }), faqPage(copy.faq)],
  };
}

export function leafPage(page, ctx) {
  const s = ctx.species.get(page.species_id);
  const copy = ctx.copy[s.slug];
  const m = model(s);
  const name = lc(s.common_name);
  const n = Number(page.param_value);
  const parent = ctx.byId.get(page.parent_id);
  const stage = stageAt(n, m);
  const human = n0(humanAge(n, m));
  const siblings = ctx.pages.filter((p) => p.parent_id === page.parent_id).sort((a, b) => a.param_value - b.param_value);
  const i = siblings.findIndex((p) => p.id === page.id);
  const near = [siblings[i - 1], siblings[i + 1]].filter(Boolean);
  const peers = ctx.pages.filter((p) => p.role === 'leaf' && p.species_id !== s.id && Number(p.param_value) === n).slice(0, 3);
  const beyond = n > m.top;
  const share = Math.round((n / m.top) * 100);
  const h1 = `How old is a ${n}-year-old ${name} in human years?`;
  const label = `${n}-year-old ${name}`;

  const context = beyond
    ? `That is past the typical range of ${s.lifespan_note}, though short of the ${Number(s.record_max_y)}-year record.`
    : `That is ${share}% of the way to the top of the typical ${s.lifespan_note} range.`;
  const late = stage === 'Senior' || beyond;
  const body = `<p class="answer"><strong>A ${esc(label)} is about ${human} in human years.</strong> ${esc(context)} Life stage: ${esc(lc(stage))}.</p>
${table(`${sentence(s.common_name)} ages around ${formatAge(n)}`, [`${sentence(s.common_name)} age`, 'Human years', 'Life stage'],
    siblings.slice(Math.max(0, i - 2), i + 3).map((p) => {
      const a = Number(p.param_value);
      return [p.id === page.id ? formatAge(a) : link(p, formatAge(a)), n0(humanAge(a, m)), esc(stageAt(a, m))];
    }))}
<h2>How we got ${human}</h2>
<p>${n < m.maturity
    ? `Maturity comes at ${esc(s.maturity_note)}, which we match to ${MATURITY_HUMAN} human years. At ${formatAge(n)} this ${esc(name)} is still on the way there.`
    : `Maturity, at ${esc(s.maturity_note)}, is matched to ${MATURITY_HUMAN} human years. Each year after that adds about ${humanPerYear(m).toFixed(1)}, reaching ${TOP_HUMAN} at ${formatAge(m.top)}.${beyond ? ` Past that point the scale slows, so that the ${m.record}-year record lines up with the longest human life, ${RECORD_HUMAN} years.` : ''}`} The same formula drives the ${link(parent, `${name} age calculator`)}, where you can add months.</p>
<h2>${late ? 'What to watch at this age' : `Looking after a ${esc(label)}`}</h2>
<ul>${(late ? copy.signs : copy.care).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
${peers.length ? `<h2>Other pets at ${formatAge(n)}</h2>\n<ul>${peers.map((p) => {
    const o = ctx.species.get(p.species_id);
    return `<li>${link(p)}: about ${n0(humanAge(n, model(o)))} in human years</li>`;
  }).join('')}</ul>` : ''}
<p class="related-link">${near.map((p) => link(p)).join(' · ')}</p>`;
  return {
    h1, body,
    title: `How Old Is a ${n}-Year-Old ${s.common_name} in Human Years?`,
    description: `A ${label} is about ${human} in human years. See the life stage, nearby ages, and how the estimate is worked out.`,
    lede: `About ${human}, based on when ${lc(s.plural_name)} mature and how long they typically live.`,
    nodes: [],
  };
}

export function smallPetHub(page, ctx) {
  const subs = ctx.pages.filter((p) => p.parent_id === page.id).map((p) => ({ p, s: ctx.species.get(p.species_id) })).sort((a, b) => a.s.sort_order - b.s.sort_order);
  const groups = [...new Set(subs.map((x) => x.s.group_name))];
  const h1 = 'Small pet age calculators';
  const description = `Convert the age of ${subs.length} small and exotic pets to human years, from hamsters and rabbits to bearded dragons, snakes, and budgies.`;
  const faq = [
    ['Why can’t I multiply by seven?', 'The seven-year rule was a rough fit for dogs and fits small pets far worse. By our estimate a hamster gets through most of a human lifetime in two years, while a box turtle needs about fifty.'],
    ['Are these human ages scientific?', 'The lifespans and maturity ages are published figures. The conversion between species is a comparison we built from them, not a laboratory measurement.'],
    ['Why is my pet missing?', 'We add a species only when a veterinary or scientific source gives both a typical lifespan range and an age at maturity. Ferrets, hedgehogs, leopard geckos, and cockatiels are waiting on one of those two.'],
  ];
  const body = `<p>Pick your pet for a calculator that accepts years and months, a full age chart, and what to look for as it gets older.</p>
${groups.map((g) => `<h2>${esc(g)}</h2>
${table(`${g}: typical lifespan and human-year pace`, ['Pet', 'Typical lifespan', 'Age 1 in human years', 'Senior from'], subs.filter((x) => x.s.group_name === g).map(({ p, s }) => [link(p, sentence(s.common_name)), esc(s.lifespan_note), n0(humanAge(1, model(s))), formatAge(model(s).top * 0.75)]))}`).join('\n')}
<h2>Why small pets need separate scales</h2>
<p>Among these animals, the first birthday means very different things. A one-year-old mouse is middle-aged, a one-year-old guinea pig is a young adult, and a one-year-old ball python is years from breeding. A single multiplier cannot cover that, so each calculator uses its own species’ maturity age and lifespan.</p>
<p>The pattern is loosely tied to size in mammals, where mice and hamsters live shorter lives than rabbits and chinchillas. It breaks down across groups: a budgie weighs about as much as a mouse and can live several times longer, and a box turtle outlasts nearly everything else kept at home.</p>
<h2>Where dogs and cats fit</h2>
<p>Dogs and cats have better-studied curves of their own. Use the ${link(ctx.byPath.get('/dog-age-calculator/'), 'dog age calculator')} or the ${link(ctx.byPath.get('/cat-age-calculator/'), 'cat age calculator')} for those.</p>
${faqHtml(faq)}
<p>Every lifespan and maturity figure is listed with its source on the ${link(ctx.byPath.get('/methodology/'), 'methodology page')}.</p>`;
  return { h1, description, body, title: 'Small Pet Age Calculators: Human Years by Species', lede: `${subs.length} species, each with its own lifespan and its own scale.`, nodes: [collectionPage({ path: page.path, h1, description }, subs.map((x) => x.p)), faqPage(faq)] };
}

export function methodologyPage(page, ctx) {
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
<h2>Species data</h2>
${table('Published figures used by the small-pet calculators', ['Species', 'Typical lifespan', 'Maturity', 'Record', 'Sources'], species.map((s) => [
    link(ctx.byPath.get(`/${s.slug}-age-calculator/`), sentence(s.common_name)), esc(s.lifespan_note), esc(s.maturity_note), `${Number(s.record_max_y)} years`,
    [...new Set([s.source_id, s.maturity_source_id, s.record_source_id])].map((id) => `<a href="${esc(ctx.sources.get(id).url)}" rel="noopener">${esc(ctx.sources.get(id).name.split(':')[0] === 'AnAge' ? 'AnAge' : 'Merck')}</a>`).join(', '),
  ]))}
<p>Known weak spots: the rabbit range comes from a laboratory-animal table and is probably low for house rabbits. AnAge rates its bearded dragon entry as questionable. The box turtle record comes from a wild animal.</p>
<h2>Dogs and cats</h2>
<p>Dogs and cats use a staged curve: about 15 human years at the first birthday and 24 at the second. Cats then add 4 a year. Dogs add 4, 5, 6, or 7 depending on adult size. The ${link(ctx.byPath.get('/dog-age-calculator/'), 'dog')} and ${link(ctx.byPath.get('/cat-age-calculator/'), 'cat')} calculators explain the details.</p>
<p>The ${link(ctx.byPath.get('/dog-age-calculator-by-breed/'), 'breed pages')} use the same curve, with the size group taken from the middle of the breed’s AKC weight range. They start the senior stage at the last quarter of the breed’s own life expectancy, using the middle of the AKC range rounded to the nearest half year. The general calculators use one senior age per size group, which is earlier for most breeds.</p>
<h2>Data credits</h2>
<ul>${[...ctx.sources.values()].filter((x) => x.slug !== 'agepaws-model').map((x) => `<li>${ext(x)}${x.citation ? `. ${esc(x.citation)}` : ''}${x.license.startsWith('CC') ? `, ${esc(x.license)}` : ''}</li>`).join('')}</ul>
<p>Photos are credited beside each image.</p>`;
  return { h1, body, title: 'How AgePaws Calculates Pet Ages: Methods and Sources', description: 'The formulas, published lifespan and maturity figures, and known limits behind every AgePaws pet age calculator.', lede: 'The formulas behind the calculators, the published figures they use, and where they are weakest.', nodes: [] };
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

  ${footerHtml(ctx.byPath)}
  <script src="/assets/nav.js?v=${site.assetVersion}" defer></script>${parts.script ? `
  <script type="module" src="${parts.script}?v=${site.assetVersion}"></script>` : ''}
</body>
</html>
`;
}
