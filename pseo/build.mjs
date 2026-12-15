// node pseo/build.mjs           sync the database, render, audit, write
// node pseo/build.mjs --check   same, but write nothing (neither files nor lastmod dates)
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditSite, formatIssues } from './audit.mjs';
import { applyChrome } from './chrome.mjs';
import { site } from './config.mjs';
import { breedPage, fillRegions, loadBreeds, syncDogBreeds } from './breeds.mjs';
import { query, recordset, run } from './db.mjs';
import { breedWeightPage, kittenWeightPage, loadGrowth, puppyWeightHub, syncGrowthPages } from './growth.mjs';
import { aboutPage, privacyPage, termsPage } from './legal.mjs';
import { syncSmallPets } from './sync.mjs';
import { methodologyPage, renderPage, smallPetHub, speciesPage } from './templates.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');
const fileFor = (p) => path.join(ROOT, p, 'index.html');

const synced = syncSmallPets();
console.log(`synced ${synced.species} species, ${synced.pages} pages, ${synced.ages} age rows`);
const breeds = loadBreeds();
console.log(`synced ${syncDogBreeds(breeds)} dog breed pages`);
console.log(`synced ${syncGrowthPages(breeds)} puppy weight pages`);

const pages = query(`SELECT p.*, c.nav_group FROM page p LEFT JOIN cluster c ON c.id = p.cluster_id WHERE p.status = 'live' ORDER BY p.path`);
// Redirects to pages that are not live yet stay in the database until their target ships.
const live = new Set(pages.map((p) => p.path));
const redirectRows = query('SELECT from_path, to_path, code FROM redirect ORDER BY from_path').filter((r) => live.has(r.to_path));
const ctx = {
  pages,
  byId: new Map(pages.map((p) => [p.id, p])),
  byPath: new Map(pages.map((p) => [p.path, p])),
  species: new Map(query(`SELECT * FROM species WHERE kind = 'small-pet'`).map((s) => [s.id, s])),
  sources: new Map(query('SELECT * FROM source ORDER BY id').map((s) => [s.id, s])),
  ageMap: query('SELECT * FROM age_map ORDER BY species_id, pet_age_y'),
  images: query('SELECT * FROM image'),
  breeds,
  conditions: query('SELECT * FROM condition_fact ORDER BY id'),
  measures: query('SELECT * FROM breed_measure ORDER BY source_id'),
  survival: query('SELECT * FROM breed_survival'),
  ratios: query('SELECT * FROM breed_condition_ratio'),
  facts: query('SELECT * FROM fact ORDER BY breed_id, species_id, sort_order'),
  traits: query('SELECT * FROM species_trait'),
  growth: loadGrowth(),
};

const TEMPLATES = { '/small-pet-age-calculator/': smallPetHub, '/methodology/': methodologyPage, '/puppy-weight-calculator/': puppyWeightHub, '/kitten-weight-calculator/': kittenWeightPage, '/about/': aboutPage, '/privacy/': privacyPage, '/terms/': termsPage };
const templateFor = (p) => {
  const fn = TEMPLATES[p.path] ?? (p.breed_id && (p.path.startsWith('/puppy-weight/') ? breedWeightPage : breedPage)) ?? (p.species_id && speciesPage);
  if (!fn) throw new Error(`no template for generated page ${p.path}`);
  return fn;
};

const today = new Date().toLocaleDateString('en-CA');
const changed = [];
for (const p of pages) {
  if (p.origin === 'handwritten') {
    p.files = [];
    p.html = fillRegions(applyChrome(fs.readFileSync(fileFor(p.path), 'utf8'), p, ctx.byPath), ctx, p.files);
    continue;
  }
  const parts = templateFor(p)(p, ctx);
  p.html = renderPage(p, parts, ctx);
  p.files = parts.files;
  // lastmod follows the page's own content, so a header or footer edit does not bump every date.
  const hash = createHash('sha256').update(JSON.stringify([parts.title, parts.description, parts.lede, parts.body])).digest('hex').slice(0, 16);
  if (hash !== p.content_hash) {
    p.updated_at = today;
    changed.push({ id: p.id, hash, title: parts.title, h1: parts.h1, description: parts.description });
  }
}

const redirects = new Map(redirectRows.map((r) => [r.from_path, r.to_path]));
const { issues, stats } = auditSite(pages, redirects);
if (issues.length) console.log(formatIssues(issues));
const errors = issues.filter((i) => i.level === 'error').length;
console.log(`seo-audit: ${errors} error(s), ${issues.length - errors} warning(s); max depth ${stats.maxDepth}; closest pair ${Math.round(stats.closest.score * 100)}% (${stats.closest.a} / ${stats.closest.b}); most shared phrases ${(stats.phrases * 100).toFixed(1)}%`);
if (errors) {
  console.error('Nothing written.');
  process.exit(1);
}

/** Sitemaps split by archetype, as in seo-infra. The index keeps the /sitemap.xml name already submitted to search engines. */
function sitemaps() {
  const files = {};
  const groups = Object.groupBy(pages.filter((p) => p.indexable), (p) => p.archetype);
  const index = Object.keys(groups).sort().map((archetype) => {
    const name = `sitemap-${archetype}.xml`;
    files[name] = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${groups[archetype]
      .map((p) => `  <url><loc>${site.domain}${p.path}</loc>${p.updated_at ? `<lastmod>${p.updated_at}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
    const last = groups[archetype].map((p) => p.updated_at).filter(Boolean).sort().at(-1);
    return `  <sitemap><loc>${site.domain}/${name}</loc>${last ? `<lastmod>${last}</lastmod>` : ''}</sitemap>`;
  });
  files['sitemap.xml'] = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${index.join('\n')}\n</sitemapindex>\n`;
  return files;
}

const files = Object.fromEntries(pages.map((p) => [fileFor(p.path), p.html]));
// Files a template generates next to its page, such as chart images.
for (const p of pages) for (const [rel, body] of p.files ?? []) files[path.join(ROOT, rel)] = body;
for (const [name, body] of Object.entries(sitemaps())) files[path.join(ROOT, name)] = body;
files[path.join(ROOT, 'redirects.json')] = JSON.stringify(Object.fromEntries(redirectRows.map((r) => [r.from_path, [r.code, r.to_path]])), null, 2) + '\n';

let written = 0;
for (const [file, body] of Object.entries(files)) {
  if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') === body) continue;
  written++;
  if (check) continue;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, body);
}
if (!check && changed.length) {
  run(`UPDATE page p SET content_hash = r.hash, title = r.title, h1 = r.h1, description = r.description, updated_at = '${today}'
       FROM ${recordset(changed, 'id int, hash text, title text, h1 text, description text')} WHERE p.id = r.id;`);
}
const count = (f) => pages.filter(f).length;
console.log(`${check ? 'would write' : 'wrote'} ${written} file(s); ${pages.length} live pages: ${count((p) => p.indexable)} indexable, ${count((p) => !p.indexable)} noindex`);
