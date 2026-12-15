// Charts shipped as standalone SVG files under /assets/images/charts/, so they are real images:
// indexable, with alt text, and cached. /assets/ is served immutable, so each URL carries a hash of its file.
import { createHash } from 'node:crypto';
import { esc } from './chrome.mjs';
import { abs } from './jsonld.mjs';

// The site's colors, written out: an <img> SVG cannot read the page's CSS variables.
const STYLE = `<style>text{font-family:Manrope,-apple-system,"Segoe UI",Roboto,Helvetica,Arial,sans-serif}.g,.curve-grid{stroke:#e9e7f5;stroke-width:1}.t,.curve-tick{fill:#767390;font-size:13px;font-weight:600}.l,.curve-label{fill:#4a4762;font-size:13px;font-weight:700}.c,.curve-line{fill:none;stroke:#5b4cf5;stroke-width:3;stroke-linejoin:round}.curve-line--alt{stroke:#767390}.s,.curve-band,.curve-senior{fill:#f1efff}.curve-dot{fill:#5b4cf5;stroke:#fff;stroke-width:2}.b{fill:#dcd8f3}.o{fill:#5b4cf5}.v{fill:#332a86;font-size:13px;font-weight:700}</style>`;
export const svgFile = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${STYLE}<rect width="${w}" height="${h}" fill="#fff"/>${inner}</svg>\n`;

/** A chart file plus the <figure> that shows it: { file: [path, svg], src, html }. */
export function chartImage(path, svg, w, h, alt, caption) {
  const v = createHash('sha256').update(svg).digest('hex').slice(0, 10);
  return {
    file: [path, svg],
    src: abs(path),
    html: `<figure class="species-photo chart-image"><img src="${path}?v=${v}" width="${w}" height="${h}" alt="${esc(alt)}" loading="lazy" decoding="async"><figcaption>${caption}</figcaption></figure>`,
  };
}

/** Horizontal bars, one highlighted. `rows` is [{ name, value }]; returns { svg, w, h }. */
export function barChart(rows, ownName, axis, fmt = (v) => v.toFixed(1)) {
  const [w, l, r, bar, gap, top] = [720, 230, 70, 24, 12, 16];
  const h = top + rows.length * (bar + gap) + 30;
  const max = Math.ceil(Math.max(...rows.map((x) => x.value)) / 2) * 2;
  const x = (v) => l + (v / max) * (w - l - r);
  const svg = svgFile(w, h, rows.map((row, i) => {
    const y = top + i * (bar + gap);
    const own = row.name === ownName;
    return `<text class="${own ? 'v' : 'l'}" x="${l - 10}" y="${y + bar / 2 + 5}" text-anchor="end">${esc(row.name)}</text><rect class="${own ? 'o' : 'b'}" x="${l}" y="${y}" width="${(x(row.value) - l).toFixed(1)}" height="${bar}" rx="5"/><text class="${own ? 'v' : 't'}" x="${(x(row.value) + 8).toFixed(1)}" y="${y + bar / 2 + 5}">${fmt(row.value)}</text>`;
  }).join('') + `<text class="t" x="${l}" y="${h - 8}">${esc(axis)}</text>`);
  return { svg, w, h };
}
