#!/usr/bin/env python3
"""Turns the tables of open-access (CC BY) papers into db/seed-research.sql.

usage: python3 db/import/papers.py <dir>
<dir> holds <PMCID>.xml files from Europe PMC (https://www.ebi.ac.uk/europepmc/webservices/rest/<PMCID>/fullTextXML)
plus mcmillan-table3.docx (Supplementary Table 3 of doi:10.1038/s41598-023-50458-w), dap-table1.xlsx and
dap-table2.xlsx (supplement of PMC10655140), and anage_data.txt (https://genomics.senescence.info/download.html).
Every row keeps its source. Nothing is filled in: a value a paper does not print stays NULL.
"""
import os, re, sys, zipfile
from xml.etree import ElementTree as ET

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), '..', 'seed-research.sql')

# PMCID: (breed or species slug, kind)
HEALTH = {
    'PMC6196571': ('labrador-retriever', 'breed'), 'PMC5532765': ('german-shepherd-dog', 'breed'),
    'PMC5932866': ('french-bulldog', 'breed'), 'PMC6561557': ('bulldog', 'breed'), 'PMC5698930': ('rottweiler', 'breed'),
    'PMC12344897': ('yorkshire-terrier', 'breed'), 'PMC10234096': ('boxer', 'breed'), 'PMC6376765': ('miniature-schnauzer', 'breed'),
    'PMC10807147': ('shih-tzu', 'breed'), 'PMC7014602': ('chihuahua', 'breed'), 'PMC4903005': ('pug', 'breed'),
    'PMC10971687': ('guinea-pig', 'species'), 'PMC9796486': ('hamster', 'species'),
}
OTHER = ['PMC10370710', 'PMC9050668', 'PMC9989186', 'PMC13308189', 'PMC6191922', 'PMC10655140']
LIFE_TABLE = {'Yorkshire Terrier': 'yorkshire-terrier', 'Border Collie': 'border-collie', 'Labrador Retriever': 'labrador-retriever', 'Shih-tzu': 'shih-tzu',
              'Cavalier King Charles Spaniel': 'cavalier-king-charles-spaniel', 'German Shepherd Dog': 'german-shepherd-dog', 'Boxer': 'boxer', 'Beagle': 'beagle',
              'Husky': 'siberian-husky', 'Chihuahua': 'chihuahua', 'Pug': 'pug', 'English Bulldog': 'bulldog', 'French Bulldog': 'french-bulldog'}
# Names as printed in McMillan 2024. "Poodle" there does not separate the three sizes, so it is not attached to any one of them.
SURVIVAL = {'American Cocker Spaniel': 'cocker-spaniel', 'Doberman Pinscher': 'doberman-pinscher'}
DEMOGRAPHY = {'Shih-tzu': 'shih-tzu', 'British Bulldog': 'bulldog', 'Toy Poodle': 'poodle-toy', 'Standard Dachshund': 'dachshund', 'Husky': 'siberian-husky'}
KENNEL = {'Dobermann': 'doberman-pinscher'}
ANAGE = {'Mesocricetus auratus': 'hamster', 'Cavia porcellus': 'guinea-pig', 'Oryctolagus cuniculus': 'rabbit', 'Meriones unguiculatus': 'gerbil', 'Chinchilla lanigera': 'chinchilla',
         'Rattus norvegicus': 'rat', 'Mus musculus': 'mouse', 'Octodon degus': 'degu', 'Petaurus breviceps': 'sugar-glider', 'Pogona vitticeps': 'bearded-dragon', 'Elaphe guttata': 'corn-snake',
         'Python regius': 'ball-python', 'Iguana iguana': 'iguana', 'Terrapene carolina': 'box-turtle', 'Melopsittacus undulatus': 'budgie'}
ANAGE_FIELDS = {'female_maturity_d': 9, 'male_maturity_d': 10, 'gestation_d': 11, 'weaning_d': 12, 'litter_size': 13, 'litters_per_year': 14, 'litter_interval_d': 15,
                'birth_weight_g': 16, 'weaning_weight_g': 17, 'adult_weight_g': 18, 'max_longevity_y': 20}

txt = lambda e: re.sub(r'\s+', ' ', ''.join(e.itertext())).strip() if e is not None else ''
slugify = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
num = lambda s: float(m.group().replace(',', '')) if (m := re.search(r'\d[\d,]*\.?\d*', s or '')) else None
lit = lambda v: 'NULL' if v is None else str(v) if isinstance(v, (int, float)) else "'" + v.replace("'", "''") + "'"


def paper(pmc):
    root = ET.parse(os.path.join(SRC, pmc + '.xml')).getroot()
    meta = root.find('.//article-meta')
    doi = next(e.text for e in meta.iter('article-id') if e.get('pub-id-type') == 'doi')
    year = min(int(y.text) for d in meta.iter('pub-date') for y in d.iter('year'))  # not the history dates
    first = txt(next(meta.iter('surname'))).replace("'", '’')
    if 'creativecommons.org/licenses/by/4.0' not in ET.tostring(root, encoding='unicode') and 'Creative Commons Attribution' not in txt(root):
        raise SystemExit(f'{pmc}: no CC BY statement found')
    tables = []
    for w in root.iter('table-wrap'):
        rows = [[txt(c) for c in tr if c.tag in ('td', 'th')] for tr in w.iter('tr')]
        if rows:
            tables.append((txt(w.find('caption')), rows))
    journal = txt(root.find('.//journal-title'))
    return {'slug': pmc.lower(), 'title': txt(meta.find('.//article-title')).rstrip('.'), 'doi': doi, 'cite': f'{first} et al. {year}, {journal}', 'tables': tables}


def ci(s):
    m = re.search(r'(\d+\.?\d*)\s*(?:[–—−-]|to)\s*(\d+\.?\d*)', s or '')
    return (float(m[1]), float(m[2])) if m else (None, None)


def conditions(p):
    """Rows of the fine-level, grouped-level, and cause-of-death tables."""
    seen = set()
    for cap, rows in p['tables']:
        c = cap.lower()
        if re.search(r'comparison|combined list|colour variation|broken down|body location|organ system|pathophysio|molossoid|demography', c):
            continue
        if re.search(r'mortality|cause[sd]? of death|death', c) and not c.startswith('prevalence'):
            level = 'death'
        elif re.search(r'group', c):
            level = 'group'
        elif re.search(r'fine-level|greatest|precise|precision|most common disorders', c):
            level = 'disorder'
        else:
            continue
        if level in seen:
            continue
        head = [h.lower() for h in rows[0]]
        sample = num((re.search(r'\(?\bn\s*=\s*([\d,]+)', cap, re.I) or [None, None])[1])
        col = lambda *ks, no=(): next((i for i, h in enumerate(head) if i and any(k in h for k in ks) and not any(x in h for x in no)), None)
        sexed = ('female', 'male', 'white', 'colour')
        pct = col('prevalence', 'percent', 'proportional', 'overall', '%', no=sexed + ('p-value', '95% ci', '95%ci', '95 %'))
        if pct is None:
            pct = col('prevalence', 'percent', 'overall', no=sexed)
        if rows[1][0].startswith('No'):  # two-row header: the first block of columns is the whole study group
            cnt, pct, cic, age = 1, 2, 3 if '(' not in rows[2][2] else None, next((i + 1 for i, h in enumerate(rows[1]) if 'Median age' in h), None)
        else:
            cic, cnt, age = col('95', no=sexed), col('count', 'no', no=sexed + ('non',)), col('median age', 'age at death')
        got = []
        for r in rows[1:]:
            if len(r) < max(3, len(head) - 1) or r[0].startswith("No") or not re.search('[a-z]', r[0]):
                continue
            cell = r[pct] if pct is not None and pct < len(r) else ''
            cases = num(r[cnt]) if cnt is not None and cnt < len(r) else None
            m = re.match(r'\s*([\d,]+)\s*\((\d+\.?\d*)', cell)
            if m:  # "36 (24.5)": count and percent in one cell
                if '.' not in m[1] and level == 'death' or pct == cnt:
                    cases, value, lohi = num(m[1]), float(m[2]), (None, None)
                else:
                    value, lohi = float(m[1]), ci(cell[cell.index('('):])
            else:
                value = num(cell)
                lohi = ci(cell[cell.index('('):]) if '(' in cell else ci(r[cic]) if cic is not None and cic < len(r) else (None, None)
            if value is None or value > 100:
                continue
            if lohi[0] is not None and not lohi[0] <= value <= lohi[1]:  # interval printed for a different denominator
                lohi = (None, None)
            name = re.sub(r'[*†‡§]+$', '', r[0]).strip()
            if name.lower() in ('total', 'other', 'others') or re.search('not diagnosed|not completed|unrecorded', name.lower()):
                continue
            # The printed sample size sometimes belongs to another table; drop it when it disagrees with the row itself.
            ok = cases and sample and abs(cases / sample * 100 - value) < 0.12
            checks.append((p['slug'], level, name, bool(ok) if cases and sample else None))
            got.append((level, name, int(cases) if cases else None, value, *lohi, num(r[age]) if age is not None and age < len(r) else None, int(sample) if ok else None))
        if got:
            seen.add(level)
            yield from got


def docx_rows(path):
    w = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
    root = ET.fromstring(zipfile.ZipFile(path).read('word/document.xml'))
    for tr in next(root.iter(w + 'tbl')).iter(w + 'tr'):
        yield [''.join(t.text or '' for t in c.iter(w + 't')).strip() for c in tr.iter(w + 'tc')]


def xlsx_rows(path):
    n = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
    z = zipfile.ZipFile(path)
    strings = [''.join(t.text or '' for t in x.iter(n + 't')) for x in ET.fromstring(z.read('xl/sharedStrings.xml')).iter(n + 'si')]
    for row in ET.fromstring(z.read('xl/worksheets/sheet1.xml')).iter(n + 'row'):
        cells = {}
        for c in row.iter(n + 'c'):
            v = c.find(n + 'v')
            if v is not None:
                i = 0
                for ch in re.match('[A-Z]+', c.get('r'))[0]:
                    i = i * 26 + ord(ch) - 64
                cells[i - 1] = strings[int(v.text)] if c.get('t') == 's' else v.text
        yield cells


checks = []
papers = {i: paper(i) for i in [*HEALTH, *OTHER] if os.path.exists(os.path.join(SRC, i + '.xml'))}
missing = [i for i in [*HEALTH, *OTHER] if i not in papers]
health, measures, survival, life, ratios, traits = [], [], [], [], [], []

for pmc, (slug, kind) in HEALTH.items():
    if pmc in papers:
        health += [(slug, kind, *row, papers[pmc]['slug']) for row in conditions(papers[pmc])]

known = set(re.findall(r"^  \('([a-z0-9-]+)',", open(os.path.join(os.path.dirname(__file__), '..', 'seed-breeds.sql')).read(), re.M))
def match(name, extra):
    s = extra.get(name) or slugify(name)
    return s if s in known else None

if 'PMC10370710' in papers:
    for r in papers['PMC10370710']['tables'][0][1][1:]:
        if b := match(r[0], DEMOGRAPHY):
            for metric, i in (('uk_share_pct', 2), ('uk_median_age_y', 3), ('adult_kg', 4), ('adult_kg_f', 5), ('adult_kg_m', 6)):
                measures.append((b, metric, num(r[i]), 'pmc10370710'))
if 'PMC13308189' in papers:
    for cap, rows in papers['PMC13308189']['tables']:
        for r in rows[1:]:
            b = match(r[0], {})
            if b and 'Demography of giant dog breeds' in cap:
                for metric, i in (('adult_kg', 5), ('adult_kg_f', 6), ('adult_kg_m', 7)):
                    measures.append((b, metric, num(r[i]), 'pmc13308189'))
            elif b and cap.startswith('Age at death'):
                measures += [(b, 'death_median_age_y', num(r[2]), 'pmc13308189'), (b, 'death_sample', num(r[1]), 'pmc13308189')]
if 'PMC9050668' in papers:
    for r in next(rows for cap, rows in papers['PMC9050668']['tables'] if cap.startswith('Key statistics'))[1:]:
        if b := LIFE_TABLE.get(r[0]):
            lo, hi = ci(r[1][r[1].index('('):])
            measures += [(b, 'life_expectancy_birth_y', num(r[1]), 'pmc9050668'), (b, 'life_expectancy_birth_lo', lo, 'pmc9050668'), (b, 'life_expectancy_birth_hi', hi, 'pmc9050668')]
if 'PMC9989186' in papers:
    for cap, rows in papers['PMC9989186']['tables']:
        kind = 'dog' if 'table for dogs' in cap else 'cat' if 'table for cats' in cap else None
        for r in rows[1:] if kind else []:
            life.append((kind, int(num(r[0])), num(r[4]), int(num(r[5])), num(r[8]), 'pmc9989186'))
# Kennel Club survey. Its "Cocker Spaniel" is the English breed, so it is left out, as it is for every UK source here.
if 'PMC6191922' in papers:
    t = papers['PMC6191922']['tables']
    for r in next(rows for cap, rows in t if cap.startswith('Age at death statistics of the 25'))[2:]:
        b = match(r[0], KENNEL) if r[0] != 'Cocker Spaniel' else None
        if b:
            q = ci(r[4])
            for metric, v in (('kc_deaths', num(r[1])), ('kc_median_death_y', num(r[3]) / 12), ('kc_q1_y', q[0] / 12), ('kc_q3_y', q[1] / 12)):
                measures.append((b, metric, round(v, 2), 'pmc6191922'))
    rows = next(rows for cap, rows in t if 'within breed proportional mortality' in cap)
    for r in rows[1:]:
        b = match(r[0], KENNEL) if r[0] != 'Cocker Spaniel' else None
        for name, cell in zip(rows[0][1:], r[1:]) if b else []:
            if num(cell):
                health.append((b, 'breed', 'death', name, None, num(cell), *ci(cell[cell.index('('):]), None, None, 'pmc6191922'))

# Dog Aging Project. "Poodle" there mixes all sizes and is kept on the standard poodle only, where the page says so.
if 'PMC10655140' in papers:
    DAP = {'Poodle': 'poodle-standard', 'German Shepherd': 'german-shepherd-dog'}
    for r in next(rows for cap, rows in papers['PMC10655140']['tables'] if cap.startswith('Descriptive data'))[1:]:
        if b := match(r[0], DAP):
            measures += [(b, 'dap_dogs', num(r[1]), 'pmc10655140'), (b, 'dap_mean_age_y', num(r[2]), 'pmc10655140'), (b, 'dap_mean_kg', num(r[4]), 'pmc10655140')]
    for r in next(rows for cap, rows in papers['PMC10655140']['tables'] if 'no owner-reported medical conditions' in cap)[1:]:
        if b := match(r[0], DAP):
            measures.append((b, 'dap_no_condition_pct', num(r[2]), 'pmc10655140'))
    rows = list(xlsx_rows(os.path.join(SRC, 'dap-table2.xlsx')))
    head = next(i for i, r in enumerate(rows) if 'Labrador' in r.get(1, ''))
    for c, label in rows[head].items():
        m = re.match(r'(.+?)\s*\(n\s*=\s*([\d,]+)\)', label)
        b = m and match(m[1], DAP)
        for r in rows[head + 2:] if b else []:
            if r.get(0) and r.get(c) and r.get(c + 1):
                value = round(float(r[c + 1]) * 100, 2)
                health.append((b, 'breed', 'reported', r[0].strip(), int(num(r[c])), value, *ci(r[c + 2]), None, int(num(m[2])), 'pmc10655140'))
                checks.append(('pmc10655140', 'reported', r[0], abs(num(r[c]) / num(m[2]) * 100 - value) < 0.12))
    for r in xlsx_rows(os.path.join(SRC, 'dap-table1.xlsx')):
        b = match(r.get(1, ''), DAP)
        if b and num(r.get(6)) is not None and float(r[6]) < 0.05:
            ratios.append((b, r[0].strip(), round(float(r[7]), 2), float(r[6]), 'pmc10655140'))
for line in open(os.path.join(SRC, 'anage_data.txt'), encoding='utf-8'):
    r = line.rstrip('\n').split('\t')
    sp = ANAGE.get(' '.join(r[6:8]))
    for trait, i in ANAGE_FIELDS.items() if sp else []:
        if r[i]:
            traits.append((sp, trait, float(r[i]), r[24], 'anage'))
for r in docx_rows(os.path.join(SRC, 'mcmillan-table3.docx')):
    if len(r) >= 6 and num(r[1]) and r[0] != 'Crossbreed':
        survival.append((r[0], match(r[0], SURVIVAL), int(num(r[1])), int(num(r[2])), num(r[3]), num(r[4]), num(r[5]), 'mcmillan-2024'))

def values(rows):
    return ',\n'.join('  (' + ', '.join(lit(v) for v in r) + ')' for r in rows)

sources = [(p['slug'], p['title'], 'https://doi.org/' + p['doi'], 'CC BY 4.0', p['cite'], '2026-12-13') for p in papers.values()]
with open(OUT, 'w') as f:
    f.write(f"""-- Generated by db/import/papers.py. Do not edit by hand.
-- Research facts: disorder prevalence, causes of death, body weight, survival, life tables. Every row names its source.

BEGIN;

CREATE TABLE IF NOT EXISTS condition_fact (
  id serial PRIMARY KEY, breed_id int REFERENCES breed(id), species_id int REFERENCES species(id),
  level text NOT NULL CHECK (level IN ('disorder','group','death','reported')), name text NOT NULL, cases int,
  percent numeric(5,2) NOT NULL CHECK (percent BETWEEN 0 AND 100), ci_low numeric(5,2), ci_high numeric(5,2),
  median_age_y numeric(5,2), sample int, source_id int NOT NULL REFERENCES source(id),
  CHECK ((breed_id IS NULL) <> (species_id IS NULL)), CHECK (ci_low IS NULL OR (ci_low <= percent AND percent <= ci_high))
);
CREATE TABLE IF NOT EXISTS breed_measure (
  breed_id int NOT NULL REFERENCES breed(id), metric text NOT NULL, value numeric(8,2) NOT NULL, source_id int NOT NULL REFERENCES source(id),
  PRIMARY KEY (breed_id, metric, source_id)
);
CREATE TABLE IF NOT EXISTS breed_survival (
  name text NOT NULL, breed_id int REFERENCES breed(id), dogs int NOT NULL, deaths int NOT NULL, median_y numeric(4,1), ci_low numeric(4,1), ci_high numeric(4,1),
  source_id int NOT NULL REFERENCES source(id), PRIMARY KEY (name, source_id)
);
CREATE TABLE IF NOT EXISTS life_table (
  kind text NOT NULL, age_y int NOT NULL, death_probability numeric(6,4) NOT NULL, survivors int NOT NULL, years_left numeric(5,2) NOT NULL,
  source_id int NOT NULL REFERENCES source(id), PRIMARY KEY (kind, age_y, source_id)
);
CREATE TABLE IF NOT EXISTS breed_condition_ratio (
  breed_id int NOT NULL REFERENCES breed(id), name text NOT NULL, ratio numeric(8,2) NOT NULL, p_adjusted double precision NOT NULL,
  source_id int NOT NULL REFERENCES source(id), PRIMARY KEY (breed_id, name, source_id)
);
CREATE TABLE IF NOT EXISTS species_trait (
  species_id int NOT NULL REFERENCES species(id), trait text NOT NULL, value numeric(10,3) NOT NULL, quality text,
  source_id int NOT NULL REFERENCES source(id), PRIMARY KEY (species_id, trait, source_id)
);
TRUNCATE condition_fact, breed_measure, breed_survival, life_table, breed_condition_ratio, species_trait;

INSERT INTO source (slug, name, url, license, citation, retrieved_at) VALUES
{values(sources)}
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, url = EXCLUDED.url, citation = EXCLUDED.citation;

INSERT INTO condition_fact (breed_id, species_id, level, name, cases, percent, ci_low, ci_high, median_age_y, sample, source_id)
SELECT b.id, sp.id, v.level, v.name, v.cases::int, v.percent, v.lo::numeric, v.hi::numeric, v.age::numeric, v.sample::int, s.id
FROM (VALUES
{values(health)}
) AS v(slug, kind, level, name, cases, percent, lo, hi, age, sample, source)
LEFT JOIN breed b ON v.kind = 'breed' AND b.slug = v.slug LEFT JOIN species sp ON v.kind = 'species' AND sp.slug = v.slug
JOIN source s ON s.slug = v.source;

INSERT INTO breed_measure (breed_id, metric, value, source_id)
SELECT b.id, v.metric, v.value, s.id FROM (VALUES
{values([m for m in measures if m[2] is not None])}
) AS v(slug, metric, value, source) JOIN breed b ON b.slug = v.slug JOIN source s ON s.slug = v.source;

INSERT INTO breed_survival (name, breed_id, dogs, deaths, median_y, ci_low, ci_high, source_id)
SELECT v.name, b.id, v.dogs, v.deaths, v.median::numeric, v.lo::numeric, v.hi::numeric, s.id FROM (VALUES
{values(survival)}
) AS v(name, slug, dogs, deaths, median, lo, hi, source) LEFT JOIN breed b ON b.slug = v.slug JOIN source s ON s.slug = v.source;

INSERT INTO life_table (kind, age_y, death_probability, survivors, years_left, source_id)
SELECT v.kind, v.age, v.q, v.l, v.e, s.id FROM (VALUES
{values(life)}
) AS v(kind, age, q, l, e, source) JOIN source s ON s.slug = v.source;

INSERT INTO breed_condition_ratio (breed_id, name, ratio, p_adjusted, source_id)
SELECT b.id, v.name, v.ratio, v.p, s.id FROM (VALUES
{values(ratios)}
) AS v(slug, name, ratio, p, source) JOIN breed b ON b.slug = v.slug JOIN source s ON s.slug = v.source;

INSERT INTO species_trait (species_id, trait, value, quality, source_id)
SELECT sp.id, v.trait, v.value, v.quality, s.id FROM (VALUES
{values(traits)}
) AS v(slug, trait, value, quality, source) JOIN species sp ON sp.slug = v.slug JOIN source s ON s.slug = v.source;

COMMIT;
""")
print(f'papers {len(papers)} (missing: {", ".join(missing) or "none"}); conditions {len(health)}, measures {len(measures)}, survival {len(survival)}, life table {len(life)}, ratios {len(ratios)}, traits {len(traits)}')
bad = [c for c in checks if c[3] is False]
print(f'cases / sample = percent: {sum(c[3] is True for c in checks)} agree, {len(bad)} disagree')
for key in sorted({c[:2] for c in bad}):
    print('  ', *key, sum(c[:2] == key for c in bad), 'of', sum(c[:2] == key for c in checks))
