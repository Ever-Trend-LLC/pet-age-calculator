// Header and footer shared by generated and handwritten pages.
import { footer, nav, site } from './config.mjs';

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PAW = '<svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><circle cx="10.2" cy="10" r="2.7"/><circle cx="16" cy="8.2" r="2.7"/><circle cx="21.8" cy="10" r="2.7"/><circle cx="25.8" cy="14.8" r="2.3"/><path d="M16 13.4c4 0 8.2 4 8.2 7.5 0 2.4-1.9 4-4.2 4-1.6 0-2.8-.7-4-.7s-2.4.7-4 .7c-2.3 0-4.2-1.6-4.2-4 0-3.5 4.2-7.5 8.2-7.5Z"/></svg>';
const CHEVRON = '<svg class="nav-chevron" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const icon = (d) => `<span class="nav-menu-icon"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true">${d}</svg></span>`;
const ICONS = {
  hub: icon('<rect x="3" y="3" width="5.5" height="5.5" rx="1.5"/><rect x="11.5" y="3" width="5.5" height="5.5" rx="1.5"/><rect x="3" y="11.5" width="5.5" height="5.5" rx="1.5"/><rect x="11.5" y="11.5" width="5.5" height="5.5" rx="1.5"/>'),
  guide: icon('<path d="M5 4h10v12H5zM8 8h4m-4 4h4" stroke-linecap="round" stroke-linejoin="round"/>'),
  chart: icon('<path d="M3.5 16.5h13M6 13.5V9M10 13.5V5.5M14 13.5v-6" stroke-linecap="round"/>'),
  tool: icon('<rect x="4" y="2.5" width="12" height="15" rx="2.5"/><path d="M7 6.5h6M7 10.5h.01M10 10.5h.01M13 10.5h.01M7 13.8h.01M10 13.8h.01M13 13.8h.01" stroke-linecap="round"/>'),
};
const iconFor = (p) => (p.path.endsWith('-years-to-human-years/') ? ICONS.chart : ICONS[p.archetype] ?? ICONS.tool);

/** @param page the page being rendered  @param byPath Map of live pages */
export function header(page, byPath) {
  const menus = nav.map((menu) => {
    const groups = menu.groups
      .map(([label, items]) => [label, items.filter(([path]) => byPath.has(path))])
      .filter(([, items]) => items.length)
      .map(([label, items]) => `
            <div class="nav-menu-group">
              <p class="nav-menu-label">${esc(label)}</p>${items.map(([path, desc]) => {
                const p = byPath.get(path);
                return `
              <a href="${path}"${path === page.path ? ' aria-current="page"' : ''}>${iconFor(p)}<span><span class="nav-menu-title">${esc(p.nav_label)}</span><span class="nav-menu-desc">${esc(desc)}</span></span></a>`;
              }).join('')}
            </div>`).join('');
    const current = menu.id === page.nav_group || menu.groups.some(([, items]) => items.some(([path]) => path === page.path));
    return `
        <div class="nav-drop"${current ? ' data-current="true"' : ''}>
          <button class="nav-drop-btn" type="button" aria-expanded="false" aria-controls="${menu.id}-menu">${esc(menu.label)}${CHEVRON}</button>
          <div class="nav-menu" id="${menu.id}-menu">${groups}
          </div>
        </div>`;
  }).join('');
  const cur = (path) => (page.path === path ? ' aria-current="page"' : '');
  return `<header class="site-header">
    <div class="wrap header-inner">
      <a class="brand" href="/" aria-label="${site.brand} home">
        <span class="brand-mark" aria-hidden="true">${PAW}</span>
        <span class="brand-text">${site.brand}<small>Pet age calculators</small></span>
      </a>
      <nav class="site-nav" aria-label="Primary">${menus}
        <a href="/blog/"${page.path.startsWith('/blog/') ? ' aria-current="page"' : ''}>Guides</a>
      </nav>
      <a class="btn header-cta" href="/tools/"${cur('/tools/')}>All calculators</a>
    </div>
  </header>`;
}

/** Directory badges shown only in the homepage footer (badge-required free directories). */
const HOME_BADGES = `
      <div class="footer-badges">
        <a href="https://twelve.tools" target="_blank"><img src="https://twelve.tools/badge0-white.svg" alt="Featured on Twelve Tools" width="148" height="40"></a>
        <a href="https://findly.tools/agepaws?utm_source=agepaws&utm_medium=badge" target="_blank" rel="noopener noreferrer"><img src="https://findly.tools/badges/findly-tools-badge-light.svg" alt="Featured on Findly.tools" width="175" height="55" /></a>
        <a href="https://fazier.com" target="_blank"><img src="https://fazier.com/api/v1//public/badges/launch_badges.svg?badge_type=launched&theme=light" width="120" alt="Fazier badge" /></a>
      </div>`;

export function footerHtml(byPath, page) {
  const cols = footer.map(([label, paths]) => `
        <div class="footer-col">
          <h3>${esc(label)}</h3>${paths.filter((p) => byPath.has(p)).map((p) => `
          <a href="${p}">${esc(byPath.get(p).nav_label)}</a>`).join('')}
        </div>`).join('');
  return `<footer class="site-footer">
    <div class="wrap">
      <div class="footer-grid footer-grid--four">
        <div>
          <a class="footer-brand" href="/" aria-label="${site.brand} home"><span class="brand-mark" aria-hidden="true">${PAW}</span>${site.brand}</a>
          <p class="footer-blurb">${site.brand} converts pet ages into human years, with life stages, charts, and the sources behind each number.</p>
        </div>${cols}
      </div>${page?.path === '/' ? HOME_BADGES : ''}
      <div class="footer-bottom">
        <p>Estimates only. ${site.brand} is for general information and is not veterinary advice. Always discuss health changes with your veterinarian.</p>
        <p>© 2026 ${site.company}</p>
      </div>
    </div>
  </footer>`;
}

/** Swaps the header and footer of a handwritten page; everything between them is left untouched. */
export function applyChrome(html, page, byPath) {
  const swap = (src, tag, cls, next) => {
    const re = new RegExp(`<${tag} class="${cls}">[\\s\\S]*?</${tag}>`, 'g');
    const found = src.match(re) ?? [];
    if (found.length !== 1) throw new Error(`${page.path}: expected one <${tag} class="${cls}">, found ${found.length}`);
    return src.replace(re, () => next);
  };
  return swap(swap(html, 'header', 'site-header', header(page, byPath)), 'footer', 'site-footer', footerHtml(byPath, page))
    .replace(/(\/assets\/(?:styles\.css|nav\.js))(?:\?v=\d+)?"/g, `$1?v=${site.assetVersion}"`);
}
