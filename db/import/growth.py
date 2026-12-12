"""Builds db/seed-growth.sql: puppy and kitten growth, litter sizes and birth weights.

    python3 -I db/import/growth.py <dir> > db/seed-growth.sql

<dir> holds three files:
  Final_Data_PLOS.csv   https://doi.org/10.17638/datacat.liverpool.ac.uk/377   (CC BY 4.0, 1.15 GB unzipped)
  KGC1_dataset.csv      https://doi.org/10.17638/datacat.liverpool.ac.uk/1456  (CC BY 3.0)
  PMC7517789.xml        Europe PMC full text of Mugnier 2020, for birth weights

Puppies. Breed codes in the file are disguised and stay that way: a code is only used to place its dogs in one of the
size groups of Salt et al. 2017. We keep dogs scored in normal body condition at two years or older and never scored
thin or heavy, and divide each healthy-visit weight by the same dog's median weight at two years and over. Dogs over
40 kg are left out, because the authors found that giant breeds do not share one curve.

Kittens. We use the authors' own "Modelling" subset: healthy, sexually intact domestic shorthairs in ideal condition.
Only about 40 of them were weighed both as kittens and at 18 months, so we do not predict an adult weight from a kitten's.
"""
import collections, csv, re, statistics, sys
import xml.etree.ElementTree as ET

D = sys.argv[1]
WEEKS_PER_YEAR = 365.25 / 7
TOPS = [('I', 6.5), ('II', 9), ('III', 15), ('IV', 30), ('V', 40)]
DOG_WEEKS = [8, 10, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 65, 78]
CAT_WEEKS = [8, 10, 12, 14, 16, 20, 24, 28, 32, 40, 52, 65, 78]
CAT_HALF = {8: .5, 10: .6, 12: .5, 14: .5, 16: .5, 20: .75, 24: 1, 28: 2, 32: 2, 40: 4, 52: 3, 65: 6, 78: 3}

# Size group of each breed: Table 1 of Salt et al. 2017. The breeds marked * are not in that table and are placed by
# the middle of their AKC weight range, or by their median weight in Egeriis et al. 2026 where AKC gives only a maximum.
GROUP = {
    'I': 'chihuahua yorkshire-terrier maltese poodle-toy pomeranian poodle-miniature*',
    'II': 'shih-tzu dachshund miniature-schnauzer cavalier-king-charles-spaniel*',
    'III': 'pug boston-terrier cocker-spaniel beagle french-bulldog* pembroke-welsh-corgi*',
    'IV': 'australian-shepherd siberian-husky bulldog boxer border-collie* poodle-standard* german-shorthaired-pointer*',
    'V': 'german-shepherd-dog golden-retriever labrador-retriever doberman-pinscher*',
}
# Additional file 2 of Egeriis et al. 2026: (litters, average litter size) per variety registered in Denmark, 2022-23.
LITTERS = {
    'australian-shepherd': [(64, 7.2)], 'beagle': [(38, 5.2)], 'bernese-mountain-dog': [(118, 4.6)], 'border-collie': [(101, 5.9)],
    'boston-terrier': [(32, 4.0)], 'boxer': [(47, 5.2)], 'bulldog': [(34, 4.4)], 'cavalier-king-charles-spaniel': [(237, 4.1)],
    'chihuahua': [(65, 2.5), (49, 2.0)], 'cocker-spaniel': [(14, 3.6)], 'dachshund': [(17, 4.9), (60, 5.3), (19, 5.6)],
    'doberman-pinscher': [(18, 8.0)], 'french-bulldog': [(58, 4.4)], 'german-shepherd-dog': [(48, 3.7), (325, 5.7)],
    'german-shorthaired-pointer': [(37, 7.0)], 'golden-retriever': [(312, 7.2)], 'great-dane': [(22, 6.8)],
    'labrador-retriever': [(629, 6.7)], 'maltese': [(27, 2.9)], 'mastiff': [(13, 5.3)], 'miniature-schnauzer': [(16, 3.4), (30, 3.4), (18, 3.4)],
    'pembroke-welsh-corgi': [(22, 4.5)], 'pomeranian': [(41, 2.3)], 'poodle-miniature': [(95, 3.1)], 'poodle-standard': [(39, 7.5)],
    'poodle-toy': [(46, 2.5)], 'pug': [(43, 3.7)], 'rottweiler': [(50, 7.0)], 'shih-tzu': [(80, 4.6)], 'siberian-husky': [(10, 5.2)],
    'yorkshire-terrier': [(33, 3.6)],
}
# Table S1 of Mugnier et al. 2023: below this birth weight in grams, deaths in the first two months rise.
LOW_BIRTH = {
    'pomeranian': 136, 'cavalier-king-charles-spaniel': 179, 'beagle': 233, 'bulldog': 262, 'golden-retriever': 296, 'maltese': 115.5,
    'yorkshire-terrier': 144.5, 'shih-tzu': 159.5, 'french-bulldog': 185.5, 'australian-shepherd': 239.5, 'labrador-retriever': 304.5,
    'german-shepherd-dog': 403.5, 'boxer': 435.5, 'bernese-mountain-dog': 500.5,
}
# Table 1 of Mugnier et al. 2020. Its "Cocker Spaniel" is not said to be the American breed, so it is not used.
BIRTH = {'Australian Shepherd': 'australian-shepherd', 'German Shepherd': 'german-shepherd-dog', 'Golden Retriever': 'golden-retriever',
         'Labrador Retriever': 'labrador-retriever', 'Maltese': 'maltese', 'Rottweiler': 'rottweiler', 'Shih Tzu': 'shih-tzu'}


def quantiles(values):
    v = sorted(values)
    def at(p):
        i = p * (len(v) - 1); lo = int(i)
        return v[lo] + (v[min(lo + 1, len(v) - 1)] - v[lo]) * (i - lo)
    return [at(.1), at(.5), at(.9)]


def rising(rows):
    """Pool-adjacent-violators, weighted by sample: removes small dips, changes nothing that already rises."""
    out = []
    for value, n in rows:
        out.append([value, n, 1])
        while len(out) > 1 and out[-2][0] > out[-1][0]:
            b, a = out.pop(), out.pop()
            out.append([(a[0] * a[1] + b[0] * b[1]) / (a[1] + b[1]), a[1] + b[1], a[2] + b[2]])
    return [v for v, _, k in out for _ in range(k)]


def curve(bins, weeks):
    """bins: week -> values. Returns [(week, p10, p50, p90, n)]."""
    q = [quantiles(bins[w]) for w in weeks]
    n = [len(bins[w]) for w in weeks]
    cols = [rising(list(zip([r[i] for r in q], n))) for i in range(3)]
    return [(w, *(c[i] for c in cols), n[i]) for i, w in enumerate(weeks)]


def puppies():
    visits, meta, mean = collections.defaultdict(list), {}, {}
    with open(f'{D}/Final_Data_PLOS.csv') as f:
        for r in csv.DictReader(f):
            try:
                age, kg = float(r['VISIT_AGE']), float(r['WEIGHT'])
            except ValueError:
                continue
            dog = (r['BREED_ID'], r['PET_ID'])
            mean[r['BREED_ID']] = float(r['AV_BREED_WEIGHT'])
            score = r['BCS_RECORDED'] if r['BCS_RECORDED'] != 'None' else r['BCS_PREDICTED']
            m = meta.setdefault(dog, [r['GENDER'][0], False, False])
            m[1] |= score == 'Normal' and age >= 2
            m[2] |= score in ('Thin', 'Heavy')
            if 'Y' in (r['PREVENTIVE_CARE_VISIT'], r['HEALTHY_PET_DIAGNOSIS']):
                visits[dog].append((age, kg))
    bins = collections.defaultdict(lambda: collections.defaultdict(list))
    dogs = collections.Counter()
    for dog, (sex, ideal, off) in meta.items():
        adult = [kg for age, kg in visits[dog] if age >= 2]
        group = next((g for g, top in TOPS if mean[dog[0]] < top), None)
        if not ideal or off or not adult or not group:
            continue
        adult, used, seen = statistics.median(adult), False, set()
        for age, kg in visits[dog]:
            for w in DOG_WEEKS:
                half = .5 if w < 20 else 1 if w < 48 else 2
                if w not in seen and abs(age * WEEKS_PER_YEAR - w) <= half:
                    seen.add(w); bins[group, sex.lower()][w].append(kg / adult * 100); used = True
        dogs[group] += used
    return {k: curve(bins[k], DOG_WEEKS) for k in sorted(bins)}, dogs


def kittens():
    bins = collections.defaultdict(lambda: collections.defaultdict(list))
    cats = collections.defaultdict(list)
    with open(f'{D}/KGC1_dataset.csv') as f:
        for r in csv.DictReader(f):
            if r['DataSet'] == 'Modelling':
                cats[r['Cat_ID'], r['Sex'].lower()].append((float(r['Visit_Age_Yrs']) * WEEKS_PER_YEAR, float(r['Weight_kg'])))
    for (_, sex), rows in cats.items():
        for w in CAT_WEEKS:
            near = min((abs(age - w), kg) for age, kg in rows)
            if near[0] <= CAT_HALF[w]:
                bins[sex][w].append(near[1])
    return {s: curve(bins[s], CAT_WEEKS) for s in 'fm'}, len(cats)


def birth_weights():
    root = ET.parse(f'{D}/PMC7517789.xml').getroot()
    text = lambda e: re.sub(r'\s+', ' ', ''.join(e.itertext())).strip()
    for tr in next(root.iter('table-wrap')).iter('tr'):
        c = [text(x) for x in tr]
        if c and c[0] in BIRTH:
            yield BIRTH[c[0]], float(c[4].split()[0]), int(c[1])


dog, dogs = puppies()
cat, cats = kittens()
n = lambda x: f'{x:.2f}'.rstrip('0').rstrip('.')
print(f"""-- Generated by db/import/growth.py. Do not edit by hand. Safe to re-run; run after seed-research.sql, which clears breed_measure.
-- Dogs used per size group: {', '.join(f'{g} {dogs[g]:,}' for g, _ in TOPS)}. Kittens used: {cats:,}.

BEGIN;

INSERT INTO source (slug, name, url, license, citation, retrieved_at) VALUES
  ('salt-2017-data', 'Growth standard charts for monitoring bodyweight in dogs of different sizes: supporting data', 'https://doi.org/10.17638/datacat.liverpool.ac.uk/377', 'CC BY 4.0', 'Salt et al. 2017, University of Liverpool. Paper: PLoS ONE 12(9), e0182064', '2026-12-13'),
  ('salt-2022-data', 'Growth standard charts for monitoring bodyweight in domestic shorthair kittens: supporting data', 'https://doi.org/10.17638/datacat.liverpool.ac.uk/1456', 'CC BY 3.0', 'Salt et al. 2022, University of Liverpool. Paper: PLoS ONE 17(11), e0277531', '2026-12-13'),
  ('pmc13097871', 'Allometry of litter size in dog breeds', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13097871/', 'CC BY 4.0', 'Egeriis et al. 2026, Acta Veterinaria Scandinavica', '2026-12-13'),
  ('pmc7517789', 'Low and very low birth weight in puppies: definitions, risk factors and survival in a large-scale population', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7517789/', 'CC BY 4.0', 'Mugnier et al. 2020, BMC Veterinary Research', '2026-12-13'),
  ('pmc10295787', 'Relative Impact of Birth Weight and Early Growth on Neonatal Mortality in Puppies', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10295787/', 'CC BY 4.0', 'Mugnier et al. 2023, Animals', '2026-12-13')
ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, url = EXCLUDED.url, license = EXCLUDED.license, citation = EXCLUDED.citation;

INSERT INTO species (slug, common_name, plural_name, sci_name, kind) VALUES ('cat', 'Cat', 'Cats', 'Felis catus', 'cat') ON CONFLICT (slug) DO NOTHING;

ALTER TABLE growth_curve ADD COLUMN IF NOT EXISTS sample int;
ALTER TABLE breed ADD COLUMN IF NOT EXISTS growth_group text CHECK (growth_group IN ('I', 'II', 'III', 'IV', 'V'));

-- Kitten weights in kg. growth_curve holds percentages of a dog's own adult weight.
CREATE TABLE IF NOT EXISTS kitten_weight (
  sex text NOT NULL CHECK (sex IN ('m', 'f')), age_weeks int NOT NULL, kg_p10 numeric(4,2) NOT NULL, kg_p50 numeric(4,2) NOT NULL,
  kg_p90 numeric(4,2) NOT NULL, sample int NOT NULL, source_id int NOT NULL REFERENCES source(id), PRIMARY KEY (sex, age_weeks)
);
TRUNCATE growth_curve, kitten_weight;

INSERT INTO growth_curve (species_id, size_class, sex, age_weeks, pct_p10, pct_p50, pct_p90, sample, source_id)
SELECT (SELECT id FROM species WHERE slug = v.species), v.grp, v.sex, v.weeks, v.a, v.b, v.c, v.n, (SELECT id FROM source WHERE slug = v.src)
FROM (VALUES""")
rows = [f"  ('dog', '{g}', '{s}', {w}, {n(a)}, {n(b)}, {n(c)}, {k}, 'salt-2017-data')" for (g, s), cu in dog.items() for w, a, b, c, k in cu]
print(',\n'.join(rows) + "\n) AS v(species, grp, sex, weeks, a, b, c, n, src);\n")
print("INSERT INTO kitten_weight (sex, age_weeks, kg_p10, kg_p50, kg_p90, sample, source_id)\nSELECT v.*, (SELECT id FROM source WHERE slug = 'salt-2022-data') FROM (VALUES")
print(',\n'.join(f"  ('{s}', {w}, {n(a)}, {n(b)}, {n(c)}, {k})" for s in 'fm' for w, a, b, c, k in cat[s]) + "\n) AS v;\n")
print("UPDATE breed b SET growth_group = v.grp FROM (VALUES")
print(',\n'.join(f"  ('{b.rstrip('*')}', '{g}')" for g, l in GROUP.items() for b in l.split()) + "\n) AS v(slug, grp) WHERE b.slug = v.slug;\n")
m = []
for b, l in LITTERS.items():
    total = sum(k for k, _ in l)
    m += [(b, 'litter_size', sum(k * s for k, s in l) / total, 'pmc13097871'), (b, 'litter_count', total, 'pmc13097871')]
m += [(b, 'birth_low_g', g, 'pmc10295787') for b, g in LOW_BIRTH.items()]
for b, g, k in birth_weights():
    m += [(b, 'birth_g', g, 'pmc7517789'), (b, 'birth_sample', k, 'pmc7517789')]
# Table 1 of Mugnier et al. 2023, all puppies: mean weight gain since birth, in percent.
print("INSERT INTO species_trait (species_id, trait, value, source_id) SELECT (SELECT id FROM species WHERE slug = 'dog'), v.*, (SELECT id FROM source WHERE slug = 'pmc10295787')")
print("FROM (VALUES ('gain_day2_pct', 7.3), ('gain_week1_pct', 67.1), ('newborn_breeds', 24)) AS v ON CONFLICT DO NOTHING;\n")
print("DELETE FROM breed_measure WHERE metric ~ '^(litter|birth)_';\nINSERT INTO breed_measure (breed_id, metric, value, source_id)")
print("SELECT b.id, v.metric, v.value, s.id FROM (VALUES")
print(',\n'.join(f"  ('{b}', '{k}', {n(v)}, '{s}')" for b, k, v, s in m) + "\n) AS v(slug, metric, value, src) JOIN breed b ON b.slug = v.slug JOIN source s ON s.slug = v.src;\n\nCOMMIT;")
