// Site-level settings. Same fields as seo-infra's site.config.ts, limited to what this site uses.
export const site = {
  domain: 'https://agepaws.com',
  brand: 'AgePaws',
  company: 'EverTrend LLC',
  // Shown on /about/, /privacy/ and /terms/. agepaws.com itself has no mail server.
  contactEmail: 'dev@evetrend.com',
  locale: 'en',
  themeColor: '#4F46E5',
  titleTemplate: '%s | AgePaws',
  // Appended to /assets/*.css|js URLs, which are served as immutable. Bump when one of those files changes.
  assetVersion: '2026121601',
  db: { container: 'agepaws-db', user: 'agepaws', name: 'agepaws' },
};

// Thresholds from seo-infra's DEFAULT_AUDIT.
export const audit = {
  titleMin: 20,
  titleMax: 65,
  descriptionMin: 50,
  descriptionMax: 165,
  minUniqueWords: 120,
  maxSimilarity: 0.6,
  maxPhraseSimilarity: 0.05, // share of five-word phrases two indexable pages have in common
  maxDepth: 3,
};

// Header menus. Each entry is [path, short description]; labels come from page.nav_label.
// A path that is not live yet is left out of the menu automatically.
export const nav = [
  {
    id: 'dogs', label: 'Dogs',
    groups: [
      ['Age', [
        ['/dog-age-calculator/', 'Human years by adult size'],
        ['/dog-age-calculator-by-breed/', 'Charts and senior ages for 31 breeds'],
        ['/dog-years-to-human-years/', 'Ages 1–20 by size'],
        ['/puppy-age-calculator/', 'Months to human years'],
      ]],
      ['Growth and later life', [
        ['/puppy-weight-calculator/', 'Adult size, with breed charts'],
        ['/blog/how-long-do-dogs-live/', 'Typical lifespan by adult size'],
        ['/blog/senior-dog-care/', 'What changes with age'],
      ]],
    ],
  },
  {
    id: 'cats', label: 'Cats',
    groups: [
      ['Age', [
        ['/cat-age-calculator/', 'Any breed, indoor or outdoor'],
        ['/cat-years-to-human-years/', 'Ages 1–20 on one curve'],
        ['/kitten-age-calculator/', 'Months to human years'],
      ]],
      ['Growth and later life', [
        ['/kitten-weight-calculator/', 'Typical range by age'],
        ['/blog/cat-lifespan/', 'Indoor, outdoor, and breed comparisons'],
        ['/blog/senior-cat-care/', 'What changes with age'],
      ]],
    ],
  },
  {
    id: 'small-pets', label: 'Small pets',
    groups: [
      ['Small mammals', [
        ['/small-pet-age-calculator/', 'All species in one place'],
        ['/hamster-age-calculator/', 'Typical range 1–2 years'],
        ['/guinea-pig-age-calculator/', 'Typical range 4–8 years'],
        ['/rabbit-age-calculator/', 'Typical range 5–7 years'],
      ]],
      ['Reptiles and birds', [
        ['/bearded-dragon-age-calculator/', 'Typical range 5–10 years'],
        ['/ball-python-age-calculator/', 'Typical range 15–20 years'],
        ['/budgie-age-calculator/', 'Typical range 5–10 years'],
      ]],
    ],
  },
];

export const footer = [
  ['Dogs', ['/dog-age-calculator/', '/dog-age-calculator-by-breed/', '/dog-years-to-human-years/', '/puppy-age-calculator/', '/puppy-weight-calculator/']],
  ['Cats', ['/cat-age-calculator/', '/cat-years-to-human-years/', '/kitten-age-calculator/', '/kitten-weight-calculator/']],
  ['Small pets', ['/small-pet-age-calculator/', '/hamster-age-calculator/', '/guinea-pig-age-calculator/', '/rabbit-age-calculator/', '/bearded-dragon-age-calculator/']],
  ['AgePaws', ['/tools/', '/blog/', '/methodology/', '/about/', '/privacy/', '/terms/']],
];
