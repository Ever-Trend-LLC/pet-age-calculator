-- Breeds that share one page. Toy and Miniature Poodles have the same AKC life expectancy and the same size group,
-- and no source reports them separately, so two pages would be copies of each other.
ALTER TABLE breed ADD COLUMN IF NOT EXISTS merged_into_id int REFERENCES breed(id);
UPDATE breed SET merged_into_id = (SELECT id FROM breed WHERE slug = 'poodle-miniature') WHERE slug = 'poodle-toy';
INSERT INTO redirect (from_path, to_path, note) VALUES
  ('/dog-age/poodle-toy/', '/dog-age/poodle-miniature/', 'Same scale, lifespan and sources as the miniature')
ON CONFLICT (from_path) DO UPDATE SET to_path = EXCLUDED.to_path, note = EXCLUDED.note;
DELETE FROM page WHERE path = '/dog-age/poodle-toy/';
