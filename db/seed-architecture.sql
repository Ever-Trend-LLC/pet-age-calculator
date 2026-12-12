-- Page tree: the 16 existing URLs plus the planned pillars and hubs.
-- Breed and species pages are inserted by the generator from pseo_pattern once the fact tables are filled.
-- Safe to re-run.

BEGIN;

INSERT INTO cluster (slug, name, nav_group, rollout_order) VALUES
  ('site',       'Site',                 'site',       0),
  ('small-pets', 'Small pet age',        'small-pets', 1),
  ('dog-growth', 'Puppy weight',         'dogs',       2),
  ('cat-growth', 'Kitten weight',        'cats',       2),
  ('dog-age',    'Dog age',              'dogs',       3),
  ('cat-age',    'Cat age',              'cats',       5),
  ('guides',     'Guides',               'guides',     6)
ON CONFLICT (slug) DO NOTHING;

CREATE TEMP TABLE seed (
  path text, parent text, cluster text, archetype text, role text,
  kw text, nav text, origin text, status text
) ON COMMIT DROP;

INSERT INTO seed VALUES
  -- home and site-wide hubs
  ('/',                              NULL,  'site',       'home',  'home',    'pet age calculator',                'Home',                       'handwritten', 'live'),
  ('/tools/',                        '/',   'site',       'hub',   'hub',     'pet calculators',                   'All calculators',            'handwritten', 'live'),
  ('/blog/',                         '/',   'guides',     'hub',   'hub',     'pet age guides',                    'Guides',                     'handwritten', 'live'),

  -- dog age cluster
  ('/dog-age-calculator/',           '/',                              'dog-age', 'tool',  'pillar',  'dog age calculator',            'Dog age calculator',      'handwritten', 'live'),
  ('/dog-years-to-human-years/',     '/dog-age-calculator/',           'dog-age', 'tool',  'support', 'dog years to human years',      'Dog years chart',         'handwritten', 'live'),
  ('/puppy-age-calculator/',         '/dog-age-calculator/',           'dog-age', 'tool',  'support', 'puppy age calculator',          'Puppy age calculator',    'handwritten', 'live'),
  ('/dog-age-calculator-by-breed/',  '/dog-age-calculator/',           'dog-age', 'hub',   'hub',     'dog age calculator by breed',   'Dog age by breed',        'handwritten', 'live'),
  ('/blog/how-long-do-dogs-live/',   '/blog/',                         'dog-age', 'guide', 'support', 'how long do dogs live',         'Dog lifespan',            'handwritten', 'live'),
  ('/blog/senior-dog-care/',         '/blog/',                         'dog-age', 'guide', 'support', 'senior dog care',               'Senior dog care',         'handwritten', 'live'),
  ('/blog/how-to-tell-how-old-a-dog-is/', '/blog/',                    'dog-age', 'guide', 'support', 'how to tell how old a dog is',  'How to tell a dog''s age','handwritten', 'live'),

  -- puppy weight cluster (pillar doubles as the breed hub)
  ('/puppy-weight-calculator/',      '/',   'dog-growth', 'tool',  'pillar',  'puppy weight calculator',           'Puppy weight calculator',    'handwritten', 'live'),

  -- cat age cluster
  ('/cat-age-calculator/',           '/',                      'cat-age', 'tool',  'pillar',  'cat age calculator',            'Cat age calculator',      'handwritten', 'live'),
  ('/cat-years-to-human-years/',     '/cat-age-calculator/',   'cat-age', 'tool',  'support', 'cat years to human years',      'Cat years chart',         'handwritten', 'live'),
  ('/kitten-age-calculator/',        '/cat-age-calculator/',   'cat-age', 'tool',  'support', 'kitten age calculator',         'Kitten age calculator',   'handwritten', 'live'),
  ('/blog/cat-lifespan/',            '/blog/',                 'cat-age', 'guide', 'support', 'cat lifespan',                  'Cat lifespan',            'handwritten', 'live'),
  ('/blog/senior-cat-care/',         '/blog/',                 'cat-age', 'guide', 'support', 'senior cat care',               'Senior cat care',         'handwritten', 'live'),

  -- kitten weight cluster
  ('/kitten-weight-calculator/',     '/',   'cat-growth', 'tool',  'pillar',  'kitten weight calculator',          'Kitten weight calculator',   'generated',   'planned'),

  -- small pets cluster
  ('/small-pet-age-calculator/',     '/',   'small-pets', 'hub',   'pillar',  'small pet age calculator',          'Small pet age calculators',  'generated',   'planned'),

  -- trust pages (footer)
  ('/methodology/',                  '/',   'site',       'page',  'utility', NULL,                                'Methodology and sources',    'generated',   'planned'),
  ('/about/',                        '/',   'site',       'page',  'utility', NULL,                                'About',                      'generated',   'planned'),
  ('/privacy/',                      '/',   'site',       'page',  'utility', NULL,                                'Privacy',                    'generated',   'planned'),
  ('/terms/',                        '/',   'site',       'page',  'utility', NULL,                                'Terms',                      'generated',   'planned');

INSERT INTO page (path, archetype, role, cluster_id, primary_keyword, nav_label, origin, status, indexable)
SELECT s.path, s.archetype, s.role, c.id, s.kw, s.nav, s.origin, s.status, s.status = 'live'
FROM seed s JOIN cluster c ON c.slug = s.cluster
ON CONFLICT (path) DO NOTHING;

UPDATE page p SET parent_id = parent.id
FROM seed s JOIN page parent ON parent.path = s.parent
WHERE p.path = s.path AND p.parent_id IS DISTINCT FROM parent.id;

INSERT INTO pseo_pattern (cluster_id, role, parent_path, path_pattern, keyword_pattern, title_pattern, default_index)
SELECT c.id, v.role, v.parent_path, v.path_pattern, v.keyword_pattern, v.title_pattern, v.default_index
FROM (VALUES
  ('small-pets',  'sub',  '/small-pet-age-calculator/',     '/{species}-age-calculator/',            '{species} age calculator',                        '{Species} Age Calculator: {Species} Years to Human Years', true),
  ('small-pets',  'leaf', '/{species}-age-calculator/',     '/{species}-age-calculator/{n}-years/',  '{n} year old {species} in human years',           'How Old Is a {n}-Year-Old {Species} in Human Years?',      false),
  ('dog-growth',  'sub',  '/puppy-weight-calculator/',      '/puppy-weight/{breed}/',                '{breed} puppy weight chart',                      '{Breed} Puppy Weight Chart by Age',                        true),
  ('dog-growth',  'leaf', '/puppy-weight/{breed}/',         '/puppy-weight/{breed}/{n}-weeks/',      '{n} week old {breed} weight',                     '{n}-Week-Old {Breed} Weight: Typical Range',               false),
  ('cat-growth',  'sub',  '/kitten-weight-calculator/',     '/kitten-weight/{breed}/',               '{breed} kitten weight chart',                     '{Breed} Kitten Weight Chart by Age',                       true),
  ('cat-growth',  'leaf', '/kitten-weight/{breed}/',        '/kitten-weight/{breed}/{n}-months/',    '{n} month old {breed} weight',                    '{n}-Month-Old {Breed} Weight: Typical Range',              false),
  ('dog-age',     'sub',  '/dog-age-calculator-by-breed/',  '/dog-age/{breed}/',                     '{breed} age in human years',                      '{Breed} Age in Human Years: Chart and Calculator',         true),
  ('dog-age',     'leaf', '/dog-age/{breed}/',              '/dog-age/{breed}/{n}-years/',           '{n} year old {breed} in human years',             'How Old Is a {n}-Year-Old {Breed} in Human Years?',        false)
) AS v(cluster, role, parent_path, path_pattern, keyword_pattern, title_pattern, default_index)
JOIN cluster c ON c.slug = v.cluster
ON CONFLICT (cluster_id, role) DO NOTHING;

INSERT INTO redirect (from_path, to_path, note) VALUES
  ('/tools/dog-age-calculator/',        '/dog-age-calculator/',          'currently a meta-refresh page; make it a real 301'),
  ('/tools/cat-age-calculator/',        '/cat-age-calculator/',          'currently a meta-refresh page; make it a real 301'),
  ('/tools/dog-years-to-human-years/',  '/dog-years-to-human-years/',    'currently a meta-refresh page; make it a real 301'),
  ('/tools/cat-years-to-human-years/',  '/cat-years-to-human-years/',    'currently a meta-refresh page; make it a real 301'),
  ('/dog-age/',                         '/dog-age-calculator-by-breed/', 'directory URL of the breed pages'),
  ('/puppy-weight/',                    '/puppy-weight-calculator/',     'directory URL of the breed pages'),
  ('/kitten-weight/',                   '/kitten-weight-calculator/',    'directory URL of the breed pages')
ON CONFLICT (from_path) DO NOTHING;

COMMIT;
