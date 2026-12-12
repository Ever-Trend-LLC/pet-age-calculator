-- AgePaws pSEO database (local only; production stays static HTML).
-- Mirrors seo-infra's model: every URL is one row in `page`, with archetype, parent, and one primary keyword.
-- Apply: docker exec -i agepaws-db psql -U agepaws -d agepaws < db/schema.sql

BEGIN;

-- ---------------------------------------------------------------- facts

CREATE TABLE IF NOT EXISTS source (
  id           serial PRIMARY KEY,
  slug         text NOT NULL UNIQUE,
  name         text NOT NULL,
  url          text NOT NULL,
  license      text NOT NULL,
  citation     text,
  retrieved_at date
);

CREATE TABLE IF NOT EXISTS species (
  id              serial PRIMARY KEY,
  slug            text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  common_name     text NOT NULL,
  plural_name     text NOT NULL,
  sci_name        text,
  kind            text NOT NULL CHECK (kind IN ('dog', 'cat', 'small-pet')),
  lifespan_min_y  numeric(5,2),
  lifespan_max_y  numeric(5,2),
  maturity_months numeric(6,2),
  source_id       int REFERENCES source(id)
);

CREATE TABLE IF NOT EXISTS breed (
  id               serial PRIMARY KEY,
  species_id       int NOT NULL REFERENCES species(id),
  slug             text NOT NULL CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name             text NOT NULL,
  size_class       text CHECK (size_class IN ('toy', 'small', 'medium', 'large', 'giant')),
  adult_kg_m_min   numeric(5,2),
  adult_kg_m_max   numeric(5,2),
  adult_kg_f_min   numeric(5,2),
  adult_kg_f_max   numeric(5,2),
  lifespan_median_y numeric(4,2),
  popularity_rank  int,
  weight_source_id   int REFERENCES source(id),
  lifespan_source_id int REFERENCES source(id),
  UNIQUE (species_id, slug)
);

-- Share of adult weight reached at each age, per adult-size class (Waltham-style centiles).
CREATE TABLE IF NOT EXISTS growth_curve (
  species_id  int NOT NULL REFERENCES species(id),
  size_class  text NOT NULL,
  sex         text NOT NULL CHECK (sex IN ('m', 'f')),
  age_weeks   int  NOT NULL CHECK (age_weeks > 0),
  pct_p10     numeric(5,2) NOT NULL,
  pct_p50     numeric(5,2) NOT NULL,
  pct_p90     numeric(5,2) NOT NULL,
  source_id   int NOT NULL REFERENCES source(id),
  PRIMARY KEY (species_id, size_class, sex, age_weeks)
);

-- Pet age → human age. size_class is '' for species with one curve.
CREATE TABLE IF NOT EXISTS age_map (
  species_id  int NOT NULL REFERENCES species(id),
  size_class  text NOT NULL DEFAULT '',
  pet_age_y   numeric(5,2) NOT NULL,
  human_age_y numeric(5,1) NOT NULL,
  life_stage  text NOT NULL,
  method      text NOT NULL,           -- shown on the page: how the number was derived
  source_id   int NOT NULL REFERENCES source(id),
  PRIMARY KEY (species_id, size_class, pet_age_y)
);

-- Daily energy multipliers on RER = 70 × kg^0.75, by growth phase.
CREATE TABLE IF NOT EXISTS feeding_rule (
  species_id     int NOT NULL REFERENCES species(id),
  age_weeks_from int NOT NULL,
  age_weeks_to   int NOT NULL,
  rer_multiplier numeric(4,2) NOT NULL,
  meals_per_day  int NOT NULL,
  source_id      int NOT NULL REFERENCES source(id),
  PRIMARY KEY (species_id, age_weeks_from)
);

CREATE TABLE IF NOT EXISTS image (
  id          serial PRIMARY KEY,
  species_id  int REFERENCES species(id),
  breed_id    int REFERENCES breed(id),
  file_path   text NOT NULL UNIQUE,     -- self-hosted WebP under /assets/images/
  origin_url  text NOT NULL,            -- Commons / iNaturalist file page
  author      text NOT NULL,
  license     text NOT NULL CHECK (license IN ('CC0', 'PD', 'CC BY 2.0', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0')),
  alt         text NOT NULL,
  width       int,
  height      int,
  CHECK (species_id IS NOT NULL OR breed_id IS NOT NULL)
);

-- ---------------------------------------------------------------- site architecture

CREATE TABLE IF NOT EXISTS cluster (
  id     serial PRIMARY KEY,
  slug   text NOT NULL UNIQUE,
  name   text NOT NULL,
  nav_group text NOT NULL CHECK (nav_group IN ('dogs', 'cats', 'small-pets', 'guides', 'site')),
  rollout_order int NOT NULL
);

-- One row per URL. archetype follows seo-infra (home / hub / tool / guide / page) plus pseo.
-- role is the place in the topic cluster.
CREATE TABLE IF NOT EXISTS page (
  id              serial PRIMARY KEY,
  path            text NOT NULL UNIQUE CHECK (path ~ '^/([a-z0-9-]+/)*$'),
  archetype       text NOT NULL CHECK (archetype IN ('home', 'hub', 'tool', 'guide', 'page', 'pseo')),
  role            text NOT NULL CHECK (role IN ('home', 'pillar', 'hub', 'sub', 'leaf', 'support', 'utility')),
  cluster_id      int REFERENCES cluster(id),
  parent_id       int REFERENCES page(id),
  primary_keyword text UNIQUE,          -- one keyword, one page: the cannibalization guard
  title           text,
  h1              text,
  description     text,
  nav_label       text NOT NULL,
  species_id      int REFERENCES species(id),
  breed_id        int REFERENCES breed(id),
  param_kind      text CHECK (param_kind IN ('years', 'months', 'weeks')),
  param_value     numeric(5,1),
  origin          text NOT NULL CHECK (origin IN ('handwritten', 'generated')),
  status          text NOT NULL CHECK (status IN ('planned', 'draft', 'live', 'deprecated')),
  indexable       boolean NOT NULL DEFAULT false,
  data_complete   boolean NOT NULL DEFAULT false,
  updated_at      date,
  CHECK (role IN ('home', 'utility') OR primary_keyword IS NOT NULL),
  CHECK (NOT indexable OR status = 'live')
);
CREATE INDEX IF NOT EXISTS page_parent_idx ON page(parent_id);
CREATE INDEX IF NOT EXISTS page_cluster_idx ON page(cluster_id, role);

-- URL / keyword / title templates for generated pages. {breed} {species} {n} are filled by the generator.
CREATE TABLE IF NOT EXISTS pseo_pattern (
  cluster_id      int NOT NULL REFERENCES cluster(id),
  role            text NOT NULL CHECK (role IN ('sub', 'leaf')),
  parent_path     text NOT NULL,        -- hub/pillar for subs; the sub's own pattern for leaves
  path_pattern    text NOT NULL,
  keyword_pattern text NOT NULL,
  title_pattern   text NOT NULL,
  default_index   boolean NOT NULL,     -- leaves start noindex, as in seo-infra's calculator preset
  PRIMARY KEY (cluster_id, role)
);

CREATE TABLE IF NOT EXISTS redirect (
  from_path text PRIMARY KEY,
  to_path   text NOT NULL,
  code      int NOT NULL DEFAULT 301 CHECK (code IN (301, 308)),
  note      text
);

-- Click depth from home through parent links; seo-infra's audit caps this at 3.
CREATE OR REPLACE VIEW page_tree AS
WITH RECURSIVE t AS (
  SELECT id, path, role, archetype, nav_label, 0 AS depth, path::text AS trail FROM page WHERE role = 'home'
  UNION ALL
  SELECT p.id, p.path, p.role, p.archetype, p.nav_label, t.depth + 1, t.trail || ' > ' || p.path
  FROM page p JOIN t ON p.parent_id = t.id
)
SELECT * FROM t;

COMMIT;
