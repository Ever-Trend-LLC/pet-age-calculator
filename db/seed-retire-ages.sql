-- The single-age pages ("2-year-old hamster") differed only in their numbers, so they were removed.
-- Each old path redirects to its species page, whose chart has the same ages. Safe to re-run.
BEGIN;
INSERT INTO redirect (from_path, to_path, note)
SELECT format('/%s-age-calculator/%s-years/', s.slug, n), format('/%s-age-calculator/', s.slug), 'Single-age page merged into the species chart'
FROM species s, unnest(s.leaf_ages) AS n
WHERE s.kind = 'small-pet'
ON CONFLICT (from_path) DO UPDATE SET to_path = EXCLUDED.to_path, note = EXCLUDED.note;
DELETE FROM page WHERE role = 'leaf' AND origin = 'generated' AND species_id IS NOT NULL;
DELETE FROM pseo_pattern p USING cluster c WHERE c.id = p.cluster_id AND c.slug = 'small-pets' AND p.role = 'leaf';
COMMIT;
