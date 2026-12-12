// HTML fragments shared by the page templates.
import { esc } from './chrome.mjs';

export const link = (p, label) => `<a href="${p.path}">${esc(label ?? p.nav_label)}</a>`;
export const ext = (s) => `<a href="${esc(s.url)}" rel="noopener">${esc(s.name)}</a>`;
export const table = (caption, head, rows) =>
  `<div class="table-wrap"><table><caption>${esc(caption)}</caption><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows
    .map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
export const faqHtml = (faq) => `<h2>Questions</h2>\n<div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>`;
