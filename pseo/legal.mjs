// /about/, /privacy/ and /terms/. Every statement here describes what the site does today.
import { visualRegion } from './visuals.mjs';
// Adding analytics, ads, accounts or a form means updating privacyPage in the same change.
import { esc } from './chrome.mjs';
import { site } from './config.mjs';
import { link } from './html.mjs';
import { abs } from './jsonld.mjs';

const UPDATED = 'December 13, 2026';
const to = (ctx, path, label) => link(ctx.byPath.get(path), label);
const contact = (lead) => (site.contactEmail ? `<h2>Contact</h2>\n<p>${lead} <a href="mailto:${esc(site.contactEmail)}">${esc(site.contactEmail)}</a>.</p>` : '');

export function aboutPage(page, ctx) {
  const small = [...ctx.species.values()].length;
  const files = [];
  return {
    h1: `About ${site.brand}`,
    title: `About ${site.brand}: Who Runs It and How It Works`,
    description: `${site.brand} is a free set of pet age and weight calculators run by ${site.company}. How the figures are chosen and what they cannot tell you.`,
    lede: `Free pet age and weight calculators, run by ${site.company}.`,
    files,
    nodes: [{ '@type': 'Organization', name: site.company, url: abs('/'), brand: { '@type': 'Brand', name: site.brand }, ...(site.contactEmail ? { email: site.contactEmail } : {}) }],
    body: `<h2>What you can do here</h2>
<p>Turn a ${to(ctx, '/dog-age-calculator/', 'dog’s')} or ${to(ctx, '/cat-age-calculator/', 'cat’s')} age into human years, look up ${ctx.breeds.length} ${to(ctx, '/dog-age-calculator-by-breed/', 'dog breeds')}, and check ${small} ${to(ctx, '/small-pet-age-calculator/', 'small pets, reptiles and birds')}. The ${to(ctx, '/puppy-weight-calculator/', 'puppy')} and ${to(ctx, '/kitten-weight-calculator/', 'kitten')} weight pages show how young animals usually grow.</p>
${visualRegion('visual-illus-hero', ctx, files)}
<h2>Where the numbers come from</h2>
<p>Lifespans, weights and health figures come from published studies, veterinary references and kennel club breed pages, cited next to the figure or on the ${to(ctx, '/methodology/', 'methodology page')}. Converting an age to human years is a model, and that page explains which parts are our own choice.</p>
<p>When a source does not cover an animal, we leave the figure out. That is why giant breeds have no puppy weight chart.</p>
${visualRegion('visual-illus-tools', ctx, files)}
<h2>What we are not</h2>
<p>${site.brand} is not a veterinary practice, and no page has been reviewed by a veterinarian. If your pet seems unwell, call one.</p>
${visualRegion('visual-illus-dog', ctx, files)}
<h2>Who runs the site</h2>
<p>${site.company} owns and operates agepaws.com. Using it costs nothing and needs no account. See the ${to(ctx, '/privacy/', 'privacy policy')} and ${to(ctx, '/terms/', 'terms of use')}.</p>
${contact('Found a wrong number or a broken page? Write to')}`,
  };
}

export function privacyPage(page, ctx) {
  return {
    h1: 'Privacy policy',
    title: `Privacy Policy | ${site.brand}`,
    description: `What ${site.brand} does with your data: no accounts, no ads, no analytics. Calculator entries stay in your browser.`,
    lede: `Last updated ${UPDATED}.`,
    nodes: [],
    body: `<p>This policy covers agepaws.com, operated by ${site.company}.</p>
<h2>In short</h2>
<ul>
<li>We have no accounts, sign-up forms or newsletters.</li>
<li>We run no analytics, advertising or tracking scripts, and set no cookies of our own.</li>
<li>We do not sell personal information.</li>
</ul>
<h2>What you type into a calculator</h2>
<p>The math runs in your browser. Ages, weights and breeds are not sent to us. Some age calculators keep the last age you entered in your browser’s session storage, so it carries over when you open another one. It disappears when you close the tab or press Reset.</p>
<h2>Companies that handle your connection</h2>
<p>Loading any web page reveals your IP address, browser type and the page requested. These companies receive that information when you visit:</p>
<ul>
<li><strong>Cloudflare</strong> delivers and protects the site. It may set a cookie if a security check needs one. <a href="https://www.cloudflare.com/privacypolicy/" rel="noopener">Cloudflare’s privacy policy</a></li>
<li><strong>Google Fonts</strong> supplies the typeface, which your browser downloads from Google’s servers. <a href="https://developers.google.com/fonts/faq/privacy" rel="noopener">Google Fonts privacy FAQ</a></li>
<li><strong>Our hosting provider</strong> runs the web server and may keep standard connection logs.</li>
</ul>
<p>We do not use this information to identify visitors.</p>
<h2>Links to other sites</h2>
<p>Pages link to studies, kennel clubs, Wikipedia and photo sources. Those sites follow their own policies once you open them.</p>
<h2>Children</h2>
<p>The site is written for pet owners in general. We do not knowingly collect personal information from anyone, including children under 13.</p>
<h2>Changes</h2>
<p>If we add a service that collects data, such as analytics or ads, we will describe it here and change the date above.</p>
${contact('For privacy questions or requests, write to')}
<p>Also see ${to(ctx, '/about/', `about ${site.brand}`)} and the ${to(ctx, '/terms/', 'terms of use')}.</p>`,
  };
}

export function termsPage(page, ctx) {
  return {
    h1: 'Terms of use',
    title: `Terms of Use | ${site.brand}`,
    description: `The terms for using ${site.brand}: estimates only, not veterinary advice, plus the licenses that apply to photos and data.`,
    lede: `Last updated ${UPDATED}.`,
    nodes: [],
    body: `<p>agepaws.com is operated by ${site.company}. By using it you agree to these terms. If you do not agree, please stop using it.</p>
<h2>Not veterinary advice</h2>
<p>Results are general estimates. They cannot diagnose an illness, confirm an animal’s real age or predict how long it will live. Do not use them to set a diet, a medicine dose or a treatment, and do not put off seeing a veterinarian because of something you read here.</p>
<h2>Using the site</h2>
<p>You may use the calculators and link to any page free of charge. Please do not disrupt the service, try to break its security, or present its results as a professional opinion.</p>
<h2>Content and licenses</h2>
<p>The ${site.brand} name, design and calculators belong to ${site.company}. Material from others stays under its own license:</p>
<ul>
<li>Photos are credited beside each image, with the license named.</li>
<li>Background text restated from Wikipedia is available under <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="license noopener">CC BY-SA 4.0</a>.</li>
<li>Datasets and studies are listed on the ${to(ctx, '/methodology/', 'methodology page')}.</li>
</ul>
<h2>No warranty</h2>
<p>The site is provided “as is” and “as available”, without warranties of any kind, express or implied. We try to keep figures correct and the pages online but promise neither.</p>
<h2>Limit of liability</h2>
<p>To the extent the law allows, ${site.company} is not liable for indirect, incidental or consequential loss arising from use of the site or reliance on its results. Nothing here removes rights that the law does not let you give up.</p>
<h2>Changes</h2>
<p>We may edit these terms. The date at the top shows the current version, and continued use means you accept it.</p>
${contact('Questions about these terms can go to')}
<p>Read next: ${to(ctx, '/privacy/', 'privacy policy')}, ${to(ctx, '/about/', 'who we are')}.</p>`,
  };
}
