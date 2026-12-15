# AgePaws page generator

A port of seo-infra's page model and audit to this repository. Facts and the page tree live in a local
PostgreSQL container; the site that ships is plain static HTML.

## Run

```bash
docker compose up -d     # needs AGEPAWS_DB_PASSWORD in .env
npm run build            # sync, render, audit, write
npm run check            # same, without writing files
```

First run only: apply the `db/` files in this order: `schema.sql`, `seed-architecture.sql`, `seed-small-pets.sql`, `seed-images.sql`, `seed-breeds.sql`, `seed-breed-images.sql`, `seed-research.sql`, `seed-growth.sql`, `seed-facts.sql`, `seed-retire-ages.sql`. Run the build once, then `seed-merges.sql`, then build again.

```bash
docker exec -i agepaws-db psql -v ON_ERROR_STOP=1 -U agepaws -d agepaws < db/schema.sql
```

Any audit error stops the build before a file is written.

## What it owns

- Generated pages: everything in `page` with `origin = 'generated'`. Do not edit their HTML by hand.
- Handwritten pages: only the header, the footer, the `?v=` on `styles.css` and `nav.js`, and anything between `<!-- pseo:name -->` markers. Edit the rest freely.
- `sitemap.xml`, `sitemap-*.xml`, and `redirects.json`.

## Where page content comes from

Breed and species pages carry no copy written in code. They print rows from these tables, each with a `source_id`:

- `condition_fact`, `breed_condition_ratio`, `breed_measure`, `breed_survival`, `life_table`, `species_trait`: read from open-access papers, the Dog Aging Project supplement and AnAge by `db/import/papers.py`. It checks cases ÷ sample against the printed percentage and drops a confidence interval that does not contain its value.
- `fact`: one statement per row in `db/import/facts.txt`, restated from a Wikipedia article whose revision is pinned in `facts-sources.json`. Rebuild with `python3 db/import/facts.py`.
- `growth_curve`, `kitten_weight`: medians and 10th/90th percentiles computed by `db/import/growth.py` from two University of Liverpool datasets. The same script stores litter sizes and birth weights, and the size group of each breed. Giant breeds have no group, so they get no weight page: the study found they do not share a curve.
- `image`: Wikimedia Commons photos with author, license and file page.

## Similarity rule

Two indexable pages may share at most 5% of their five-word phrases (`maxPhraseSimilarity` in `config.mjs`). `SHOW_PAIRS=1 npm run check` prints the phrases behind a failure. Noindex pages are not measured. The 99 single-age pages were removed because they could not meet this; `seed-retire-ages.sql` holds their redirects.

## Common changes

- Menus and footer: `config.mjs`. A page that is not live is left out automatically.
- Changed `assets/*.css` or `assets/*.js`: bump `assetVersion` in `config.mjs`.
- Edited a handwritten page: set its `updated_at` in `page`, which feeds the sitemap.
- Remove a generated page: delete its `page` row, add a `redirect` row, delete its folder, then build.

## IndexNow

The key file `ac4c2454a798b72da920249448bc9338.txt` at the site root proves the submissions are ours. After a deploy, run `npm run indexnow -- --changed` to submit the URLs whose sitemap `lastmod` is today, or `npm run indexnow` to submit every sitemap URL. Add `--dry-run` to list them without sending.
