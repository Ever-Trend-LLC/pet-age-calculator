// Port of seo-infra's audit.ts + html-audit.ts, run on the HTML that will actually ship.
// Errors stop the build before anything is written; warnings are reported.
// Generated pages must pass every rule. Handwritten pages predate the gate, so their own copy only gets warnings,
// but broken links, orphans, and canonicals are errors everywhere.
import { audit as t, site } from './config.mjs';

const STOP = new Set('the and for are but not you your with this that from have has was were will can its into them they their then than there what when where which who how all any one our out about more most also just only very been being because before after over under such some each other these those would could should'.split(' '));
const decode = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (html) => decode(html.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' '));
const words = (s) => s.match(/[\p{L}\p{N}]+/gu) ?? [];
const shingles = (s) => new Set(words(s.toLowerCase()).filter((w) => w.length > 2 && !STOP.has(w)));
/** Every run of five words in the page copy, leaving out the breadcrumb and the calculator form. */
const phrases = (main) => {
  const w = words(text(main.replace(/<(nav|form)[\s\S]*?<\/\1>/g, ' ')).toLowerCase());
  return new Set(w.slice(4).map((_, i) => w.slice(i, i + 5).join(' ')));
};
const jaccard = (a, b) => {
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return a.size + b.size ? inter / (a.size + b.size - inter) : 0;
};
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const internal = (html) => [...new Set(all(html, /<a\b[^>]*\shref="(\/[^"#?]*)/g))].filter((h) => !h.startsWith('/assets/'));

/** @param pages [{ path, origin, indexable, role, html }]  @param redirects Map from → to */
export function auditSite(pages, redirects) {
  const issues = [];
  const add = (level, rule, page, message) => issues.push({ level, rule, page, message });
  const byPath = new Map(pages.map((p) => [p.path, p]));
  const info = new Map();

  for (const p of pages) {
    const own = p.origin === 'generated' ? 'error' : 'warn';
    const titles = all(p.html, /<title>([\s\S]*?)<\/title>/g).map(decode);
    const desc = decode(all(p.html, /<meta name="description" content="([^"]*)"/g)[0] ?? '');
    const canon = all(p.html, /<link rel="canonical" href="([^"]*)"/g);
    const h1 = (p.html.match(/<h1[\s>]/g) ?? []).length;
    const robots = all(p.html, /<meta name="robots" content="([^"]*)"/g)[0] ?? 'index,follow';
    if (titles.length !== 1) add('error', 'html/title', p.path, `found ${titles.length} <title> tags`);
    if (h1 !== 1) add('error', 'html/h1', p.path, `found ${h1} <h1> tags`);
    if (canon.length !== 1 || canon[0] !== site.domain + p.path) add('error', 'meta/canonical', p.path, `canonical is ${canon.join(', ') || 'missing'}`);
    if (robots.startsWith('index') !== p.indexable) add('error', 'html/robots', p.path, `robots "${robots}" but indexable=${p.indexable}`);
    const blocks = all(p.html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g);
    for (const b of blocks) {
      try { JSON.parse(b); } catch { add('error', 'html/jsonld', p.path, 'JSON-LD does not parse'); }
    }
    if (p.origin === 'generated' && blocks.length !== 1) add('error', 'html/jsonld', p.path, `found ${blocks.length} JSON-LD blocks`);
    const leak = p.html.match(/\b(?:undefined|NaN|null)\b|\[object Object\]/);
    if (p.origin === 'generated' && leak) add('error', 'html/leak', p.path, `unfilled value "${leak[0]}"`);

    const main = p.html.match(/<main[\s\S]*<\/main>/)?.[0] ?? '';
    info.set(p, { title: titles[0] ?? '', desc, main: text(main), phrases: phrases(main), mainLinks: internal(main), links: internal(p.html) });
    if (p.indexable) {
      const tl = (titles[0] ?? '').length;
      if (tl < t.titleMin || tl > t.titleMax) add(own, 'meta/title-length', p.path, `${tl} outside ${t.titleMin}–${t.titleMax}`);
      if (desc.length < t.descriptionMin || desc.length > t.descriptionMax) add(own, 'meta/description-length', p.path, `${desc.length} outside ${t.descriptionMin}–${t.descriptionMax}`);
      const n = words(info.get(p).main).length;
      if (n < t.minUniqueWords) add(own, 'content/thin', p.path, `${n} words in <main> (min ${t.minUniqueWords})`);
    }
  }

  for (const [field, level] of [['title', 'error'], ['desc', 'warn']]) {
    const seen = new Map();
    for (const p of pages) {
      const v = info.get(p)[field].toLowerCase();
      if (seen.has(v)) add(level, `meta/duplicate-${field}`, p.path, `same as ${seen.get(v)}`);
      else seen.set(v, p.path);
    }
  }

  const indexable = pages.filter((p) => p.indexable);
  const sh = new Map(indexable.map((p) => [p, shingles(info.get(p).main)]));
  let closest = { score: 0 };
  const worst = new Map();
  indexable.forEach((a, i) => indexable.slice(i + 1).forEach((b) => {
    const shared = jaccard(info.get(a).phrases, info.get(b).phrases);
    for (const [p, q] of [[a, b], [b, a]]) if (shared > (worst.get(p)?.shared ?? 0)) worst.set(p, { shared, q });
    const score = jaccard(sh.get(a), sh.get(b));
    if (score > closest.score) closest = { score, a: a.path, b: b.path };
    if (score > t.maxSimilarity) add(a.origin === 'generated' || b.origin === 'generated' ? 'error' : 'warn', 'content/near-duplicate', a.path, `${Math.round(score * 100)}% similar to ${b.path}`);
  }));

  for (const [p, { shared, q }] of worst) {
    // SHOW_PAIRS=1 prints the phrases themselves, to see what to cut.
    if (process.env.SHOW_PAIRS && shared > t.maxPhraseSimilarity) console.log(`${p.path} + ${q.path} (${info.get(p).phrases.size}): ${[...info.get(p).phrases].filter((x) => info.get(q).phrases.has(x)).join(' | ')}`);
    if (shared > t.maxPhraseSimilarity) add(p.origin === 'generated' ? 'error' : 'warn', 'content/shared-phrases', p.path, `${(shared * 100).toFixed(1)}% of phrases shared with ${q.path}`);
  }

  const inbound = new Map();
  for (const p of pages) {
    for (const href of info.get(p).links) {
      if (redirects.has(href)) add('warn', 'links/redirect', p.path, `links to ${href}, which redirects`);
      else if (!byPath.has(href)) add('error', 'links/broken', p.path, `links to ${href}, which is not a live page`);
    }
    for (const href of info.get(p).mainLinks) if (href !== p.path) inbound.set(href, (inbound.get(href) ?? 0) + 1);
  }
  for (const p of pages) {
    if (p.role !== 'home' && !inbound.get(p.path)) add(p.role === 'utility' ? 'warn' : 'error', 'links/orphan', p.path, 'no link from the body of any page (header and footer do not count)');
  }
  const depth = new Map([['/', 0]]);
  for (const path of depth.keys()) {
    for (const href of info.get(byPath.get(path)).links) if (byPath.has(href) && !depth.has(href)) depth.set(href, depth.get(path) + 1);
  }
  for (const p of pages) {
    const d = depth.get(p.path);
    if (d === undefined) add('error', 'links/unreachable', p.path, 'not reachable from /');
    else if (d > t.maxDepth) add('error', 'links/depth', p.path, `${d} clicks from home (max ${t.maxDepth})`);
  }
  for (const [from, to] of redirects) {
    if (byPath.has(from)) add('error', 'redirects/shadow', from, 'is both a live page and a redirect');
    if (!byPath.has(to)) add('error', 'redirects/target', from, `redirects to ${to}, which is not a live page`);
  }
  return { issues, stats: { maxDepth: Math.max(...depth.values()), closest, phrases: Math.max(0, ...[...worst.values()].map((x) => x.shared)) } };
}

export function formatIssues(issues) {
  return [...issues]
    .sort((a, b) => a.level.localeCompare(b.level) || a.rule.localeCompare(b.rule))
    .map((i) => `${i.level === 'error' ? '✗' : '!'} [${i.rule}] ${i.page} ${i.message}`)
    .join('\n');
}
