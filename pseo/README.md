# AgePaws page generator

A port of seo-infra's page model and audit to this repository. Facts and the page tree live in a local
PostgreSQL container; the site that ships is plain static HTML.

## Run

```bash
docker compose up -d     # needs AGEPAWS_DB_PASSWORD in .env
npm run build            # sync, render, audit, write
npm run check            # same, without writing files
```

First run only: apply the `db/` files in this order: `schema.sql`, `seed-architecture.sql`, `seed-small-pets.sql`, `seed-images.sql`, `seed-breeds.sql`.

```bash
docker exec -i agepaws-db psql -v ON_ERROR_STOP=1 -U agepaws -d agepaws < db/schema.sql
```

Any audit error stops the build before a file is written.

## What it owns

- Generated pages: everything in `page` with `origin = 'generated'`. Do not edit their HTML by hand.
- Handwritten pages: only the header, the footer, the `?v=` on `styles.css` and `nav.js`, and anything between `<!-- pseo:name -->` markers. Edit the rest freely.
- `sitemap.xml`, `sitemap-*.xml`, and `redirects.json`.

## Common changes

- Menus and footer: `config.mjs`. A page that is not live is left out automatically.
- Changed `assets/*.css` or `assets/*.js`: bump `assetVersion` in `config.mjs`.
- Edited a handwritten page: set its `updated_at` in `page`, which feeds the sitemap.
- Let a leaf page be indexed: `UPDATE page SET indexable = true WHERE path = '/hamster-age-calculator/2-years/';` then build.
