// Chart images and photos placed inside handwritten pages through <!-- pseo:visual-NAME --> regions.
// Every number is drawn from the same models the calculators use, so a chart cannot disagree with its page.
import { esc } from './chrome.mjs';
import { barChart, chartImage, svgFile } from './charts.mjs';
import { photo } from './html.mjs';
import { model, sentence } from './sync.mjs';
import { humanAge } from '../assets/pet-age-model.mjs';

// Same tables as assets/calculator.js.
const SIZES = {
  small: { rate: 4, mature: 4, senior: 8, advanced: 12, band: 'under 20 lb' },
  medium: { rate: 5, mature: 4, senior: 7, advanced: 11, band: '20–50 lb' },
  large: { rate: 6, mature: 3, senior: 6, advanced: 10, band: '50–90 lb' },
  giant: { rate: 7, mature: 3, senior: 5, advanced: 9, band: 'over 90 lb' },
};
const CAT_RATE = 4;
const human = (age, rate) => (age <= 0 ? 0 : age < 1 ? 15 * age : age < 2 ? 15 + 9 * (age - 1) : 24 + rate * (age - 2));
const n0 = (x) => String(Math.round(x));
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const COLORS = ['#5b4cf5', '#8f80f8', '#332a86', '#c2508a'];

/** Line chart file. `series` is [{ name, points: [[x, y]] }]. */
function lineChart(series, { xMax, yMax, xStep, yStep, xLabel, band }) {
  const [w, h, l, r, t, b] = [720, 320, 48, 96, 18, 46];
  const x = (v) => (l + (v / xMax) * (w - l - r)).toFixed(1);
  const y = (v) => (h - b - (v / yMax) * (h - t - b)).toFixed(1);
  const grid = Array.from({ length: Math.floor(yMax / yStep) + 1 }, (_, i) => i * yStep);
  const ticks = Array.from({ length: Math.floor(xMax / xStep) + 1 }, (_, i) => i * xStep);
  const shade = band ? `<rect class="s" x="${x(band[0])}" y="${t}" width="${(x(band[1]) - x(band[0])).toFixed(1)}" height="${h - t - b}"/><text class="l" x="${((Number(x(band[0])) + Number(x(band[1]))) / 2).toFixed(1)}" y="${t + 16}" text-anchor="middle">${esc(band[2])}</text>` : '';
  const ends = series.map((s, i) => ({ i, y: Number(y(s.points.at(-1)[1])) })).sort((a, c) => a.y - c.y);
  for (let k = 1; k < ends.length; k++) if (ends[k].y - ends[k - 1].y < 16) ends[k].y = ends[k - 1].y + 16;
  const labelY = Object.fromEntries(ends.map((e) => [e.i, e.y]));
  const inner = `${shade}${grid.map((v) => `<line class="g" x1="${l}" x2="${w - r}" y1="${y(v)}" y2="${y(v)}"/><text class="t" x="${l - 8}" y="${(Number(y(v)) + 4).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}
${ticks.map((v) => `<text class="t" x="${x(v)}" y="${h - b + 18}" text-anchor="middle">${v}</text>`).join('')}
${series.map((s, i) => `<polyline fill="none" stroke="${COLORS[i % COLORS.length]}" stroke-width="3" stroke-linejoin="round" points="${s.points.map(([a, v]) => `${x(a)},${y(v)}`).join(' ')}"/>${s.name ? `<text class="l" fill="${COLORS[i % COLORS.length]}" x="${w - r + 8}" y="${(labelY[i] + 4).toFixed(1)}">${esc(s.name)}</text>` : ''}`).join('\n')}
<text class="t" x="${((l + w - r) / 2).toFixed(1)}" y="${h - 6}" text-anchor="middle">${esc(xLabel)}</text>`;
  return { svg: svgFile(w, h, inner), w, h };
}

const file = (name, { svg, w, h }, alt, caption) => chartImage(`/assets/images/charts/${name}.svg`, svg, w, h, alt, esc(caption));
const range = (to, step) => Array.from({ length: Math.round(to / step) + 1 }, (_, i) => Number((i * step).toFixed(3)));

/** Illustrations already in /assets/images/ that pages had not used yet. */
const illustration = (src, alt) => ({ html: `<figure class="species-photo"><img src="/assets/images/${src}" alt="${esc(alt)}" width="1200" height="675" loading="lazy" decoding="async"></figure>` });

const VISUALS = {
  'dog-by-size': () => file('dog-human-years-by-size', lineChart(
    Object.entries(SIZES).map(([size, s]) => ({ name: cap(size), points: range(20, 0.5).map((a) => [a, human(a, s.rate)]) })),
    { xMax: 20, yMax: 160, xStep: 2, yStep: 20, xLabel: 'Dog age in years' }),
  `Dog years to human years by adult size: at 10, a small dog is ${human(10, 4)}, a medium ${human(10, 5)}, a large ${human(10, 6)} and a giant ${human(10, 7)}`,
  'Human years by dog age, one line per adult size'),

  'dog-senior-by-size': () => file('dog-senior-age-by-size', barChart(
    Object.entries(SIZES).map(([size, s]) => ({ name: `${cap(size)} (${s.band})`, value: s.senior })), '', 'Age the senior stage starts, years', (v) => String(v)),
  `Dog senior age by size: ${Object.entries(SIZES).map(([size, s]) => `${size} ${s.senior}`).join(', ')} years`,
  'Senior from, by adult size'),

  'dog-at-ten': () => file('dog-human-years-at-ten', barChart(
    Object.entries(SIZES).map(([size, s]) => ({ name: cap(size), value: human(10, s.rate) })), '', 'Human years at dog age 10', (v) => String(v)),
  `A 10-year-old dog in human years: ${Object.entries(SIZES).map(([size, s]) => `${size} ${human(10, s.rate)}`).join(', ')}`,
  'Ten dog years in human years, by adult size'),

  'cat-curve': () => file('cat-human-years', lineChart(
    [{ name: 'Cat', points: range(20, 0.5).map((a) => [a, human(a, CAT_RATE)]) }],
    { xMax: 20, yMax: 100, xStep: 2, yStep: 20, xLabel: 'Cat age in years', band: [11, 20, 'Senior'] }),
  `Cat years to human years: 15 at one, 24 at two, ${human(10, CAT_RATE)} at ten and ${human(20, CAT_RATE)} at twenty`,
  'Human years by cat age, senior from 11'),

  'cat-stages': () => file('cat-life-stages', barChart(
    [['Kitten', 0, 1], ['Young adult', 1, 7], ['Mature adult', 7, 11], ['Senior', 11, 15]].map(([name, a, b]) => ({ name: `${name} (${a}–${b})`, value: b - a })), '', 'Years spent in each stage', (v) => `${v} yr`),
  'Cat life stages: kitten to 1, young adult 1 to 7, mature adult 7 to 11, senior 11 to 15, then advanced senior',
  'Cat life stages in years'),

  'cat-milestones': () => file('cat-human-years-milestones', barChart(
    [1, 2, 5, 10, 15, 20].map((a) => ({ name: `${a} cat year${a > 1 ? 's' : ''}`, value: human(a, CAT_RATE) })), '', 'Human years', (v) => String(v)),
  `Cat age milestones in human years: ${[1, 2, 5, 10, 15, 20].map((a) => `${a} is ${human(a, CAT_RATE)}`).join(', ')}`,
  'Cat ages people ask about most'),

  'puppy-months': () => file('puppy-months-human-years', lineChart(
    [{ name: 'Puppy', points: range(24, 1).map((m) => [m, human(m / 12, 5)]) }],
    { xMax: 24, yMax: 30, xStep: 3, yStep: 5, xLabel: 'Puppy age in months' }),
  'Puppy age in human years by month: 15 at 12 months and 24 at 24 months',
  'Human years over a puppy’s first two years'),

  'puppy-milestones': () => file('puppy-human-years-milestones', barChart(
    [2, 3, 4, 6, 9, 12].map((m) => ({ name: `${m} months`, value: human(m / 12, 5) })), '', 'Human years', (v) => (v % 1 ? v.toFixed(1) : String(v))),
  `Puppy months in human years: ${[2, 4, 6, 9, 12].map((m) => `${m} months is about ${n0(human(m / 12, 5))}`).join(', ')}`,
  'Puppy months as human years'),

  'kitten-months': () => file('kitten-months-human-years', lineChart(
    [{ name: 'Kitten', points: range(24, 1).map((m) => [m, human(m / 12, CAT_RATE)]) }],
    { xMax: 24, yMax: 30, xStep: 3, yStep: 5, xLabel: 'Kitten age in months' }),
  'Kitten age in human years by month: 15 at 12 months and 24 at 24 months',
  'Human years over a kitten’s first two years'),

  'kitten-stages': () => file('kitten-stages', barChart(
    [['Newborn', 0, 1], ['Weaning', 1, 2], ['Socialization', 2, 4], ['Juvenile', 4, 6], ['Adolescent', 6, 12]].map(([name, a, b]) => ({ name: `${name} (${a}–${b} mo)`, value: b - a })), '', 'Months in each kitten stage', (v) => `${v} mo`),
  'Kitten stages by month: newborn, weaning from 1 month, socialization from 2, juvenile from 4, adolescent from 6, young adult at 12',
  'Kitten stages in months'),

  'breed-lifespans': (ctx) => {
    const rows = ctx.breeds.filter((b) => !b.merged_into_id).map((b) => ({ name: b.name, value: b.mid })).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
    return file('breed-life-expectancy', barChart(rows, '', 'Middle of the AKC life expectancy, years', (v) => v.toFixed(1)),
      `Dog breed life expectancy from ${rows[0].name} at ${rows[0].value.toFixed(1)} years to ${rows.at(-1).name} at ${rows.at(-1).value.toFixed(1)}`,
      'Life expectancy by breed (AKC)');
  },

  'breed-survival': (ctx) => {
    const own = ctx.survival.filter((s) => s.median_y && s.breed_id && ctx.breeds.some((b) => b.id === s.breed_id && !b.merged_into_id))
      .map((s) => ({ name: ctx.breeds.find((b) => b.id === s.breed_id).name, value: Number(s.median_y) })).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
    return file('breed-median-survival-uk', barChart(own, '', 'Median survival in a UK study of 584,734 dogs, years', (v) => v.toFixed(1)),
      `Median dog lifespan by breed in UK vet records, from ${own[0].name} at ${own[0].value.toFixed(1)} years to ${own.at(-1).name} at ${own.at(-1).value.toFixed(1)}`,
      'Median survival by breed, UK');
  },

  // Figures from the 2024 Italian study cited in the table on /blog/how-long-do-dogs-live/.
  'dog-death-by-size': () => file('dog-median-age-at-death-by-size', barChart(
    [['Small', 11], ['Medium', 10], ['Large', 9], ['Giant', 7]].map(([name, value]) => ({ name, value })), '', 'Median age at death, Italian purebred dogs, years', (v) => String(v)),
  'How long do dogs live by size: median age at death 11 years for small, 10 medium, 9 large and 7 giant dogs',
  'Median age at death by adult size (2024 Italian study)'),

  'small-pet-age-one': (ctx) => {
    const rows = [...ctx.species.values()].map((s) => ({ name: sentence(s.common_name), value: humanAge(1, model(s)) })).sort((a, b) => b.value - a.value || a.name.localeCompare(b.name));
    return file('small-pet-human-years-at-one', barChart(rows, '', 'Human years at the first birthday', (v) => n0(v)),
      `A one-year-old small pet in human years, from ${rows[0].name.toLowerCase()} at ${n0(rows[0].value)} to ${rows.at(-1).name.toLowerCase()} at ${n0(rows.at(-1).value)}`,
      'Human years at age 1, by species');
  },

  'hamster-model': (ctx) => {
    const s = [...ctx.species.values()].find((x) => x.slug === 'hamster');
    const m = model(s);
    return file('small-pet-model-hamster', lineChart(
      [{ name: 'Hamster', points: range(m.record, 0.05).map((a) => [a, humanAge(a, m)]) }],
      { xMax: Math.ceil(m.record), yMax: 120, xStep: 0.5, yStep: 20, xLabel: 'Hamster age in years' }),
    `How the small pet model works for a hamster: ${n0(humanAge(m.maturity, m))} human years at maturity, 80 at ${m.top} years, ${n0(humanAge(m.record, m))} at the ${Number(s.record_max_y)}-year record`,
    'Three fixed points joined by straight lines, hamster');
  },

  'photo-labrador': (ctx) => ({ html: photo('breed_id', ctx.breeds.find((b) => b.slug === 'labrador-retriever').id, ctx) }),
  'photo-beagle': (ctx) => ({ html: photo('breed_id', ctx.breeds.find((b) => b.slug === 'beagle').id, ctx) }),
  'photo-hamster': (ctx) => ({ html: photo('species_id', [...ctx.species.values()].find((s) => s.slug === 'hamster').id, ctx) }),

  'illus-hero': () => illustration('pet-age-calculator-hero.jpg', 'Illustration of a golden retriever and a tabby cat on a purple background'),
  'illus-tools': () => illustration('pet-age-tools.jpg', 'Illustration of AgePaws pet age tools'),
  'illus-dog': () => illustration('dog-age-calculator.jpg', 'Illustration of a golden retriever beside a calculator and a rising chart'),
  'illus-senior-dog': () => illustration('senior-dog-care.jpg', 'Illustration of a senior dog and its daily care routine'),
  'illus-senior-cat': () => illustration('senior-cat-getting-older.jpg', 'Senior cat resting on a blanket beside a sunny window'),
};

/** Returns the html for region `visual-NAME`, or null if NAME is not a visual. Chart files go into `files`. */
export function visualRegion(name, ctx, files) {
  const make = VISUALS[name.replace(/^visual-/, '')];
  if (!name.startsWith('visual-') || !make) return null;
  const v = make(ctx);
  if (v.file) files.push(v.file);
  return v.html;
}
