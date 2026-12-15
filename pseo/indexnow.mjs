// node pseo/indexnow.mjs            submit every URL in the sitemaps to IndexNow
// node pseo/indexnow.mjs --changed  submit only URLs whose <lastmod> is today
// node pseo/indexnow.mjs --dry-run  print the URLs without sending them
// The key file /<key>.txt sits at the site root; search engines fetch it to confirm the submission is ours.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from './config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const key = fs.readdirSync(ROOT).map((f) => f.match(/^([0-9a-f]{32})\.txt$/)?.[1]).find(Boolean);
if (!key) throw new Error('no IndexNow key file (<32 hex>.txt) at the site root');

const today = new Date().toLocaleDateString('en-CA');
const changedOnly = process.argv.includes('--changed');
const urls = fs.readdirSync(ROOT).filter((f) => /^sitemap-.+\.xml$/.test(f)).flatMap((f) =>
  [...fs.readFileSync(path.join(ROOT, f), 'utf8').matchAll(/<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>/g)]
    .filter((m) => !changedOnly || m[2] === today).map((m) => m[1]));

console.log(`${urls.length} URL(s)${changedOnly ? ` changed on ${today}` : ''}`);
if (!urls.length || process.argv.includes('--dry-run')) {
  urls.forEach((u) => console.log(u));
  process.exit(0);
}
const host = new URL(site.domain).host;
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `${site.domain}/${key}.txt`, urlList: urls }),
});
console.log(`IndexNow: HTTP ${res.status} ${res.statusText}`);
if (res.status >= 300) {
  console.error(await res.text());
  process.exit(1);
}
