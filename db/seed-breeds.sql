-- Dog breeds. Weight and life expectancy: each breed's AKC page, read 2026-12-12. (The AKC summary chart was
-- not used: it has typos such as Beagle "15-13" and Boxer "15-80".) Cane Corso is absent because AKC gives no weight.
-- lifespan_median_y: McMillan et al. 2024, from the article text; the full breed table is in Supplementary Table 3, not yet loaded.
-- The Dachshund median is for the miniature variety.
-- size_class follows the site's bands (20 / 50 / 90 lb) applied to the middle of the AKC range. Safe to re-run.

BEGIN;

ALTER TABLE breed
  ADD COLUMN IF NOT EXISTS plural_name text,
  ADD COLUMN IF NOT EXISTS weight_note text,
  ADD COLUMN IF NOT EXISTS lifespan_min_y numeric(4,1),
  ADD COLUMN IF NOT EXISTS lifespan_max_y numeric(4,1),
  ADD COLUMN IF NOT EXISTS median_source_id int REFERENCES source(id),
  ADD COLUMN IF NOT EXISTS sort_order int;

INSERT INTO source (slug, name, url, license, citation, retrieved_at) VALUES
  ('akc-breeds', 'American Kennel Club: Dog Breeds', 'https://www.akc.org/dog-breeds/', 'Facts only', 'Weight and life expectancy from each breed page', '2026-12-12'),
  ('mcmillan-2024', 'McMillan et al. 2024: Longevity of companion dog breeds', 'https://doi.org/10.1038/s41598-023-50458-w', 'CC BY 4.0', 'Scientific Reports 14, 531. Median survival of UK dogs', '2026-12-12')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO species (slug, common_name, plural_name, sci_name, kind) VALUES ('dog', 'Dog', 'Dogs', 'Canis lupus familiaris', 'dog')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO breed (species_id, slug, name, plural_name, size_class, adult_kg_m_min, adult_kg_m_max, adult_kg_f_min, adult_kg_f_max,
  weight_note, lifespan_min_y, lifespan_max_y, lifespan_median_y, sort_order, weight_source_id, lifespan_source_id, median_source_id)
SELECT (SELECT id FROM species WHERE slug = 'dog'), v.*, akc.id, akc.id, CASE WHEN v.med IS NOT NULL THEN mc.id END
FROM (VALUES
  ('labrador-retriever', 'Labrador Retriever', 'Labrador Retrievers', 'large', 29.48, 36.29, 24.95, 31.75, '65–80 lb for males, 55–70 lb for females', 11, 13, 13.1, 1),
  ('golden-retriever', 'Golden Retriever', 'Golden Retrievers', 'large', 29.48, 34.02, 24.95, 29.48, '65–75 lb for males, 55–65 lb for females', 10, 12, NULL::numeric, 2),
  ('german-shepherd-dog', 'German Shepherd Dog', 'German Shepherd Dogs', 'large', 29.48, 40.82, 22.68, 31.75, '65–90 lb for males, 50–70 lb for females', 12, 14, NULL::numeric, 3),
  ('french-bulldog', 'French Bulldog', 'French Bulldogs', 'medium', NULL, 12.70, NULL, 12.70, 'under 28 lb', 10, 12, 9.8, 4),
  ('bulldog', 'Bulldog', 'Bulldogs', 'medium', 22.68, 22.68, 18.14, 18.14, 'about 50 lb for males, 40 lb for females', 8, 10, 9.8, 5),
  ('poodle-standard', 'Standard Poodle', 'Standard Poodles', 'large', 27.22, 31.75, 18.14, 22.68, '60–70 lb for males, 40–50 lb for females', 10, 18, NULL::numeric, 6),
  ('poodle-miniature', 'Miniature Poodle', 'Miniature Poodles', 'small', 4.54, 6.80, 4.54, 6.80, '10–15 lb', 10, 18, NULL::numeric, 7),
  ('poodle-toy', 'Toy Poodle', 'Toy Poodles', 'small', 1.81, 2.72, 1.81, 2.72, '4–6 lb', 10, 18, NULL::numeric, 8),
  ('beagle', 'Beagle', 'Beagles', 'medium', NULL, 13.61, NULL, 13.61, 'under 20 lb for the 13-inch variety, 20–30 lb for the 15-inch', 10, 15, NULL::numeric, 9),
  ('rottweiler', 'Rottweiler', 'Rottweilers', 'giant', 43.09, 61.23, 36.29, 45.36, '95–135 lb for males, 80–100 lb for females', 9, 10, NULL::numeric, 10),
  ('dachshund', 'Dachshund', 'Dachshunds', 'small', 7.26, 14.51, 7.26, 14.51, '16–32 lb for standards, 11 lb and under for miniatures', 12, 16, 14.0, 11),
  ('german-shorthaired-pointer', 'German Shorthaired Pointer', 'German Shorthaired Pointers', 'large', 24.95, 31.75, 20.41, 27.22, '55–70 lb for males, 45–60 lb for females', 10, 12, NULL::numeric, 12),
  ('pembroke-welsh-corgi', 'Pembroke Welsh Corgi', 'Pembroke Welsh Corgis', 'medium', NULL, 13.61, NULL, 12.70, 'up to 30 lb for males, 28 lb for females', 12, 13, NULL::numeric, 13),
  ('australian-shepherd', 'Australian Shepherd', 'Australian Shepherds', 'large', 22.68, 29.48, 18.14, 24.95, '50–65 lb for males, 40–55 lb for females', 12, 15, NULL::numeric, 14),
  ('yorkshire-terrier', 'Yorkshire Terrier', 'Yorkshire Terriers', 'small', NULL, 3.18, NULL, 3.18, 'about 7 lb', 11, 15, NULL::numeric, 15),
  ('boxer', 'Boxer', 'Boxers', 'large', 29.48, 36.29, 22.68, 29.48, '65–80 lb for males, with females about 15 lb lighter', 10, 12, NULL::numeric, 16),
  ('cavalier-king-charles-spaniel', 'Cavalier King Charles Spaniel', 'Cavalier King Charles Spaniels', 'small', 5.90, 8.16, 5.90, 8.16, '13–18 lb', 12, 15, NULL::numeric, 17),
  ('doberman-pinscher', 'Doberman Pinscher', 'Doberman Pinschers', 'large', 34.02, 45.36, 27.22, 40.82, '75–100 lb for males, 60–90 lb for females', 10, 12, NULL::numeric, 18),
  ('great-dane', 'Great Dane', 'Great Danes', 'giant', 63.50, 79.38, 49.90, 63.50, '140–175 lb for males, 110–140 lb for females', 7, 10, NULL::numeric, 19),
  ('miniature-schnauzer', 'Miniature Schnauzer', 'Miniature Schnauzers', 'small', 4.99, 9.07, 4.99, 9.07, '11–20 lb', 12, 15, NULL::numeric, 20),
  ('siberian-husky', 'Siberian Husky', 'Siberian Huskies', 'medium', 20.41, 27.22, 15.88, 22.68, '45–60 lb for males, 35–50 lb for females', 12, 14, NULL::numeric, 21),
  ('shih-tzu', 'Shih Tzu', 'Shih Tzus', 'small', 4.08, 7.26, 4.08, 7.26, '9–16 lb', 10, 18, NULL::numeric, 22),
  ('boston-terrier', 'Boston Terrier', 'Boston Terriers', 'small', 5.44, 11.34, 5.44, 11.34, '12–25 lb', 11, 13, NULL::numeric, 23),
  ('pomeranian', 'Pomeranian', 'Pomeranians', 'small', 1.36, 3.18, 1.36, 3.18, '3–7 lb', 12, 16, NULL::numeric, 24),
  ('chihuahua', 'Chihuahua', 'Chihuahuas', 'small', NULL, 2.72, NULL, 2.72, 'no more than 6 lb', 14, 16, NULL::numeric, 25),
  ('border-collie', 'Border Collie', 'Border Collies', 'medium', 13.61, 24.95, 13.61, 24.95, '30–55 lb', 12, 15, 13.1, 26),
  ('bernese-mountain-dog', 'Bernese Mountain Dog', 'Bernese Mountain Dogs', 'giant', 36.29, 52.16, 31.75, 43.09, '80–115 lb for males, 70–95 lb for females', 7, 10, NULL::numeric, 27),
  ('pug', 'Pug', 'Pugs', 'small', 6.35, 8.16, 6.35, 8.16, '14–18 lb', 13, 15, 11.6, 28),
  ('maltese', 'Maltese', 'Maltese', 'small', NULL, 3.18, NULL, 3.18, 'under 7 lb', 12, 15, NULL::numeric, 29),
  ('cocker-spaniel', 'Cocker Spaniel', 'Cocker Spaniels', 'medium', 11.34, 13.61, 9.07, 11.34, '25–30 lb for males, 20–25 lb for females', 10, 14, NULL::numeric, 30),
  ('mastiff', 'Mastiff', 'Mastiffs', 'giant', 72.57, 104.33, 54.43, 77.11, '160–230 lb for males, 120–170 lb for females', 6, 10, 9.0, 31)
) AS v(slug, name, plural_name, size_class, m_min, m_max, f_min, f_max, weight_note, life_min, life_max, med, sort_order),
  (SELECT id FROM source WHERE slug = 'akc-breeds') akc, (SELECT id FROM source WHERE slug = 'mcmillan-2024') mc
ON CONFLICT (species_id, slug) DO UPDATE SET name = EXCLUDED.name, plural_name = EXCLUDED.plural_name, size_class = EXCLUDED.size_class,
  adult_kg_m_min = EXCLUDED.adult_kg_m_min, adult_kg_m_max = EXCLUDED.adult_kg_m_max, adult_kg_f_min = EXCLUDED.adult_kg_f_min, adult_kg_f_max = EXCLUDED.adult_kg_f_max,
  weight_note = EXCLUDED.weight_note, lifespan_min_y = EXCLUDED.lifespan_min_y, lifespan_max_y = EXCLUDED.lifespan_max_y,
  lifespan_median_y = EXCLUDED.lifespan_median_y, sort_order = EXCLUDED.sort_order, median_source_id = EXCLUDED.median_source_id;

COMMIT;
