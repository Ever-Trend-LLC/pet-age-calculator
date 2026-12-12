-- Facts for the small-pets cluster. Safe to re-run; re-running updates the numbers.
-- A species is listed only when it has BOTH a closed typical-lifespan range and a maturity age from a source below.
-- Left out for now: ferret and hedgehog (no lifespan in these sources), leopard gecko ("20+ years") and
-- cockatiel ("up to 20 years"), whose ranges are open-ended.

BEGIN;

ALTER TABLE species ADD COLUMN IF NOT EXISTS group_name text;
ALTER TABLE species ADD COLUMN IF NOT EXISTS record_max_y numeric(5,1);
ALTER TABLE species ADD COLUMN IF NOT EXISTS maturity_note text;
ALTER TABLE species ADD COLUMN IF NOT EXISTS lifespan_note text;
ALTER TABLE species ADD COLUMN IF NOT EXISTS maturity_source_id int REFERENCES source(id);
ALTER TABLE species ADD COLUMN IF NOT EXISTS record_source_id int REFERENCES source(id);
ALTER TABLE species ADD COLUMN IF NOT EXISTS leaf_ages int[];
ALTER TABLE species ADD COLUMN IF NOT EXISTS sort_order int;
ALTER TABLE page ADD COLUMN IF NOT EXISTS content_hash text;

INSERT INTO source (slug, name, url, license, citation, retrieved_at) VALUES
  ('anage', 'AnAge: The Animal Ageing and Longevity Database', 'https://genomics.senescence.info/species/', 'CC BY 3.0',
   'Human Ageing Genomic Resources, AnAge dataset released July 2023', '2026-12-12'),
  ('merck-rodents', 'Merck Veterinary Manual: Biological Data of Pet Rodents', 'https://www.merckvetmanual.com/multimedia/table/biological-data-of-pet-rodents', 'Facts cited, text not reused', NULL, '2026-12-12'),
  ('merck-lab', 'Merck Veterinary Manual: Select Physiological Data for Laboratory Animals', 'https://www.merckvetmanual.com/multimedia/table/select-physiological-data-for-laboratory-animals', 'Facts cited, text not reused', NULL, '2026-12-12'),
  ('merck-gliders', 'Merck Veterinary Manual: Description and Physical Characteristics of Sugar Gliders', 'https://www.merckvetmanual.com/all-other-pets/sugar-gliders/description-and-physical-characteristics-of-sugar-gliders', 'Facts cited, text not reused', NULL, '2026-12-12'),
  ('merck-reptiles', 'Merck Veterinary Manual: Average Life Span of Reptiles in Captivity', 'https://www.merckvetmanual.com/multimedia/table/average-life-span-of-reptiles-in-captivity', 'Facts cited, text not reused', NULL, '2026-12-12'),
  ('merck-birds', 'Merck Veterinary Manual: Popular Pet Birds', 'https://www.merckvetmanual.com/multimedia/table/popular-pet-birds', 'Facts cited, text not reused', NULL, '2026-12-12'),
  ('agepaws-model', 'AgePaws small-pet age model', 'https://agepaws.com/methodology/', 'AgePaws', 'Three-anchor linear model, see methodology page', '2026-12-12')
ON CONFLICT (slug) DO NOTHING;

-- maturity_months is the midpoint of the published range (weeks × 12 / 52.18, days / 30.44).
INSERT INTO species (slug, common_name, plural_name, sci_name, kind, group_name, sort_order,
                     lifespan_min_y, lifespan_max_y, maturity_months, record_max_y,
                     maturity_note, lifespan_note, source_id, maturity_source_id, record_source_id, leaf_ages)
SELECT v.slug, v.cname, v.plural, v.sci, 'small-pet', v.grp, v.ord, v.lmin, v.lmax, v.mat, v.rec, v.mnote, v.lnote, ls.id, ms.id, an.id, v.ages
FROM (VALUES
  ('hamster',        'Hamster',        'Hamsters',        'Mesocricetus auratus',     'Small mammals', 1,  1.0,  2.0,  1.26,  3.9,   '4–7 weeks',    '1–2 years',   'merck-rodents',  'merck-rodents', ARRAY[1,2,3]),
  ('guinea-pig',     'Guinea Pig',     'Guinea Pigs',     'Cavia porcellus',          'Small mammals', 2,  4.0,  8.0,  2.53,  12.0,  '10–12 weeks',  '4–8 years',   'merck-rodents',  'merck-rodents', ARRAY[1,2,3,4,5,6,7,8]),
  ('rabbit',         'Rabbit',         'Rabbits',         'Oryctolagus cuniculus',    'Small mammals', 3,  5.0,  7.0,  5.50,  13.0,  '5–6 months',   '5–7 years',   'merck-lab',      'merck-lab',     ARRAY[1,2,3,4,5,6,7,8,9,10]),
  ('gerbil',         'Gerbil',         'Gerbils',         'Meriones unguiculatus',    'Small mammals', 4,  2.5,  4.0,  2.41,  6.3,   '9–12 weeks',   '2.5–4 years', 'merck-rodents',  'merck-rodents', ARRAY[1,2,3,4]),
  ('chinchilla',     'Chinchilla',     'Chinchillas',     'Chinchilla lanigera',      'Small mammals', 5,  4.0,  15.0, 7.82,  17.2,  '32–36 weeks',  '4–15 years',  'merck-rodents',  'merck-rodents', ARRAY[1,2,3,5,8,10,12,15]),
  ('rat',            'Rat',            'Rats',            'Rattus norvegicus',        'Small mammals', 6,  2.0,  3.0,  1.61,  3.8,   '6–8 weeks',    '2–3 years',   'merck-rodents',  'merck-rodents', ARRAY[1,2,3]),
  ('mouse',          'Mouse',          'Mice',            'Mus musculus',             'Small mammals', 7,  1.0,  2.0,  1.61,  4.0,   '6–8 weeks',    '1–2 years',   'merck-rodents',  'merck-rodents', ARRAY[1,2,3]),
  ('degu',           'Degu',           'Degus',           'Octodon degus',            'Small mammals', 8,  5.0,  8.0,  4.60,  14.0,  '16–24 weeks',  '5–8 years',   'merck-rodents',  'merck-rodents', ARRAY[1,2,3,5,6,8]),
  ('sugar-glider',   'Sugar Glider',   'Sugar Gliders',   'Petaurus breviceps',       'Small mammals', 9,  9.0,  12.0, 11.50, 17.8,  '8–15 months',  '9–12 years',  'merck-gliders',  'merck-gliders', ARRAY[1,2,3,5,8,10,12]),
  ('bearded-dragon', 'Bearded Dragon', 'Bearded Dragons', 'Pogona vitticeps',         'Reptiles',      10, 5.0,  10.0, 18.00, 12.0,  'about 18 months', '5–10 years', 'merck-reptiles', 'anage',        ARRAY[1,2,3,4,5,6,7,8,9,10]),
  ('corn-snake',     'Corn Snake',     'Corn Snakes',     'Pantherophis guttatus',    'Reptiles',      11, 10.0, 15.0, 19.71, 32.3,  'about 20 months', '10–15 years', 'merck-reptiles', 'anage',       ARRAY[1,2,3,5,8,10,15]),
  ('ball-python',    'Ball Python',    'Ball Pythons',    'Python regius',            'Reptiles',      12, 15.0, 20.0, 59.95, 47.5,  'about 5 years', '15–20 years', 'merck-reptiles', 'anage',         ARRAY[1,2,3,5,10,15,20]),
  ('iguana',         'Iguana',         'Iguanas',         'Iguana iguana',            'Reptiles',      13, 5.0,  15.0, 53.88, 19.8,  'about 4.5 years', '5–15 years', 'merck-reptiles', 'anage',        ARRAY[1,2,3,5,8,10,15]),
  ('box-turtle',     'Box Turtle',     'Box Turtles',     'Terrapene carolina',       'Reptiles',      14, 25.0, 50.0, 71.94, 138.0, 'about 6 years', '25–50 years', 'merck-reptiles', 'anage',         ARRAY[5,10,20,30,40,50]),
  ('budgie',         'Budgie',         'Budgies',         'Melopsittacus undulatus',  'Birds',         15, 5.0,  10.0, 5.91,  21.0,  'about 6 months', '5–10 years', 'merck-birds',    'anage',         ARRAY[1,2,3,4,5,6,7,8,9,10])
) AS v(slug, cname, plural, sci, grp, ord, lmin, lmax, mat, rec, mnote, lnote, lsrc, msrc, ages)
JOIN source ls ON ls.slug = v.lsrc
JOIN source ms ON ms.slug = v.msrc
JOIN source an ON an.slug = 'anage'
ON CONFLICT (slug) DO UPDATE SET
  common_name = EXCLUDED.common_name, plural_name = EXCLUDED.plural_name, sci_name = EXCLUDED.sci_name,
  group_name = EXCLUDED.group_name, sort_order = EXCLUDED.sort_order,
  lifespan_min_y = EXCLUDED.lifespan_min_y, lifespan_max_y = EXCLUDED.lifespan_max_y,
  maturity_months = EXCLUDED.maturity_months, record_max_y = EXCLUDED.record_max_y,
  maturity_note = EXCLUDED.maturity_note, lifespan_note = EXCLUDED.lifespan_note,
  source_id = EXCLUDED.source_id, maturity_source_id = EXCLUDED.maturity_source_id,
  record_source_id = EXCLUDED.record_source_id, leaf_ages = EXCLUDED.leaf_ages;

-- Last-modified dates carried over from the hand-kept sitemap.xml.
UPDATE page SET updated_at = '2026-11-15' WHERE origin = 'handwritten' AND updated_at IS NULL
  AND path IN ('/', '/dog-age-calculator/', '/cat-age-calculator/', '/kitten-age-calculator/', '/dog-years-to-human-years/',
               '/cat-years-to-human-years/', '/tools/', '/blog/', '/blog/senior-dog-care/', '/blog/senior-cat-care/');
UPDATE page SET updated_at = '2026-11-30' WHERE origin = 'handwritten' AND updated_at IS NULL
  AND path IN ('/blog/cat-lifespan/', '/blog/how-long-do-dogs-live/', '/puppy-age-calculator/');

COMMIT;
